const BASE_PAY_TABLE: Record<string, Record<number, number>> = {
  "E-1": { 0: 1917.60, 2: 1917.60, 3: 1917.60, 4: 1917.60, 6: 1917.60 },
  "E-2": { 0: 2149.20, 2: 2149.20, 3: 2149.20, 4: 2149.20, 6: 2149.20 },
  "E-3": { 0: 2259.90, 2: 2402.70, 3: 2545.50, 4: 2545.50, 6: 2545.50 },
  "E-4": { 0: 2503.50, 2: 2632.50, 3: 2775.30, 4: 2893.50, 6: 3013.50, 8: 3013.50 },
  "E-5": { 0: 2730.30, 2: 2914.50, 3: 3057.30, 4: 3200.10, 6: 3390.90, 8: 3602.70, 10: 3746.70, 12: 3746.70 },
  "E-6": { 0: 2980.50, 2: 3277.80, 3: 3420.60, 4: 3563.40, 6: 3706.20, 8: 4040.70, 10: 4159.20, 12: 4278.00, 14: 4420.80, 16: 4420.80, 18: 4420.80 },
  "E-7": { 0: 3445.80, 2: 3762.30, 3: 3905.10, 4: 4095.90, 6: 4238.70, 8: 4500.90, 10: 4643.70, 12: 4881.30, 14: 5095.80, 16: 5238.60, 18: 5381.40, 20: 5476.50, 22: 5619.60, 24: 5762.40, 26: 5762.40 },
  "E-8": { 0: 4948.20, 8: 5238.60, 10: 5381.40, 12: 5619.60, 14: 5810.10, 16: 5977.50, 18: 6120.30, 20: 6310.80, 22: 6453.60, 24: 6596.40, 26: 6739.20 },
  "E-9": { 0: 6044.40, 10: 6358.80, 12: 6596.40, 14: 6810.90, 16: 7025.40, 18: 7215.90, 20: 7454.10, 22: 7644.60, 24: 7835.10, 26: 8025.60 },
  "O-1": { 0: 3637.20, 2: 3789.90, 3: 4582.50, 4: 4582.50, 6: 4582.50 },
  "O-2": { 0: 4190.10, 2: 4773.60, 3: 5499.30, 4: 5684.70, 6: 5803.20, 8: 5803.20 },
  "O-3": { 0: 4849.80, 2: 5499.30, 3: 5936.40, 4: 6472.80, 6: 6782.70, 8: 7121.10, 10: 7388.10, 12: 7655.40, 14: 7846.20 },
  "O-4": { 0: 5544.30, 2: 6417.00, 3: 6843.90, 4: 6938.70, 6: 7334.40, 8: 7778.10, 10: 8245.50, 12: 8664.90, 14: 8950.20, 16: 9140.70, 18: 9235.80 },
  "O-5": { 0: 6431.70, 2: 7245.30, 3: 7749.60, 4: 7845.30, 6: 8149.80, 8: 8549.40, 10: 8997.30, 12: 9444.30, 14: 9844.50, 16: 10244.10, 18: 10596.00, 20: 10596.00, 22: 10596.00 },
  "O-6": { 0: 7715.70, 2: 8473.50, 3: 9020.70, 4: 9020.70, 6: 9068.70, 8: 9444.30, 10: 9492.00, 12: 9492.00, 14: 9939.90, 16: 10863.60, 18: 11406.30, 20: 11901.60, 22: 12207.60, 24: 12561.30, 26: 13176.30 },
  "O-7": { 0: 10168.50, 2: 10637.10, 3: 10863.60, 4: 11034.00, 6: 11348.10, 8: 11662.50, 10: 12024.30, 12: 12387.00, 14: 12749.40, 16: 13176.30 },
  "O-8": { 0: 11262.30, 2: 11614.20, 3: 11862.30, 4: 11934.00, 6: 12244.50, 8: 12749.40, 10: 12868.20, 12: 13176.30, 14: 13416.60 },
  "O-9": { 0: 12370.50, 2: 12656.40, 3: 12918.30, 4: 13176.30, 6: 13416.60 },
  "O-10": { 0: 13753.50, 2: 13753.50, 3: 13753.50, 4: 13753.50, 6: 13753.50 },
  "W-1": { 0: 3399.00, 2: 3762.30, 3: 3905.10, 4: 4095.90, 6: 4286.40, 8: 4619.70, 10: 4810.50, 12: 5048.70, 14: 5238.60, 16: 5429.40, 18: 5619.60, 20: 5810.10 },
  "W-2": { 0: 3875.70, 2: 4238.70, 3: 4381.50, 4: 4477.50, 6: 4715.70, 8: 5095.80, 10: 5286.60, 12: 5476.50, 14: 5619.60, 16: 5810.10, 18: 5977.50, 20: 6167.70, 22: 6310.80 },
  "W-3": { 0: 4381.50, 2: 4572.30, 3: 4762.80, 4: 4810.50, 6: 5001.00, 8: 5429.40, 10: 5619.60, 12: 5810.10, 14: 6072.00, 16: 6310.80, 18: 6501.60, 20: 6691.50, 22: 6882.30, 24: 6882.30 },
  "W-4": { 0: 4797.90, 2: 5164.50, 3: 5355.00, 4: 5429.40, 6: 5684.70, 8: 6072.00, 10: 6310.80, 12: 6596.40, 14: 6882.30, 16: 7121.10, 18: 7311.60, 20: 7501.50, 22: 7692.30, 24: 7882.50, 26: 7882.50 },
  "W-5": { 0: 5355.00, 2: 5739.30, 3: 5930.10, 4: 6001.50, 6: 6310.80, 8: 6691.50, 10: 6882.30, 12: 7216.80, 14: 7501.50, 16: 7835.10, 18: 8025.60, 20: 8216.10, 22: 8406.00, 24: 8596.50, 26: 8786.70 },
};

