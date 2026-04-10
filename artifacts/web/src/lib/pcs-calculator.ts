export const MALT_RATE_PER_MILE = 0.205;

export const WEIGHT_ALLOWANCES: Record<string, number> = {
  "E-1": 5000, "E-2": 5000, "E-3": 5000, "E-4": 7000,
  "E-5": 7000, "E-6": 8000, "E-7": 11000, "E-8": 12000,
  "E-9": 13000,
  "O-1": 10000, "O-2": 12500, "O-3": 13000, "O-4": 14000,
  "O-5": 16000, "O-6": 18000, "O-7": 18000, "O-8": 18000,
  "O-9": 18000, "O-10": 18000,
  "W-1": 10000, "W-2": 12500, "W-3": 13000, "W-4": 14000,
  "W-5": 16000,
};

export const DLA_RATES: Record<string, { withDep: number; withoutDep: number }> = {
  "E-1": { withDep: 2532.76, withoutDep: 1951.20 },
  "E-2": { withDep: 2532.76, withoutDep: 1951.20 },
  "E-3": { withDep: 2532.76, withoutDep: 1951.20 },
  "E-4": { withDep: 2532.76, withoutDep: 1951.20 },
  "E-5": { withDep: 2836.14, withoutDep: 2200.50 },
  "E-6": { withDep: 2836.14, withoutDep: 2200.50 },
  "E-7": { withDep: 2905.56, withoutDep: 2273.40 },
  "E-8": { withDep: 2905.56, withoutDep: 2273.40 },
  "E-9": { withDep: 3077.52, withoutDep: 2424.72 },
  "O-1": { withDep: 3077.52, withoutDep: 2424.72 },
  "O-2": { withDep: 3077.52, withoutDep: 2424.72 },
  "O-3": { withDep: 3345.78, withoutDep: 2688.30 },
  "O-4": { withDep: 3345.78, withoutDep: 2688.30 },
  "O-5": { withDep: 3548.40, withoutDep: 2874.78 },
  "O-6": { withDep: 3548.40, withoutDep: 2874.78 },
  "O-7": { withDep: 3738.48, withoutDep: 3049.20 },
  "O-8": { withDep: 3738.48, withoutDep: 3049.20 },
  "O-9": { withDep: 3738.48, withoutDep: 3049.20 },
  "O-10": { withDep: 3738.48, withoutDep: 3049.20 },
  "W-1": { withDep: 3077.52, withoutDep: 2424.72 },
  "W-2": { withDep: 3077.52, withoutDep: 2424.72 },
  "W-3": { withDep: 3345.78, withoutDep: 2688.30 },
  "W-4": { withDep: 3345.78, withoutDep: 2688.30 },
  "W-5": { withDep: 3548.40, withoutDep: 2874.78 },
};

export const PER_DIEM_CONUS = 164;
export const TLE_RATE_PER_DAY = 290;
export const PPM_RATE_PER_LB_PER_MILE = 0.00045;

export interface PCSResults {
  dla: number;
  tle: number;
  maltReimbursement: number;
  perDiem: number;
  perDiemDays: number;
  ppmReimbursement: number;
  weightAllowance: number;
  estimatedWeight: number;
  totalEstimate: number;
  travelDays: number;
}

export function calculatePCS(
  payGrade: string,
  withDependents: boolean,
  estimatedWeight: number,
  estimatedMiles: number,
  tleDays: number,
  travelDays: number,
): PCSResults {
  const dlaEntry = DLA_RATES[payGrade] ?? { withDep: 2500, withoutDep: 1900 };
  const dla = withDependents ? dlaEntry.withDep : dlaEntry.withoutDep;

  const tle = TLE_RATE_PER_DAY * Math.min(tleDays, 10);

  const perDiemDays = travelDays;
  const perDiem = PER_DIEM_CONUS * perDiemDays;

  const maltReimbursement = estimatedMiles * MALT_RATE_PER_MILE * (withDependents ? 2 : 1);

  const weightAllowance = WEIGHT_ALLOWANCES[payGrade] ?? 7000;
  const weight = Math.min(estimatedWeight, weightAllowance);
  const ppmReimbursement = weight * estimatedMiles * PPM_RATE_PER_LB_PER_MILE * 0.95;

  const totalEstimate = dla + tle + perDiem + maltReimbursement + ppmReimbursement;

  return {
    dla: Math.round(dla * 100) / 100,
    tle: Math.round(tle * 100) / 100,
    maltReimbursement: Math.round(maltReimbursement * 100) / 100,
    perDiem: Math.round(perDiem * 100) / 100,
    perDiemDays,
    ppmReimbursement: Math.round(ppmReimbursement * 100) / 100,
    weightAllowance,
    estimatedWeight: weight,
    totalEstimate: Math.round(totalEstimate * 100) / 100,
    travelDays,
  };
}
