import { Router, type IRouter } from "express";
import { eq, and } from "drizzle-orm";
import { db, userProfilesTable, savedCalculationsTable } from "@workspace/db";
import {
  UpsertUserProfileBody,
  GetUserProfileResponse,
  UpsertUserProfileResponse,
  ListSavedCalculationsResponse,
  SaveCalculationBody,
  DeleteCalculationParams,
} from "@workspace/api-zod";
import { requireAuth, type AuthenticatedRequest } from "../middlewares/requireAuth";

const router: IRouter = Router();

router.get("/user/profile", requireAuth, async (req, res): Promise<void> => {
  const clerkId = (req as AuthenticatedRequest).userId;

  const [profile] = await db
    .select()
    .from(userProfilesTable)
    .where(eq(userProfilesTable.clerkId, clerkId));

  if (!profile) {
    res.status(404).json({ error: "Profile not found" });
    return;
  }

  res.json(GetUserProfileResponse.parse(profile));
});

router.put("/user/profile", requireAuth, async (req, res): Promise<void> => {
  const clerkId = (req as AuthenticatedRequest).userId;

  const parsed = UpsertUserProfileBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const existing = await db
    .select()
    .from(userProfilesTable)
    .where(eq(userProfilesTable.clerkId, clerkId));

  let profile;
  if (existing.length > 0) {
    [profile] = await db
      .update(userProfilesTable)
      .set(parsed.data)
      .where(eq(userProfilesTable.clerkId, clerkId))
      .returning();
  } else {
    [profile] = await db
      .insert(userProfilesTable)
      .values({ ...parsed.data, clerkId })
      .returning();
  }

  res.json(UpsertUserProfileResponse.parse(profile));
});

router.get("/user/calculations", requireAuth, async (req, res): Promise<void> => {
  const clerkId = (req as AuthenticatedRequest).userId;

  const [profile] = await db
    .select()
    .from(userProfilesTable)
    .where(eq(userProfilesTable.clerkId, clerkId));

  if (!profile) {
    res.json([]);
    return;
  }

  const calculations = await db
    .select()
    .from(savedCalculationsTable)
    .where(eq(savedCalculationsTable.userId, profile.id))
    .orderBy(savedCalculationsTable.createdAt);

  res.json(ListSavedCalculationsResponse.parse(calculations));
});

router.post("/user/calculations", requireAuth, async (req, res): Promise<void> => {
  const clerkId = (req as AuthenticatedRequest).userId;

  const parsed = SaveCalculationBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  let [profile] = await db
    .select()
    .from(userProfilesTable)
    .where(eq(userProfilesTable.clerkId, clerkId));

  if (!profile) {
    res.status(400).json({ error: "Create a profile first before saving calculations" });
    return;
  }

  const [calculation] = await db
    .insert(savedCalculationsTable)
    .values({
      userId: profile.id,
      type: parsed.data.type,
      label: parsed.data.label,
      inputs: parsed.data.inputs,
      results: parsed.data.results,
    })
    .returning();

  res.status(201).json(calculation);
});

router.delete("/user/calculations/:id", requireAuth, async (req, res): Promise<void> => {
  const params = DeleteCalculationParams.safeParse(req.params);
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
    .delete(savedCalculationsTable)
    .where(
      and(
        eq(savedCalculationsTable.id, params.data.id),
        eq(savedCalculationsTable.userId, profile.id)
      )
    )
    .returning();

  if (!deleted) {
    res.status(404).json({ error: "Calculation not found" });
    return;
  }

  res.sendStatus(204);
});

export default router;
