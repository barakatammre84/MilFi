export const RANKS = {
  enlisted: [
    { code: "E-1", title: "Private / Seaman Recruit", abbr: "PVT/SR" },
    { code: "E-2", title: "Private / Seaman Apprentice", abbr: "PFC/SA" },
    { code: "E-3", title: "Private First Class / Seaman", abbr: "PFC/SN" },
    { code: "E-4", title: "Specialist / Petty Officer 3rd", abbr: "SPC/PO3" },
    { code: "E-5", title: "Sergeant / Petty Officer 2nd", abbr: "SGT/PO2" },
    { code: "E-6", title: "Staff Sergeant / Petty Officer 1st", abbr: "SSG/PO1" },
    { code: "E-7", title: "Sergeant First Class / Chief PO", abbr: "SFC/CPO" },
    { code: "E-8", title: "Master Sergeant / Senior Chief PO", abbr: "MSG/SCPO" },
    { code: "E-9", title: "Sergeant Major / Master Chief PO", abbr: "SGM/MCPO" },
  ],
  warrant: [
    { code: "W-1", title: "Warrant Officer 1", abbr: "WO1" },
    { code: "W-2", title: "Chief Warrant Officer 2", abbr: "CW2" },
    { code: "W-3", title: "Chief Warrant Officer 3", abbr: "CW3" },
    { code: "W-4", title: "Chief Warrant Officer 4", abbr: "CW4" },
    { code: "W-5", title: "Chief Warrant Officer 5", abbr: "CW5" },
  ],
  officer: [
    { code: "O-1", title: "Second Lieutenant / Ensign", abbr: "2LT/ENS" },
    { code: "O-2", title: "First Lieutenant / Lieutenant JG", abbr: "1LT/LTJG" },
    { code: "O-3", title: "Captain / Lieutenant", abbr: "CPT/LT" },
    { code: "O-4", title: "Major / Lieutenant Commander", abbr: "MAJ/LCDR" },
    { code: "O-5", title: "Lieutenant Colonel / Commander", abbr: "LTC/CDR" },
    { code: "O-6", title: "Colonel / Captain", abbr: "COL/CAPT" },
    { code: "O-7", title: "Brigadier General / Rear Admiral LH", abbr: "BG/RDML" },
    { code: "O-8", title: "Major General / Rear Admiral UH", abbr: "MG/RADM" },
    { code: "O-9", title: "Lieutenant General / Vice Admiral", abbr: "LTG/VADM" },
    { code: "O-10", title: "General / Admiral", abbr: "GEN/ADM" },
  ],
};

export const ALL_RANKS = [
  ...RANKS.enlisted,
  ...RANKS.warrant,
  ...RANKS.officer,
];

