import { Router, type IRouter } from "express";
import {
  CalculatePayBody,
  CalculatePayResponse,
  ListPayGradesResponse,
} from "@workspace/api-zod";
import {
  PAY_GRADES,
  BASE_PAY_TABLE,
  BAH_RATES,
  BAS_RATES,
  STATIONS,
  getBasePay,
  getBahRate,
  getBasRate,
  calculateCivilianEquivalent,
} from "../lib/militaryData";

const router: IRouter = Router();

router.get("/pay/grades", async (_req, res): Promise<void> => {
  res.json(ListPayGradesResponse.parse(PAY_GRADES));
});

router.get("/pay/tables", async (_req, res): Promise<void> => {
  res.json({
    basePayTable: BASE_PAY_TABLE,
    bahRates: BAH_RATES,
    basRates: BAS_RATES,
    stations: STATIONS,
  });
});

router.post("/pay/calculate", async (req, res): Promise<void> => {
  const parsed = CalculatePayBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const { payGrade, yearsOfService, dependencyStatus, zipCode } = parsed.data;

  const basePay = getBasePay(payGrade, yearsOfService);
  if (basePay === 0) {
    res.status(400).json({ error: `Invalid pay grade: ${payGrade}` });
    return;
  }

  const withDependents = dependencyStatus !== "single";
  const bah = zipCode ? getBahRate(zipCode, payGrade, withDependents) : 0;
  const bas = getBasRate(payGrade);
  const totalMonthly = basePay + bah + bas;
  const totalAnnual = totalMonthly * 12;
  const civilianEquivalent = calculateCivilianEquivalent(basePay, bah, bas);

  const result = {
    payGrade,
    yearsOfService,
    dependencyStatus,
    basePay: Math.round(basePay * 100) / 100,
    bah: Math.round(bah * 100) / 100,
    bas: Math.round(bas * 100) / 100,
    totalMonthly: Math.round(totalMonthly * 100) / 100,
    totalAnnual: Math.round(totalAnnual * 100) / 100,
    civilianEquivalent: Math.round(civilianEquivalent * 100) / 100,
  };

  res.json(CalculatePayResponse.parse(result));
});

export default router;
