import { Router, type IRouter } from "express";
import { eq, and, gt } from "drizzle-orm";
import { db, userProfilesTable, householdsTable, householdInvitesTable, spouseProfilesTable, deploymentRecordsTable, analyticsEventsTable } from "@workspace/db";
import { requireAuth, type AuthenticatedRequest } from "../middlewares/requireAuth";

const router: IRouter = Router();

function generateInviteToken(): string {
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  return Array.from({ length: 6 }, () =>
    chars[Math.floor(Math.random() * chars.length)]
  ).join("");
}

function getProfileByClerkId(clerkId: string) {
  return db
    .select()
    .from(userProfilesTable)
    .where(eq(userProfilesTable.clerkId, clerkId))
    .then(rows => rows[0] ?? null);
}

router.post("/household/invite", requireAuth, async (req, res): Promise<void> => {
  const clerkId = (req as AuthenticatedRequest).userId;
  const { inviteEmail } = req.body;

  const profile = await getProfileByClerkId(clerkId);
  if (!profile) {
    res.status(400).json({ error: "Create a profile first" });
    return;
  }

  if (!["service_member", "dual_military", "veteran"].includes(profile.userRole)) {
    res.status(403).json({ error: "Only service members and veterans can create household invites" });
    return;
  }

  let householdId = profile.householdId;
  if (!householdId) {
    const [household] = await db
      .insert(householdsTable)
      .values({
        householdName: "My Household",
        createdByUserId: profile.id,
        planType: "free",
      })
      .returning();
    householdId = household!.id;
    await db
      .update(userProfilesTable)
      .set({ householdId })
      .where(eq(userProfilesTable.id, profile.id));
  }

  const token = generateInviteToken();
  const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);

  await db.insert(householdInvitesTable).values({
    householdId,
    inviterUserId: profile.id,
    inviteEmail: inviteEmail || null,
    inviteToken: token,
    role: req.body?.role === "military_child" ? "military_child" : "spouse",
    status: "pending",
    expiresAt,
  });

  const domain = process.env.REPLIT_DOMAINS?.split(",")[0] || req.get("host") || "";
  const inviteUrl = `https://${domain}/join?code=${token}`;

  res.json({
    success: true,
    inviteToken: token,
    inviteUrl,
    expiresDays: 7,
  });
});

router.get("/household/invite/validate", async (req, res): Promise<void> => {
  const code = (req.query.code as string || "").toUpperCase().replace(/\s/g, "");

  if (!code) {
    res.status(400).json({ error: "Invite code required" });
    return;
  }

  const [invite] = await db
    .select()
    .from(householdInvitesTable)
    .where(
      and(
        eq(householdInvitesTable.inviteToken, code),
        eq(householdInvitesTable.status, "pending"),
        gt(householdInvitesTable.expiresAt, new Date())
      )
    );

  if (!invite) {
    res.status(400).json({
      valid: false,
      error: "This invite code has expired or is invalid. Ask your partner to send a new one.",
    });
    return;
  }

  const inviter = await db
    .select({ id: userProfilesTable.id })
    .from(userProfilesTable)
    .where(eq(userProfilesTable.id, invite.inviterUserId))
    .then(rows => rows[0]);

  res.json({
    valid: true,
    householdId: invite.householdId,
    inviterName: "your partner",
    role: invite.role,
  });
});

