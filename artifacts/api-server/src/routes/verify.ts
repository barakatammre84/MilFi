import { Router, type IRouter } from "express";
import { and, desc, eq, lt } from "drizzle-orm";
import { db, militaryVerificationsTable, userProfilesTable } from "@workspace/db";
import {
  DecideVerificationReviewBody,
  DecideVerificationReviewParams,
  DecideVerificationReviewResponse,
  GetVerificationStatusResponse,
  ListVerificationReviewsResponse,
  SubmitVerificationDocumentsBody,
  SubmitVerificationDocumentsResponse,
  VerifyVeteranBody,
  VerifyVeteranResponse,
} from "@workspace/api-zod";
import { requireAuth, type AuthenticatedRequest } from "../middlewares/requireAuth";
import { checkVeteranStatus, DailyAttempts, isReviewer, vaConfigFromEnv } from "../lib/vaConfirmation";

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

async function hasPendingUpload(userId: number): Promise<boolean> {
  const [row] = await db
    .select({ id: militaryVerificationsTable.id })
    .from(militaryVerificationsTable)
    .where(and(eq(militaryVerificationsTable.userId, userId), eq(militaryVerificationsTable.status, "pending")));
  return !!row;
}

router.get("/verify/status", requireAuth, async (req, res): Promise<void> => {
  const clerkId = (req as AuthenticatedRequest).userId;
  const [profile] = await db.select().from(userProfilesTable).where(eq(userProfilesTable.clerkId, clerkId));
  const base = statusOf(profile);
  const pending = base.status === "unverified" && profile ? await hasPendingUpload(profile.id) : false;
  res.json(
    GetVerificationStatusResponse.parse({
      ...base,
      status: pending ? "pending" : base.status,
      attemptsLeftToday: attempts.left(clerkId, today()),
    }),
  );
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

/* ---------- Document upload, reviewed by hand ---------- */


const FILE_TTL_DAYS = 30;

/** Deletes files nobody reviewed within 30 days. */
async function expireOldUploads(): Promise<void> {
  const cutoff = new Date(Date.now() - FILE_TTL_DAYS * 24 * 60 * 60 * 1000);
  await db
    .update(militaryVerificationsTable)
    .set({ status: "expired", documentBase64: null, photoIdBase64: null })
    .where(and(eq(militaryVerificationsTable.status, "pending"), lt(militaryVerificationsTable.createdAt, cutoff)));
}

router.post("/verify/documents", requireAuth, async (req, res): Promise<void> => {
  const clerkId = (req as AuthenticatedRequest).userId;
  const parsed = SubmitVerificationDocumentsBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "Add a photo or PDF of your document and of your photo ID (each under 5 MB)." });
    return;
  }
  const [profile] = await db.select().from(userProfilesTable).where(eq(userProfilesTable.clerkId, clerkId));
  if (!profile) {
    res.status(400).json({ error: "Set up your profile first." });
    return;
  }
  if (profile.militaryVerifiedAt) {
    res.json(SubmitVerificationDocumentsResponse.parse(statusOf(profile)));
    return;
  }
  if (await hasPendingUpload(profile.id)) {
    res.json(SubmitVerificationDocumentsResponse.parse({ status: "pending", via: null, verifiedAt: null }));
    return;
  }

  const { kind, document, photoId } = parsed.data;
  await db.insert(militaryVerificationsTable).values({
    userId: profile.id,
    kind,
    documentMime: document.mime,
    documentBase64: document.base64,
    photoIdMime: photoId.mime,
    photoIdBase64: photoId.base64,
  });
  req.log.info({ verify: "document", kind }, "Verification upload");
  res.json(SubmitVerificationDocumentsResponse.parse({ status: "pending", via: null, verifiedAt: null }));
});

type Row = typeof militaryVerificationsTable.$inferSelect & { userRole?: string | null };

function toItem(r: Row) {
  return {
    id: r.id,
    kind: r.kind,
    status: r.status,
    userRole: r.userRole ?? null,
    createdAt: r.createdAt,
    document: r.documentBase64 && r.documentMime ? { mime: r.documentMime, base64: r.documentBase64 } : null,
    photoId: r.photoIdBase64 && r.photoIdMime ? { mime: r.photoIdMime, base64: r.photoIdBase64 } : null,
  };
}

router.get("/verify/review", requireAuth, async (req, res): Promise<void> => {
  const clerkId = (req as AuthenticatedRequest).userId;
  if (!isReviewer(clerkId)) {
    res.status(403).json({ error: "Not allowed" });
    return;
  }
  await expireOldUploads();
  const rows = await db
    .select({ v: militaryVerificationsTable, userRole: userProfilesTable.userRole })
    .from(militaryVerificationsTable)
    .leftJoin(userProfilesTable, eq(userProfilesTable.id, militaryVerificationsTable.userId))
    .where(eq(militaryVerificationsTable.status, "pending"))
    .orderBy(desc(militaryVerificationsTable.createdAt))
    .limit(25);
  res.json(ListVerificationReviewsResponse.parse(rows.map((r) => toItem({ ...r.v, userRole: r.userRole }))));
});

router.post("/verify/review/:id", requireAuth, async (req, res): Promise<void> => {
  const clerkId = (req as AuthenticatedRequest).userId;
  if (!isReviewer(clerkId)) {
    res.status(403).json({ error: "Not allowed" });
    return;
  }
  const params = DecideVerificationReviewParams.safeParse(req.params);
  const body = DecideVerificationReviewBody.safeParse(req.body);
  if (!params.success || !body.success) {
    res.status(400).json({ error: "Invalid request" });
    return;
  }

  const approved = body.data.decision === "approve";
  // Files are deleted either way.
  const [row] = await db
    .update(militaryVerificationsTable)
    .set({
      status: approved ? "approved" : "denied",
      reviewNote: body.data.note ?? null,
      reviewedBy: clerkId,
      reviewedAt: new Date(),
      documentBase64: null,
      photoIdBase64: null,
    })
    .where(and(eq(militaryVerificationsTable.id, params.data.id), eq(militaryVerificationsTable.status, "pending")))
    .returning();

  if (!row) {
    res.status(404).json({ error: "Not found or already decided" });
    return;
  }
  if (approved) {
    await db
      .update(userProfilesTable)
      .set({ militaryVerifiedAt: new Date(), militaryVerifiedVia: "document" })
      .where(eq(userProfilesTable.id, row.userId));
  }
  req.log.info({ verify: "review", decision: body.data.decision }, "Verification reviewed");
  res.json(DecideVerificationReviewResponse.parse(toItem(row)));
});

export default router;
