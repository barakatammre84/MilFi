import { Router, type IRouter } from "express";
import { eq } from "drizzle-orm";
import { db, userProfilesTable } from "@workspace/db";
import { GetVerificationStatusResponse, VerifyVeteranBody, VerifyVeteranResponse } from "@workspace/api-zod";
import { requireAuth, type AuthenticatedRequest } from "../middlewares/requireAuth";
import { checkVeteranStatus, DailyAttempts, vaConfigFromEnv } from "../lib/vaConfirmation";

const router: IRouter = Router();
const attempts = new DailyAttempts(3);
const today = () => new Date().toISOString().slice(0, 10);

type Via = "va_check" | "document" | "invite";

function statusOf(profile: { militaryVerifiedAt: Date | null; militaryVerifiedVia: string | null } | undefined) {
  if (profile?.militaryVerifiedAt) {
    return {
      status: "verified" as const,
      via: (profile.militaryVerifiedVia as Via | null) ?? null,
      verifiedAt: profile.militaryVerifiedAt.toISOString(),
    };
  }
  return { status: "unverified" as const, via: null, verifiedAt: null };
}

router.get("/verify/status", requireAuth, async (req, res): Promise<void> => {
  const clerkId = (req as AuthenticatedRequest).userId;
  const [profile] = await db.select().from(userProfilesTable).where(eq(userProfilesTable.clerkId, clerkId));
  res.json(GetVerificationStatusResponse.parse({ ...statusOf(profile), attemptsLeftToday: attempts.left(clerkId, today()) }));
});

router.post("/verify/veteran", requireAuth, async (req, res): Promise<void> => {
  const clerkId = (req as AuthenticatedRequest).userId;

  // Never log the body: it holds a Social Security number.
  const parsed = VerifyVeteranBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "Check your name, birth date (YYYY-MM-DD) and 9-digit Social Security number." });
    return;
  }

  const [profile] = await db.select().from(userProfilesTable).where(eq(userProfilesTable.clerkId, clerkId));
  if (!profile) {
    res.status(400).json({ error: "Set up your profile first." });
    return;
  }
  if (profile.militaryVerifiedAt) {
    res.json(VerifyVeteranResponse.parse({ ...statusOf(profile), attemptsLeftToday: attempts.left(clerkId, today()) }));
    return;
  }

  if (attempts.left(clerkId, today()) <= 0) {
    res.status(429).json({ error: "You've used today's 3 tries. Try again tomorrow." });
    return;
  }

  const config = vaConfigFromEnv();
  const result = await checkVeteranStatus(parsed.data, config);
  // Only count real answers, so a VA outage doesn't use up someone's tries.
  if (result !== "unavailable") attempts.use(clerkId, today());
  const left = attempts.left(clerkId, today());

  if (result === "confirmed") {
    const [updated] = await db
      .update(userProfilesTable)
      .set({ militaryVerifiedAt: new Date(), militaryVerifiedVia: "va_check" })
      .where(eq(userProfilesTable.clerkId, clerkId))
      .returning();
    req.log.info({ verify: "va_check", result }, "Veteran check");
    res.json(VerifyVeteranResponse.parse({ ...statusOf(updated), attemptsLeftToday: left }));
    return;
  }

  req.log.info({ verify: "va_check", result }, "Veteran check");
  res.json(
    VerifyVeteranResponse.parse({
      status: result === "not_confirmed" ? "not_confirmed" : "unavailable",
      via: null,
      verifiedAt: null,
      attemptsLeftToday: left,
    }),
  );
});

export default router;
