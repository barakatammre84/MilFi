import { Router, type IRouter } from "express";
import { CountryCode, Products } from "plaid";
import { plaidClient } from "../lib/plaidClient";
import { isPredatoryLender } from "../lib/predatoryLenders";
import { requireAuth, type AuthenticatedRequest } from "../middlewares/requireAuth";
import { db, userProfilesTable, plaidItemsTable, plaidLiabilitiesTable } from "@workspace/db";
import { eq, and } from "drizzle-orm";
import { logger } from "../lib/logger";

interface LiabilityEntry {
  type: string;
  name: string;
  institution: string | null;
  balance: number | null;
  minimumPayment: number | null;
  apr: number | null | undefined;
  isScraEligible: boolean;
  plaidItemId: string;
}

interface TransactionEntry {
  id: string;
  date: string;
  name: string | null;
  amount: number;
  category: string;
  pending: boolean;
}

function getPlaidErrorMessage(error: unknown): string {
  if (error instanceof Error) {
    const plaidError = error as Error & { response?: { data?: unknown } };
    if (plaidError.response?.data) {
      return JSON.stringify(plaidError.response.data);
    }
    return plaidError.message;
  }
  return String(error);
}

const router: IRouter = Router();

router.post("/plaid/create-link-token", requireAuth, async (req, res) => {
  try {
    const clerkId = (req as AuthenticatedRequest).userId;

    const response = await plaidClient.linkTokenCreate({
      user: { client_user_id: clerkId },
      client_name: "MilFi",
      products: [Products.Liabilities, Products.Transactions],
      country_codes: [CountryCode.Us],
      language: "en",
    });

    res.json({ linkToken: response.data.link_token });
  } catch (error) {
    req.log.error({ plaidError: getPlaidErrorMessage(error) }, "Plaid link token error");
    res.status(500).json({ error: "Failed to create link token" });
  }
});

router.post("/plaid/exchange-token", requireAuth, async (req, res) => {
  try {
    const clerkId = (req as AuthenticatedRequest).userId;
    const { publicToken, institutionName } = req.body;

    if (!publicToken) {
      res.status(400).json({ error: "publicToken is required" });
      return;
    }

    const [user] = await db
      .select()
      .from(userProfilesTable)
      .where(eq(userProfilesTable.clerkId, clerkId));

    if (!user) {
      res.status(404).json({ error: "User profile not found" });
      return;
    }

    const exchangeResponse = await plaidClient.itemPublicTokenExchange({
      public_token: publicToken,
    });

    const { access_token, item_id } = exchangeResponse.data;

    await db
      .insert(plaidItemsTable)
      .values({
        userId: user.id,
        accessToken: access_token,
        itemId: item_id,
        institutionName: institutionName || null,
      })
      .onConflictDoUpdate({
        target: plaidItemsTable.itemId,
        set: {
          accessToken: access_token,
          institutionName: institutionName || null,
          connectedAt: new Date(),
        },
      });

    res.json({ success: true, itemId: item_id });
  } catch (error) {
    req.log.error({ plaidError: getPlaidErrorMessage(error) }, "Plaid exchange error");
    res.status(500).json({ error: "Failed to exchange token" });
  }
});