router.post("/household/join", requireAuth, async (req, res): Promise<void> => {
  const clerkId = (req as AuthenticatedRequest).userId;
  const { inviteToken } = req.body;

  if (!inviteToken) {
    res.status(400).json({ error: "Invite token required" });
    return;
  }

  const code = inviteToken.toUpperCase().replace(/\s/g, "");

  const [invite] = await db
    .select()
    .from(householdInvitesTable)
    .where(
      and(
        eq(householdInvitesTable.inviteToken, code),
        eq(householdInvitesTable.status, "pending"),
        gt(householdInvitesTable.expiresAt, new Date())
      )
    );

  if (!invite) {
    res.status(400).json({
      error: "Invalid or expired invite code.",
      action: "Ask your partner to generate a new invite from their MilFi dashboard.",
    });
    return;
  }

  const profile = await getProfileByClerkId(clerkId);
  if (!profile) {
    res.status(400).json({ error: "Create a profile first" });
    return;
  }

  if (invite.inviterUserId === profile.id) {
    res.status(400).json({ error: "You cannot join your own household invite." });
    return;
  }

  // A verified service member or veteran vouches for the family they invite.
  const [inviter] = await db
    .select({ militaryVerifiedAt: userProfilesTable.militaryVerifiedAt })
    .from(userProfilesTable)
    .where(eq(userProfilesTable.id, invite.inviterUserId));
  const vouched = !!inviter?.militaryVerifiedAt && !profile.militaryVerifiedAt;

  await db
    .update(userProfilesTable)
    .set({
      householdId: invite.householdId,
      userRole: invite.role === "military_child" ? "military_child" : "spouse",
      ...(vouched ? { militaryVerifiedAt: new Date(), militaryVerifiedVia: "invite" } : {}),
    })
    .where(eq(userProfilesTable.id, profile.id));

  await db
    .update(householdInvitesTable)
    .set({ status: "accepted", acceptedByUserId: profile.id })
    .where(eq(householdInvitesTable.inviteToken, code));

  res.json({ success: true, householdId: invite.householdId });
});

router.get("/household", requireAuth, async (req, res): Promise<void> => {
  const clerkId = (req as AuthenticatedRequest).userId;
  const profile = await getProfileByClerkId(clerkId);

  if (!profile || !profile.householdId) {
    res.json({ household: null, members: [], linked: false });
    return;
  }

  const [household] = await db
    .select()
    .from(householdsTable)
    .where(eq(householdsTable.id, profile.householdId));

  if (!household) {
    res.json({ household: null, members: [], linked: false });
    return;
  }

  const members = await db
    .select({
      id: userProfilesTable.id,
      clerkId: userProfilesTable.clerkId,
      branch: userProfilesTable.branch,
      payGrade: userProfilesTable.payGrade,
      yearsOfService: userProfilesTable.yearsOfService,
      dependencyStatus: userProfilesTable.dependencyStatus,
      zipCode: userProfilesTable.zipCode,
      userRole: userProfilesTable.userRole,
      subscriptionStatus: userProfilesTable.subscriptionStatus,
    })
    .from(userProfilesTable)
    .where(eq(userProfilesTable.householdId, household.id));

  res.json({
    household,
    members,
    linked: members.length > 1,
  });
});

router.put("/spouse/profile", requireAuth, async (req, res): Promise<void> => {
  const clerkId = (req as AuthenticatedRequest).userId;
  const profile = await getProfileByClerkId(clerkId);

  if (!profile) {
    res.status(400).json({ error: "Create a profile first" });
    return;
  }

  const {
    employmentStatus,
    monthlyIncome,
    incomeIsTaxable,
    careerField,
    hasPortableCareer,
    monthsUnemployedAfterLastPcs,
    partnerPayGrade,
    partnerBranch,
    primaryConcern,
  } = req.body;

  const [existing] = await db
    .select()
    .from(spouseProfilesTable)
    .where(eq(spouseProfilesTable.userId, profile.id));

  const data = {
    employmentStatus,
    monthlyIncome: monthlyIncome?.toString() ?? "0",
    incomeIsTaxable: incomeIsTaxable ?? true,
    careerField,
    hasPortableCareer,
    monthsUnemployedAfterLastPcs,
    partnerPayGrade,
    partnerBranch,
    primaryConcern,
  };

  let result;
  if (existing) {
    [result] = await db
      .update(spouseProfilesTable)
      .set(data)
      .where(eq(spouseProfilesTable.userId, profile.id))
      .returning();
  } else {
    [result] = await db
      .insert(spouseProfilesTable)
      .values({ ...data, userId: profile.id })
      .returning();
  }

  res.json(result);
});

router.get("/spouse/profile", requireAuth, async (req, res): Promise<void> => {
  const clerkId = (req as AuthenticatedRequest).userId;
  const profile = await getProfileByClerkId(clerkId);

  if (!profile) {
    res.status(404).json({ error: "Profile not found" });
    return;
  }

  const [spouseProfile] = await db
    .select()
    .from(spouseProfilesTable)
    .where(eq(spouseProfilesTable.userId, profile.id));

  if (!spouseProfile) {
    res.status(404).json({ error: "Spouse profile not found" });
    return;
  }

  res.json(spouseProfile);
});

