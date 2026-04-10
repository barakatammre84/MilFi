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
import { calculateDti } from "../lib/dtiCalculator";

const router: IRouter = Router();

router.post("/dti/calculate", async (req, res): Promise<void> => {
  const parsed = CalculateDtiBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const result = calculateDti(parsed.data);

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