router.get("/plaid/liabilities", requireAuth, async (req, res) => {
  try {
    const clerkId = (req as AuthenticatedRequest).userId;

    const [user] = await db
      .select()
      .from(userProfilesTable)
      .where(eq(userProfilesTable.clerkId, clerkId));

    if (!user) {
      res.status(404).json({ error: "User profile not found" });
      return;
    }

    const items = await db
      .select()
      .from(plaidItemsTable)
      .where(eq(plaidItemsTable.userId, user.id));

    if (items.length === 0) {
      res.json({ liabilities: [], institutions: [] });
      return;
    }

    const allLiabilities: LiabilityEntry[] = [];
    const institutions: string[] = [];

    for (const item of items) {
      try {
        const liabResponse = await plaidClient.liabilitiesGet({
          access_token: item.accessToken,
        });

        if (item.institutionName) {
          institutions.push(item.institutionName);
        }

        const { credit, student, mortgage } = liabResponse.data.liabilities;

        const accounts = liabResponse.data.accounts || [];
        const accountNameMap = new Map(accounts.map((a) => [a.account_id, a.name || a.official_name]));

        if (credit) {
          for (const card of credit) {
            allLiabilities.push({
              type: "credit_card",
              name: accountNameMap.get(card.account_id) || "Credit Card",
              institution: item.institutionName,
              balance: card.last_statement_balance,
              minimumPayment: card.minimum_payment_amount,
              apr: card.aprs?.[0]?.apr_percentage,
              isScraEligible: true,
              plaidItemId: item.itemId,
            });
          }
        }

        if (student) {
          for (const loan of student) {
            const account = accounts.find((a) => a.account_id === loan.account_id);
            allLiabilities.push({
              type: "student_loan",
              name: loan.loan_name || accountNameMap.get(loan.account_id) || "Student Loan",
              institution: item.institutionName,
              balance: account?.balances?.current ?? null,
              minimumPayment: loan.minimum_payment_amount,
              apr: loan.interest_rate_percentage,
              isScraEligible: true,
              plaidItemId: item.itemId,
            });
          }
        }

        if (mortgage) {
          for (const mort of mortgage) {
            const account = accounts.find((a) => a.account_id === mort.account_id);
            allLiabilities.push({
              type: "mortgage",
              name: mort.loan_type_description || accountNameMap.get(mort.account_id) || "Mortgage",
              institution: item.institutionName,
              balance: account?.balances?.current ?? null,
              minimumPayment: mort.next_monthly_payment,
              apr: mort.interest_rate?.percentage,
              isScraEligible: true,
              plaidItemId: item.itemId,
            });
          }
        }
      } catch (itemError) {
        logger.error({ plaidError: getPlaidErrorMessage(itemError), itemId: item.itemId }, "Plaid liabilities error for item");
      }
    }

    await db
      .delete(plaidLiabilitiesTable)
      .where(eq(plaidLiabilitiesTable.userId, user.id));

    for (const liability of allLiabilities) {
      await db.insert(plaidLiabilitiesTable).values({
        userId: user.id,
        type: liability.type,
        name: liability.name,
        institution: liability.institution,
        balance: liability.balance?.toString() ?? null,
        minimumPayment: liability.minimumPayment?.toString() ?? null,
        apr: liability.apr?.toString() ?? null,
        isScraEligible: liability.isScraEligible,
      });
    }

    res.json({ liabilities: allLiabilities, institutions });
  } catch (error) {
    req.log.error({ plaidError: getPlaidErrorMessage(error) }, "Plaid liabilities error");
    res.status(500).json({ error: "Failed to fetch liabilities" });
  }
});

