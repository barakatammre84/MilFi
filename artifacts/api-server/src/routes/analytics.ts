import { Router, type IRouter } from "express";
import { eq } from "drizzle-orm";
import { db, userProfilesTable, lenderClicksTable } from "@workspace/db";
import { requireAuth, type AuthenticatedRequest } from "../middlewares/requireAuth";

const router: IRouter = Router();

const KNOWN_LENDERS = new Set([
  "Veterans United",
  "Navy Federal Credit Union",
  "USAA",
  "PenFed Credit Union",
]);

function getProfileByClerkId(clerkId: string) {
  return db
    .select()
    .from(userProfilesTable)
    .where(eq(userProfilesTable.clerkId, clerkId))
    .then(rows => rows[0] ?? null);
}

router.post("/analytics/lender-click", requireAuth, async (req, res): Promise<void> => {
  const clerkId = (req as AuthenticatedRequest).userId;
  const { lenderName } = req.body;

  if (!lenderName || typeof lenderName !== "string" || !KNOWN_LENDERS.has(lenderName)) {
    res.status(400).json({ error: "Invalid or missing lenderName" });
    return;
  }

  try {
    const profile = await getProfileByClerkId(clerkId);

    await db.insert(lenderClicksTable).values({
      userId: profile?.id ?? null,
      lenderName,
    });

    res.json({ success: true });
  } catch {
    res.status(500).json({ error: "Failed to track lender click" });
  }
});

export default router;