export const BASE_PAY_2024: Record<string, Record<number, number>> = {
  "E-1": { 0: 1917.60, 2: 1917.60, 3: 1917.60, 4: 1917.60, 6: 1917.60 },
  "E-2": { 0: 2149.20, 2: 2149.20, 3: 2149.20, 4: 2149.20, 6: 2149.20 },
  "E-3": { 0: 2259.90, 2: 2402.70, 3: 2549.70, 4: 2549.70, 6: 2549.70 },
  "E-4": { 0: 2503.50, 2: 2632.20, 3: 2775.30, 4: 2891.40, 6: 3013.20 },
  "E-5": { 0: 2730.30, 2: 2913.90, 3: 3057.00, 4: 3173.10, 6: 3393.30 },
  "E-6": { 0: 2980.50, 2: 3279.30, 3: 3422.40, 4: 3538.50, 6: 3834.30 },
  "E-7": { 0: 3445.80, 2: 3762.90, 3: 3906.00, 4: 4093.50, 6: 4236.60 },
  "E-8": { 0: 4957.20, 2: 5100.30, 3: 5243.40, 4: 5386.50, 6: 5672.70 },
  "E-9": { 0: 6055.50, 2: 6198.60, 3: 6341.70, 4: 6484.80, 6: 6913.80 },
  "W-1": { 0: 3555.90, 2: 3936.30, 3: 4039.50, 4: 4260.60, 6: 4441.80 },
  "W-2": { 0: 4032.60, 2: 4410.30, 3: 4528.50, 4: 4605.90, 6: 4853.70 },
  "W-3": { 0: 4576.50, 2: 4768.80, 3: 4960.80, 4: 5029.50, 6: 5236.20 },
  "W-4": { 0: 5014.50, 2: 5393.40, 3: 5393.40, 4: 5462.10, 6: 5714.10 },
  "W-5": { 0: 6293.10, 2: 6582.30, 3: 6582.30, 4: 6727.50, 6: 7068.00 },
  "O-1": { 0: 3826.20, 2: 3983.40, 3: 4816.20, 4: 4816.20, 6: 4816.20 },
  "O-2": { 0: 4407.30, 2: 5017.50, 3: 5780.10, 4: 5975.10, 6: 5975.10 },
  "O-3": { 0: 5103.90, 2: 5787.00, 3: 6249.00, 4: 6816.00, 6: 7146.90 },
  "O-4": { 0: 5810.10, 2: 6724.80, 3: 7175.40, 4: 7279.50, 6: 7697.10 },
  "O-5": { 0: 6741.90, 2: 7594.50, 3: 8120.10, 4: 8214.30, 6: 8530.50 },
  "O-6": { 0: 7891.50, 2: 8672.10, 3: 9232.50, 4: 9232.50, 6: 9277.80 },
  "O-7": { 0: 10383.60, 2: 10865.70, 3: 11085.00, 4: 11268.30, 6: 11594.70 },
  "O-8": { 0: 12498.90, 2: 12897.60, 3: 13177.50, 4: 13269.00, 6: 13782.60 },
  "O-9": { 0: 14169.30, 2: 14169.30, 3: 14490.90, 4: 14590.50, 6: 15317.40 },
  "O-10": { 0: 17675.10, 2: 17675.10, 3: 17675.10, 4: 17675.10, 6: 17675.10 },
};

export const BAS_RATES = {
  enlisted: 452.56,
  officer: 311.68,
};

