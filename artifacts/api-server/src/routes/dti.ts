import { Router, type IRouter } from "express";
import { eq, desc } from "drizzle-orm";
import { db, userProfilesTable, dtiSnapshotsTable } from "@workspace/db";
import {
  CalculateDtiBody,
  CalculateDtiResponse,
  ListDtiSnapshotsResponse,
  SaveDtiSnapshotBody,
} from "@workspace/api-zod";
import { requireAuth, type AuthenticatedRequest } from "../middlewares/requireAuth";

const VA_GROSS_UP_FACTOR = 1.25;

const VA_RESIDUAL_INCOME_THRESHOLDS: Record<string, Record<number, number>> = {
  northeast: { 1: 390, 2: 654, 3: 788, 4: 888, 5: 921 },
  midwest: { 1: 382, 2: 641, 3: 772, 4: 868, 5: 902 },
  south: { 1: 382, 2: 641, 3: 772, 4: 868, 5: 902 },
  west: { 1: 425, 2: 713, 3: 859, 4: 967, 5: 1004 },
};

function getResidualIncomeRequired(region: string, familySize: number): number {
  const regionThresholds = VA_RESIDUAL_INCOME_THRESHOLDS[region];
  if (!regionThresholds) return 0;
  const cappedSize = Math.min(familySize, 5);
  const base = regionThresholds[cappedSize] || regionThresholds[5] || 0;
  if (familySize > 5) {
    return base + (familySize - 5) * 75;
  }
  return base;
}

function round2(n: number): number {
  return Math.round(n * 100) / 100;
}

const router: IRouter = Router();

router.post("/dti/calculate", async (req, res): Promise<void> => {
  const parsed = CalculateDtiBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const {
    income,
    debts,
    proposedMortgage,
    basGrossUpFactor,
    vaDisability3YearConfirmed,
    squareFootage,
    region,
    familySize,
    federalTax,
    stateTax,
    ficaTax,
    childcareCosts,
    jobRelatedExpenses,
  } = parsed.data;

  const grossUpFactor = basGrossUpFactor ?? VA_GROSS_UP_FACTOR;

  const bahGrossedUp = round2(income.bah * VA_GROSS_UP_FACTOR);
  const basGrossedUp = round2(income.bas * grossUpFactor);

  const vaDisabilityGrossedUp = vaDisability3YearConfirmed
    ? round2(income.vaDisability * VA_GROSS_UP_FACTOR)
    : 0;

  const conventionalIncome =
    income.basePay + income.bah + income.bas + income.otherIncome +
    (vaDisability3YearConfirmed ? income.vaDisability : 0);

  const vaAdjustedIncome =
    income.basePay + bahGrossedUp + basGrossedUp + income.otherIncome +
    vaDisabilityGrossedUp;

  const totalDebts = debts.reduce((sum, d) => sum + d.monthlyPayment, 0) + proposedMortgage;

  const conventionalDti = conventionalIncome > 0
    ? round2((totalDebts / conventionalIncome) * 100)
    : 0;

  const vaAdjustedDti = vaAdjustedIncome > 0
    ? round2((totalDebts / vaAdjustedIncome) * 100)
    : 0;

  const maintenanceUtility = round2((squareFootage ?? 0) * 0.14);

  const totalTaxes = (federalTax ?? 0) + (stateTax ?? 0) + (ficaTax ?? 0);

  const grossIncome =
    income.basePay + income.bah + income.bas + income.otherIncome +
    (vaDisability3YearConfirmed ? income.vaDisability : 0);

  const residualIncome = round2(
    grossIncome -
    totalDebts -
    maintenanceUtility -
    totalTaxes -
    (childcareCosts ?? 0) -
    (jobRelatedExpenses ?? 0)
  );

  const residualIncomeRequired = getResidualIncomeRequired(region, familySize);
  const residualIncomePass = residualIncome >= residualIncomeRequired;

  const result = {
    conventionalDti,
    vaAdjustedDti,
    qualifyingIncome: round2(conventionalIncome),
    vaQualifyingIncome: round2(vaAdjustedIncome),
    totalMonthlyDebts: round2(totalDebts),
    residualIncome,
    residualIncomeRequired,
    residualIncomePass,
    maintenanceUtility,
    incomeBreakdown: {
      basePay: round2(income.basePay),
      bah: round2(income.bah),
      bahGrossedUp,
      bas: round2(income.bas),
      basGrossedUp,
      vaDisability: round2(income.vaDisability),
      vaDisabilityGrossedUp,
      otherIncome: round2(income.otherIncome),
    },
  };

  res.json(CalculateDtiResponse.parse(result));
});

router.get("/dti/snapshots", requireAuth, async (req, res): Promise<void> => {
  const clerkId = (req as AuthenticatedRequest).userId;

  const [profile] = await db
    .select()
    .from(userProfilesTable)
    .where(eq(userProfilesTable.clerkId, clerkId));

  if (!profile) {
    res.json([]);
    return;
  }

  const snapshots = await db
    .select()
    .from(dtiSnapshotsTable)
    .where(eq(dtiSnapshotsTable.userId, profile.id))
    .orderBy(desc(dtiSnapshotsTable.createdAt));

  res.json(ListDtiSnapshotsResponse.parse(snapshots));
});

router.post("/dti/snapshots", requireAuth, async (req, res): Promise<void> => {
  const clerkId = (req as AuthenticatedRequest).userId;

  const parsed = SaveDtiSnapshotBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const [profile] = await db
    .select()
    .from(userProfilesTable)
    .where(eq(userProfilesTable.clerkId, clerkId));

  if (!profile) {
    res.status(400).json({ error: "Create a profile first" });
    return;
  }

  const [snapshot] = await db
    .insert(dtiSnapshotsTable)
    .values({
      userId: profile.id,
      inputs: parsed.data.inputs,
      results: parsed.data.results,
    })
    .returning();

  res.status(201).json(snapshot);
});

export default router;
