interface MilitaryData {
  basePayTable: Record<string, Record<string, number>>;
  bahRates: Record<string, Record<string, { withDependents: number; withoutDependents: number }>>;
  basRates: Record<string, number>;
  stations: Array<{ name: string; zipCode: string; city: string; state: string }>;
}

let cachedData: MilitaryData | null = null;

export async function loadMilitaryData(): Promise<MilitaryData | null> {
  if (cachedData) return cachedData;

  try {
    const baseUrl = import.meta.env.BASE_URL ?? "/";
    const res = await fetch(`${baseUrl}api/pay/tables`);
    if (!res.ok) return null;
    cachedData = await res.json();
    return cachedData;
  } catch {
    return null;
  }
}

export function prefetchMilitaryData(): void {
  loadMilitaryData();
}

function getBasePay(data: MilitaryData, payGrade: string, yearsOfService: number): number {
  const gradeTable = data.basePayTable[payGrade];
  if (!gradeTable) return 0;
  const sortedYears = Object.keys(gradeTable).map(Number).sort((a, b) => b - a);
  for (const year of sortedYears) {
    if (yearsOfService >= year) return gradeTable[year]!;
  }
  return gradeTable[sortedYears[sortedYears.length - 1]!]!;
}

function getBasRate(data: MilitaryData, payGrade: string): number {
  if (payGrade.startsWith("E")) return data.basRates["enlisted"] ?? 0;
  if (payGrade.startsWith("O")) return data.basRates["officer"] ?? 0;
  if (payGrade.startsWith("W")) return data.basRates["warrant"] ?? 0;
  return 0;
}

function getBahRate(data: MilitaryData, zipCode: string, payGrade: string, withDependents: boolean): number | null {
  const zipRates = data.bahRates[zipCode];
  if (!zipRates) return null;
  const gradeRates = zipRates[payGrade];
  if (!gradeRates) return null;
  return withDependents ? gradeRates.withDependents : gradeRates.withoutDependents;
}

function r(v: number): number {
  return Math.round(v * 100) / 100;
}

export type OfflinePayResult = {
  payGrade: string;
  yearsOfService: number;
  dependencyStatus: string;
  basePay: number;
  bah: number;
  bas: number;
  totalMonthly: number;
  totalAnnual: number;
  civilianEquivalent: number;
};

export type OfflineBahResult = {
  zipCode: string;
  location: string;
  payGrade: string;
  withDependents: boolean;
  monthlyRate: number;
  annualRate: number;
  installation: string;
};

export type OfflineCalcError = { error: string };

export async function offlineCalculatePay(params: {
  payGrade: string;
  yearsOfService: number;
  dependencyStatus: string;
  zipCode?: string;
}): Promise<OfflinePayResult | OfflineCalcError> {
  const data = await loadMilitaryData();
  if (!data) return { error: "No cached rate data available. Connect to the internet to load data first." };

  const { payGrade, yearsOfService, dependencyStatus, zipCode } = params;
  const basePay = getBasePay(data, payGrade, yearsOfService);
  if (basePay === 0) return { error: `Pay grade ${payGrade} is not available in cached data.` };

  const withDependents = dependencyStatus !== "single";
  let bah = 0;
  if (zipCode) {
    const bahResult = getBahRate(data, zipCode, payGrade, withDependents);
    if (bahResult === null) {
      return { error: `No cached BAH rate for ${payGrade} at ZIP ${zipCode}. Try without a station or connect to the internet.` };
    }
    bah = bahResult;
  }

  const bas = getBasRate(data, payGrade);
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

export async function offlineLookupBah(params: {
  zipCode: string;
  payGrade: string;
  withDependents: boolean;
}): Promise<OfflineBahResult | OfflineCalcError> {
  const data = await loadMilitaryData();
  if (!data) return { error: "No cached rate data available. Connect to the internet to load data first." };

  const { zipCode, payGrade, withDependents } = params;
  const monthlyRate = getBahRate(data, zipCode, payGrade, withDependents);
  if (monthlyRate === null) {
    return { error: `No cached BAH rate for ${payGrade} at ZIP ${zipCode}. This combination is not available offline.` };
  }

  const station = data.stations.find((s) => s.zipCode === zipCode);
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

export function isOfflineError(result: unknown): result is OfflineCalcError {
  return typeof result === "object" && result !== null && "error" in result && typeof (result as OfflineCalcError).error === "string";
}