export const BAH_RATES: Record<string, Record<string, { withDep: number; withoutDep: number }>> = {
  "Fort Bragg, NC": {
    "E-1": { withDep: 1233, withoutDep: 1032 },
    "E-5": { withDep: 1428, withoutDep: 1212 },
    "E-7": { withDep: 1536, withoutDep: 1338 },
    "O-1": { withDep: 1416, withoutDep: 1176 },
    "O-3": { withDep: 1656, withoutDep: 1434 },
    "O-5": { withDep: 1818, withoutDep: 1596 },
  },
  "Camp Pendleton, CA": {
    "E-1": { withDep: 2352, withoutDep: 1968 },
    "E-5": { withDep: 2724, withoutDep: 2310 },
    "E-7": { withDep: 2931, withoutDep: 2553 },
    "O-1": { withDep: 2700, withoutDep: 2244 },
    "O-3": { withDep: 3159, withoutDep: 2736 },
    "O-5": { withDep: 3468, withoutDep: 3045 },
  },
  "Joint Base Lewis-McChord, WA": {
    "E-1": { withDep: 1803, withoutDep: 1509 },
    "E-5": { withDep: 2088, withoutDep: 1773 },
    "E-7": { withDep: 2247, withoutDep: 1959 },
    "O-1": { withDep: 2070, withoutDep: 1719 },
    "O-3": { withDep: 2421, withoutDep: 2097 },
    "O-5": { withDep: 2661, withoutDep: 2334 },
  },
  "Fort Hood, TX": {
    "E-1": { withDep: 1230, withoutDep: 1029 },
    "E-5": { withDep: 1425, withoutDep: 1209 },
    "E-7": { withDep: 1533, withoutDep: 1335 },
    "O-1": { withDep: 1413, withoutDep: 1173 },
    "O-3": { withDep: 1653, withoutDep: 1431 },
    "O-5": { withDep: 1815, withoutDep: 1593 },
  },
  "Naval Station Norfolk, VA": {
    "E-1": { withDep: 1578, withoutDep: 1320 },
    "E-5": { withDep: 1827, withoutDep: 1551 },
    "E-7": { withDep: 1968, withoutDep: 1713 },
    "O-1": { withDep: 1809, withoutDep: 1503 },
    "O-3": { withDep: 2118, withoutDep: 1833 },
    "O-5": { withDep: 2325, withoutDep: 2040 },
  },
  "Fort Stewart, GA": {
    "E-1": { withDep: 1215, withoutDep: 1017 },
    "E-5": { withDep: 1407, withoutDep: 1194 },
    "E-7": { withDep: 1515, withoutDep: 1320 },
    "O-1": { withDep: 1395, withoutDep: 1158 },
    "O-3": { withDep: 1632, withoutDep: 1413 },
    "O-5": { withDep: 1794, withoutDep: 1575 },
  },
  "Joint Base San Antonio, TX": {
    "E-1": { withDep: 1365, withoutDep: 1143 },
    "E-5": { withDep: 1581, withoutDep: 1341 },
    "E-7": { withDep: 1701, withoutDep: 1482 },
    "O-1": { withDep: 1566, withoutDep: 1302 },
    "O-3": { withDep: 1833, withoutDep: 1587 },
    "O-5": { withDep: 2013, withoutDep: 1767 },
  },
  "Pearl Harbor, HI": {
    "E-1": { withDep: 2784, withoutDep: 2328 },
    "E-5": { withDep: 3225, withoutDep: 2736 },
    "E-7": { withDep: 3471, withoutDep: 3024 },
    "O-1": { withDep: 3195, withoutDep: 2655 },
    "O-3": { withDep: 3741, withoutDep: 3237 },
    "O-5": { withDep: 4107, withoutDep: 3606 },
  },
};

export const BAH_LOCATIONS = Object.keys(BAH_RATES);

export const BUDGET_CATEGORIES = [
  { id: "housing", label: "Housing", icon: "home" as const },
  { id: "utilities", label: "Utilities", icon: "zap" as const },
  { id: "groceries", label: "Groceries", icon: "shopping-cart" as const },
  { id: "transportation", label: "Transportation", icon: "truck" as const },
  { id: "insurance", label: "Insurance", icon: "shield" as const },
  { id: "childcare", label: "Childcare", icon: "users" as const },
  { id: "entertainment", label: "Entertainment", icon: "film" as const },
  { id: "dining", label: "Dining Out", icon: "coffee" as const },
  { id: "savings", label: "Savings/TSP", icon: "trending-up" as const },
  { id: "subscriptions", label: "Subscriptions", icon: "repeat" as const },
  { id: "personal", label: "Personal", icon: "user" as const },
  { id: "other", label: "Other", icon: "more-horizontal" as const },
];

export const YEARS_OF_SERVICE = [0, 2, 3, 4, 6, 8, 10, 12, 14, 16, 18, 20];

export function getBasePay(rank: string, years: number): number {
  const rankPay = BASE_PAY_2024[rank];
  if (!rankPay) return 0;
  const sortedYears = Object.keys(rankPay).map(Number).sort((a, b) => b - a);
  const matchYear = sortedYears.find((y) => years >= y);
  return matchYear !== undefined ? rankPay[matchYear] : 0;
}

export function getBAS(rank: string): number {
  if (rank.startsWith("E-")) return BAS_RATES.enlisted;
  return BAS_RATES.officer;
}

export function getBAH(
  location: string,
  rank: string,
  hasDependents: boolean
): number | null {
  const locRates = BAH_RATES[location];
  if (!locRates) return null;
  const rankRates = locRates[rank];
  if (!rankRates) return null;
  return hasDependents ? rankRates.withDep : rankRates.withoutDep;
}