router.post("/deployment", requireAuth, async (req, res): Promise<void> => {
  const clerkId = (req as AuthenticatedRequest).userId;
  const profile = await getProfileByClerkId(clerkId);

  if (!profile) {
    res.status(400).json({ error: "Create a profile first" });
    return;
  }

  if (profile.userRole !== "service_member" && profile.userRole !== "dual_military") {
    res.status(403).json({ error: "Only service members can activate deployment mode" });
    return;
  }

  if (!profile.householdId) {
    res.status(400).json({ error: "Create or join a household first" });
    return;
  }

  const {
    deploymentStart,
    deploymentEndEstimated,
    locationType,
    spouseFinanceManager,
    monthlyBudget,
    savingsGoal,
  } = req.body;

  if (!deploymentStart) {
    res.status(400).json({ error: "Deployment start date is required" });
    return;
  }

  const [record] = await db
    .insert(deploymentRecordsTable)
    .values({
      householdId: profile.householdId,
      serviceMemberUserId: profile.id,
      deploymentStart,
      deploymentEndEstimated: deploymentEndEstimated || null,
      locationType: locationType || "conus",
      spouseFinanceManager: spouseFinanceManager ?? false,
      monthlyBudget: monthlyBudget?.toString() || null,
      savingsGoal: savingsGoal?.toString() || null,
      activatedBy: "service_member",
    })
    .returning();

  await db
    .update(householdsTable)
    .set({
      deploymentModeActive: true,
      deploymentStart,
      deploymentEndEstimated: deploymentEndEstimated || null,
    })
    .where(eq(householdsTable.id, profile.householdId));

  res.json(record);
});

router.get("/deployment", requireAuth, async (req, res): Promise<void> => {
  const clerkId = (req as AuthenticatedRequest).userId;
  const profile = await getProfileByClerkId(clerkId);

  if (!profile || !profile.householdId) {
    res.json({ deployment: null, active: false });
    return;
  }

  const [household] = await db
    .select()
    .from(householdsTable)
    .where(eq(householdsTable.id, profile.householdId));

  if (!household?.deploymentModeActive) {
    res.json({ deployment: null, active: false });
    return;
  }

  const records = await db
    .select()
    .from(deploymentRecordsTable)
    .where(eq(deploymentRecordsTable.householdId, profile.householdId))
    .orderBy(deploymentRecordsTable.createdAt);

  const latest = records[records.length - 1];

  res.json({ deployment: latest || null, active: true });
});

router.post("/deployment/deactivate", requireAuth, async (req, res): Promise<void> => {
  const clerkId = (req as AuthenticatedRequest).userId;
  const profile = await getProfileByClerkId(clerkId);

  if (!profile || !profile.householdId) {
    res.status(400).json({ error: "No household found" });
    return;
  }

  if (profile.userRole !== "service_member" && profile.userRole !== "dual_military") {
    res.status(403).json({ error: "Only service members can deactivate deployment mode" });
    return;
  }

  await db
    .update(householdsTable)
    .set({ deploymentModeActive: false })
    .where(eq(householdsTable.id, profile.householdId));

  res.json({ success: true });
});

router.post("/analytics/event", requireAuth, async (req, res): Promise<void> => {
  const clerkId = (req as AuthenticatedRequest).userId;
  const profile = await getProfileByClerkId(clerkId);

  const { eventType, lenderName, pageContext, eventData } = req.body;

  if (!eventType) {
    res.status(400).json({ error: "eventType required" });
    return;
  }

  await db.insert(analyticsEventsTable).values({
    userId: profile?.id || null,
    eventType,
    lenderName: lenderName || null,
    pageContext: pageContext || null,
    eventData: eventData || null,
  });

  res.json({ success: true });
});

router.post("/user/dismiss-share-prompt", requireAuth, async (req, res): Promise<void> => {
  const clerkId = (req as AuthenticatedRequest).userId;

  await db
    .update(userProfilesTable)
    .set({ sharePromptDismissed: new Date().toISOString() })
    .where(eq(userProfilesTable.clerkId, clerkId));

  res.json({ success: true });
});

export default router;
