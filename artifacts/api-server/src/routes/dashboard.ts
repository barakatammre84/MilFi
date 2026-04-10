import { Router, type IRouter } from "express";
import { eq, desc } from "drizzle-orm";
import { db, userProfilesTable, savedCalculationsTable } from "@workspace/db";
import { GetDashboardSummaryResponse } from "@workspace/api-zod";
import { requireAuth, type AuthenticatedRequest } from "../middlewares/requireAuth";
import { getBasePay, getBahRate, getBasRate, calculateCivilianEquivalent } from "../lib/militaryData";

function getProFeatures(isPro: boolean) {
  return [
    {
      id: "deployment-optimizer",
      name: "Deployment Savings Optimizer",
      description: "Maximize your savings during deployment with TSP, CZTE, and SDP strategies",
      icon: "Rocket",
      locked: !isPro,
    },
    {
      id: "les-decoder",
      name: "LES Decoder",
      description: "Decode your Leave and Earnings Statement line by line in plain English",
      icon: "FileText",
      locked: !isPro,
    },
    {
      id: "scra-monitor",
      name: "SCRA Monitor",
      description: "Track your Servicemembers Civil Relief Act protections and benefits",
      icon: "Shield",
      locked: !isPro,
    },
    {
      id: "pcs-calculator",
      name: "PCS Calculator",
      description: "Estimate your PCS entitlements including DLA, TLE, per diem, and DITY/PPM",
      icon: "TrendingUp",
      locked: !isPro,
    },
  ];
}

const router: IRouter = Router();

router.get("/dashboard/summary", requireAuth, async (req, res): Promise<void> => {
  const clerkId = (req as AuthenticatedRequest).userId;

  const [profile] = await db
    .select()
    .from(userProfilesTable)
    .where(eq(userProfilesTable.clerkId, clerkId));

  if (!profile) {
    res.status(404).json({ error: "Profile not found. Please create your profile first." });
    return;
  }

  if (!profile.payGrade || !profile.branch || profile.yearsOfService == null || !profile.dependencyStatus || !profile.zipCode) {
    res.status(400).json({ error: "Profile incomplete. Please finish setting up your profile." });
    return;
  }

  const withDependents = profile.dependencyStatus !== "single";
  const basePay = getBasePay(profile.payGrade, profile.yearsOfService);
  const bah = getBahRate(profile.zipCode, profile.payGrade, withDependents);
  const bas = getBasRate(profile.payGrade);
  const totalMonthly = basePay + bah + bas;

  const currentPay = {
    payGrade: profile.payGrade,
    yearsOfService: profile.yearsOfService,
    dependencyStatus: profile.dependencyStatus,
    basePay: Math.round(basePay * 100) / 100,
    bah: Math.round(bah * 100) / 100,
    bas: Math.round(bas * 100) / 100,
    totalMonthly: Math.round(totalMonthly * 100) / 100,
    totalAnnual: Math.round(totalMonthly * 12 * 100) / 100,
    civilianEquivalent: Math.round(calculateCivilianEquivalent(basePay, bah, bas) * 100) / 100,
  };

  const recentCalculations = await db
    .select()
    .from(savedCalculationsTable)
    .where(eq(savedCalculationsTable.userId, profile.id))
    .orderBy(desc(savedCalculationsTable.createdAt))
    .limit(5);

  const isPro = profile.subscriptionStatus === 'pro';

  const result = {
    profile,
    currentPay,
    recentCalculations,
    proFeatures: getProFeatures(isPro),
    subscriptionStatus: profile.subscriptionStatus ?? 'free',
  };

  res.json(GetDashboardSummaryResponse.parse(result));
});

export default router;
