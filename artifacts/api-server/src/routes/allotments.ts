import { Router, type IRouter } from "express";
import { eq, and } from "drizzle-orm";
import { db, userProfilesTable, userAllotmentsTable } from "@workspace/db";
import {
  SaveAllotmentsBody,
  ListAllotmentsResponse,
  SaveAllotmentsResponse,
  DeleteAllotmentParams,
} from "@workspace/api-zod";
import { requireAuth, type AuthenticatedRequest } from "../middlewares/requireAuth";

const PREDATORY_KEYWORDS = [
  "omni financial",
  "omni military",
  "pioneer services",
  "pioneer military",
  "armed forces loans",
  "military-loans",
  "militaryloans",
  "usadiscountauto",
  "usa discount auto",
  "freedom allotment",
  "star card",
  "aafes",
  "first command",
];

function isPredatoryRecipient(recipient: string): boolean {
  const lower = recipient.toLowerCase();
  return PREDATORY_KEYWORDS.some((kw) => lower.includes(kw));
}

function isOrphanedAllotment(allotment: {
  type: string;
  dateStarted?: string | null;
  isActive: boolean;
  label: string;
}): boolean {
  if (!allotment.isActive) return true;

  const labelLower = allotment.label.toLowerCase();
  if (["old", "prev", "former"].some((kw) => labelLower.includes(kw))) return true;

  if (allotment.type === "Loan Repayment" && allotment.dateStarted) {
    const started = new Date(allotment.dateStarted);
    const fiveYearsAgo = new Date();
    fiveYearsAgo.setFullYear(fiveYearsAgo.getFullYear() - 5);
    if (started < fiveYearsAgo) return true;
  }

  return false;
}

const router: IRouter = Router();

router.get("/allotments", requireAuth, async (req, res): Promise<void> => {
  const clerkId = (req as AuthenticatedRequest).userId;

  const [profile] = await db
    .select()
    .from(userProfilesTable)
    .where(eq(userProfilesTable.clerkId, clerkId));

  if (!profile) {
    res.json([]);
    return;
  }

  const allotments = await db
    .select()
    .from(userAllotmentsTable)
    .where(eq(userAllotmentsTable.userId, profile.id))
    .orderBy(userAllotmentsTable.createdAt);

  res.json(ListAllotmentsResponse.parse(allotments));
});

router.post("/allotments", requireAuth, async (req, res): Promise<void> => {
  const clerkId = (req as AuthenticatedRequest).userId;

  const parsed = SaveAllotmentsBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  if (parsed.data.allotments.length > 6) {
    res.status(400).json({ error: "Maximum 6 allotments allowed" });
    return;
  }

  for (const a of parsed.data.allotments) {
    const amt = parseFloat(a.amount);
    if (isNaN(amt) || amt < 0) {
      res.status(400).json({ error: `Invalid amount: ${a.amount}` });
      return;
    }
  }

  const [profile] = await db
    .select()
    .from(userProfilesTable)
    .where(eq(userProfilesTable.clerkId, clerkId));

  if (!profile) {
    res.status(400).json({ error: "Create a profile first" });
    return;
  }

  await db
    .delete(userAllotmentsTable)
    .where(eq(userAllotmentsTable.userId, profile.id));

  if (parsed.data.allotments.length === 0) {
    res.json([]);
    return;
  }

  const rows = parsed.data.allotments.map((a) => ({
    userId: profile.id,
    label: a.label,
    amount: a.amount,
    recipient: a.recipient,
    type: a.type,
    dateStarted: a.dateStarted ?? null,
    isActive: a.isActive,
    flaggedPredatory: isPredatoryRecipient(a.recipient),
    flaggedOrphaned: isOrphanedAllotment(a),
  }));

  const saved = await db
    .insert(userAllotmentsTable)
    .values(rows)
    .returning();

  res.json(SaveAllotmentsResponse.parse(saved));
});

router.delete("/allotments/:id", requireAuth, async (req, res): Promise<void> => {
  const params = DeleteAllotmentParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const clerkId = (req as AuthenticatedRequest).userId;

  const [profile] = await db
    .select()
    .from(userProfilesTable)
    .where(eq(userProfilesTable.clerkId, clerkId));

  if (!profile) {
    res.status(404).json({ error: "Profile not found" });
    return;
  }

  const [deleted] = await db
    .delete(userAllotmentsTable)
    .where(
      and(
        eq(userAllotmentsTable.id, params.data.id),
        eq(userAllotmentsTable.userId, profile.id)
      )
    )
    .returning();

  if (!deleted) {
    res.status(404).json({ error: "Allotment not found" });
    return;
  }

  res.sendStatus(204);
});

export default router;