const BAS_RATES: Record<string, number> = {
  enlisted: 452.56,
  officer: 311.68,
  warrant: 311.68,
};

const BAH_RATES: Record<string, Record<string, { withDependents: number; withoutDependents: number }>> = {
  "28307": { "E-1": { withDependents: 1233, withoutDependents: 942 }, "E-5": { withDependents: 1413, withoutDependents: 1119 }, "O-3": { withDependents: 1647, withoutDependents: 1350 } },
  "76544": { "E-5": { withDependents: 1275, withoutDependents: 1014 }, "O-3": { withDependents: 1512, withoutDependents: 1233 } },
  "92055": { "E-5": { withDependents: 2556, withoutDependents: 2031 }, "O-3": { withDependents: 2928, withoutDependents: 2385 } },
};

const STATIONS: Array<{ name: string; zipCode: string; city: string; state: string }> = [
  { name: "Fort Liberty", zipCode: "28307", city: "Fayetteville", state: "NC" },
  { name: "Fort Cavazos", zipCode: "76544", city: "Killeen", state: "TX" },
  { name: "Camp Pendleton", zipCode: "92055", city: "Oceanside", state: "CA" },
];

function getBasePay(payGrade: string, yearsOfService: number): number {
  const gradeTable = BASE_PAY_TABLE[payGrade];
  if (!gradeTable) return 0;
  const sortedYears = Object.keys(gradeTable).map(Number).sort((a, b) => b - a);
  for (const year of sortedYears) {
    if (yearsOfService >= year) return gradeTable[year]!;
  }
  return gradeTable[sortedYears[sortedYears.length - 1]!]!;
}

function getBasRate(payGrade: string): number {
  if (payGrade.startsWith("E")) return BAS_RATES["enlisted"]!;
  if (payGrade.startsWith("O")) return BAS_RATES["officer"]!;
  if (payGrade.startsWith("W")) return BAS_RATES["warrant"]!;
  return 0;
}

function getBahRate(zipCode: string, payGrade: string, withDependents: boolean): number {
  const zipRates = BAH_RATES[zipCode];
  if (!zipRates) return 0;
  const gradeRates = zipRates[payGrade];
  if (!gradeRates) return 0;
  return withDependents ? gradeRates.withDependents : gradeRates.withoutDependents;
}

function r(v: number): number {
  return Math.round(v * 100) / 100;
}

export function offlineCalculatePay(params: {
  payGrade: string;
  yearsOfService: number;
  dependencyStatus: string;
  zipCode?: string;
}) {
  const { payGrade, yearsOfService, dependencyStatus, zipCode } = params;
  const basePay = getBasePay(payGrade, yearsOfService);
  if (basePay === 0) return null;

  const withDependents = dependencyStatus !== "single";
  const bah = zipCode ? getBahRate(zipCode, payGrade, withDependents) : 0;
  const bas = getBasRate(payGrade);
  const totalMonthly = basePay + bah + bas;
  const taxFreeAllowances = bah + bas;
  const taxFreeEquivalent = taxFreeAllowances / (1 - 0.22);
  const civilianEquivalent = (basePay + taxFreeEquivalent) * 12;

  return {
    payGrade,
    yearsOfService,
    dependencyStatus,
    basePay: r(basePay),
    bah: r(bah),
    bas: r(bas),
    totalMonthly: r(totalMonthly),
    totalAnnual: r(totalMonthly * 12),
    civilianEquivalent: r(civilianEquivalent),
  };
}

export function offlineLookupBah(params: {
  zipCode: string;
  payGrade: string;
  withDependents: boolean;
}) {
  const { zipCode, payGrade, withDependents } = params;
  const monthlyRate = getBahRate(zipCode, payGrade, withDependents);
  if (monthlyRate === 0) return null;

  const station = STATIONS.find((s) => s.zipCode === zipCode);
  return {
    zipCode,
    location: station ? `${station.city}, ${station.state}` : zipCode,
    payGrade,
    withDependents,
    monthlyRate,
    annualRate: monthlyRate * 12,
    installation: station?.name ?? "Unknown",
  };
}
