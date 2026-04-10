import { Router, type IRouter } from "express";
import {
  LookupBahBody,
  LookupBahResponse,
  ListStationsResponse,
} from "@workspace/api-zod";
import { STATIONS, BAH_RATES, getBahRate } from "../lib/militaryData";

const router: IRouter = Router();

router.get("/bah/stations", async (_req, res): Promise<void> => {
  res.json(ListStationsResponse.parse(STATIONS));
});

router.post("/bah/lookup", async (req, res): Promise<void> => {
  const parsed = LookupBahBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const { zipCode, payGrade, withDependents } = parsed.data;

  if (!BAH_RATES[zipCode]) {
    res.status(400).json({ error: `ZIP code ${zipCode} not found. Use /bah/stations to see available ZIP codes.` });
    return;
  }

  const monthlyRate = getBahRate(zipCode, payGrade, withDependents);
  if (monthlyRate === 0) {
    res.status(400).json({ error: `No BAH rate found for pay grade ${payGrade} at ZIP ${zipCode}` });
    return;
  }

  const station = STATIONS.find((s) => s.zipCode === zipCode);
  const result = {
    zipCode,
    location: station ? `${station.city}, ${station.state}` : zipCode,
    payGrade,
    withDependents,
    monthlyRate,
    annualRate: monthlyRate * 12,
    installation: station?.name ?? "Unknown",
  };

  res.json(LookupBahResponse.parse(result));
});

export default router;
