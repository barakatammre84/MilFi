export const PREDATORY_LENDERS = [
  "TITLEMAX",
  "WORLD ACCEPTANCE",
  "SECURITY FINANCE",
  "SPRINGLEAF",
  "ONEMAIN FINANCIAL",
  "MARINER FINANCE",
  "REGIONAL FINANCE",
  "HEIGHTS FINANCE",
  "WORLD FINANCE",
  "CHECK INTO CASH",
  "ADVANCE AMERICA",
  "CHECK 'N GO",
  "ACE CASH EXPRESS",
  "SPEEDY CASH",
  "QC HOLDINGS",
  "FIRST CASH",
  "EZ CORP",
  "DOLLAR FINANCIAL",
  "COMMUNITY CHOICE FINANCIAL",
  "CASH AMERICA",
  "RENT-A-CENTER",
  "AARON'S",
  "BUDDY'S HOME FURNISHINGS",
  "FLEXSHOPPER",
];

export function isPredatoryLender(merchantName: string): boolean {
  const upper = merchantName.toUpperCase();
  return PREDATORY_LENDERS.some((lender) => upper.includes(lender));
}