router.get("/plaid/transactions", requireAuth, async (req, res) => {
  try {
    const clerkId = (req as AuthenticatedRequest).userId;

    const [user] = await db
      .select()
      .from(userProfilesTable)
      .where(eq(userProfilesTable.clerkId, clerkId));

    if (!user) {
      res.status(404).json({ error: "User profile not found" });
      return;
    }

    const items = await db
      .select()
      .from(plaidItemsTable)
      .where(eq(plaidItemsTable.userId, user.id));

    if (items.length === 0) {
      res.json({ transactions: [], dfasDeposits: [], predatoryPayments: [] });
      return;
    }

    const now = new Date();
    const ninetyDaysAgo = new Date(now.getTime() - 90 * 24 * 60 * 60 * 1000);
    const startDate = ninetyDaysAgo.toISOString().split("T")[0]!;
    const endDate = now.toISOString().split("T")[0]!;

    const allTransactions: TransactionEntry[] = [];
    const dfasDeposits: TransactionEntry[] = [];
    const predatoryPayments: TransactionEntry[] = [];

    for (const item of items) {
      try {
        let offset = 0;
        const pageSize = 500;
        let totalTransactions = Infinity;

        while (offset < totalTransactions) {
          const txResponse = await plaidClient.transactionsGet({
            access_token: item.accessToken,
            start_date: startDate,
            end_date: endDate,
            options: { count: pageSize, offset },
          });

          totalTransactions = txResponse.data.total_transactions;

          for (const tx of txResponse.data.transactions) {
            const transaction: TransactionEntry = {
              id: tx.transaction_id,
              date: tx.date,
              name: tx.merchant_name || tx.name,
              amount: tx.amount,
              category: tx.personal_finance_category?.primary || tx.category?.[0] || "Other",
              pending: tx.pending,
            };

            allTransactions.push(transaction);

            const nameUpper = (tx.merchant_name || tx.name || "").toUpperCase();
            if (
              nameUpper.includes("DFAS") ||
              nameUpper.includes("DEFENSE FINANCE") ||
              nameUpper.includes("US GOVERNMENT") ||
              nameUpper.includes("DOD") ||
              nameUpper.includes("DEPT OF DEFENSE")
            ) {
              if (tx.amount < 0) {
                dfasDeposits.push(transaction);
              }
            }

            if (isPredatoryLender(tx.merchant_name || tx.name || "")) {
              predatoryPayments.push(transaction);
            }
          }

          offset += txResponse.data.transactions.length;
        }
      } catch (itemError) {
        logger.error({ plaidError: getPlaidErrorMessage(itemError), itemId: item.itemId }, "Plaid transactions error for item");
      }
    }

    res.json({ transactions: allTransactions, dfasDeposits, predatoryPayments });
  } catch (error) {
    req.log.error({ plaidError: getPlaidErrorMessage(error) }, "Plaid transactions error");
    res.status(500).json({ error: "Failed to fetch transactions" });
  }
});

router.get("/plaid/institutions", requireAuth, async (req, res) => {
  try {
    const clerkId = (req as AuthenticatedRequest).userId;

    const [user] = await db
      .select()
      .from(userProfilesTable)
      .where(eq(userProfilesTable.clerkId, clerkId));

    if (!user) {
      res.status(404).json({ error: "User profile not found" });
      return;
    }

    const items = await db
      .select({
        id: plaidItemsTable.id,
        itemId: plaidItemsTable.itemId,
        institutionName: plaidItemsTable.institutionName,
        connectedAt: plaidItemsTable.connectedAt,
      })
      .from(plaidItemsTable)
      .where(eq(plaidItemsTable.userId, user.id));

    res.json({ institutions: items });
  } catch (error) {
    req.log.error({ plaidError: getPlaidErrorMessage(error) }, "Plaid institutions error");
    res.status(500).json({ error: "Failed to fetch institutions" });
  }
});

router.delete("/plaid/institution/:itemId", requireAuth, async (req, res) => {
  try {
    const clerkId = (req as AuthenticatedRequest).userId;
    const { itemId } = req.params;

    const [user] = await db
      .select()
      .from(userProfilesTable)
      .where(eq(userProfilesTable.clerkId, clerkId));

    if (!user) {
      res.status(404).json({ error: "User profile not found" });
      return;
    }

    const [item] = await db
      .select()
      .from(plaidItemsTable)
      .where(and(eq(plaidItemsTable.itemId, itemId), eq(plaidItemsTable.userId, user.id)));

    if (!item) {
      res.status(404).json({ error: "Institution not found" });
      return;
    }

    try {
      await plaidClient.itemRemove({ access_token: item.accessToken });
    } catch (removeError) {
      logger.warn({ plaidError: getPlaidErrorMessage(removeError), itemId: item.itemId }, "Failed to remove Plaid item from Plaid");
    }

    await db
      .delete(plaidItemsTable)
      .where(and(eq(plaidItemsTable.itemId, itemId), eq(plaidItemsTable.userId, user.id)));

    const remainingItems = await db
      .select()
      .from(plaidItemsTable)
      .where(eq(plaidItemsTable.userId, user.id));

    if (remainingItems.length === 0) {
      await db
        .delete(plaidLiabilitiesTable)
        .where(eq(plaidLiabilitiesTable.userId, user.id));
    }

    res.json({ success: true });
  } catch (error) {
    req.log.error({ plaidError: getPlaidErrorMessage(error) }, "Plaid disconnect error");
    res.status(500).json({ error: "Failed to disconnect institution" });
  }
});

export default router;
