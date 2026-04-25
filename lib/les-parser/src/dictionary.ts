import type { LesSectionKind } from "./types";

export interface DictionaryEntry {
  code: string;
  aliases?: string[];
  name: string;
  category: LesSectionKind;
  description: string;
  taxable: boolean;
}

export const LES_DICTIONARY: DictionaryEntry[] = [
  {
    code: "BASE PAY",
    aliases: ["BASIC PAY", "BASEPAY"],
    name: "Basic Pay",
    category: "entitlements",
    description:
      "Your monthly salary based on pay grade and years of service. This is the foundation of your military compensation and is taxable income.",
    taxable: true,
  },
  {
    code: "BAH",
    aliases: ["BAH-W", "BAH-S", "BAH-DIFF", "BAH WITH DEP", "BAH W/O DEP"],
    name: "Basic Allowance for Housing",
    category: "entitlements",
    description:
      "A monthly allowance to help offset housing costs. The rate depends on your duty station ZIP, pay grade, and dependency status. BAH is tax-free.",
    taxable: false,
  },
  {
    code: "BAS",
    name: "Basic Allowance for Subsistence",
    category: "entitlements",
    description:
      "Monthly food allowance. Enlisted members receive a higher rate than officers. BAS is tax-free.",
    taxable: false,
  },
  {
    code: "COLA",
    aliases: ["CONUS COLA", "OCONUS COLA"],
    name: "Cost of Living Allowance",
    category: "entitlements",
    description:
      "Additional allowance for high-cost areas (CONUS) or overseas locations. Adjusts for the local economy. Tax-free.",
    taxable: false,
  },
  {
    code: "FSA",
    aliases: ["FSA II", "FAMILY SEP ALLOW"],
    name: "Family Separation Allowance",
    category: "entitlements",
    description:
      "Paid when separated from dependents for more than 30 days due to military orders. Currently $250/month. Tax-free.",
    taxable: false,
  },
  {
    code: "HDP",
    aliases: ["HDP-L", "HDP-M"],
    name: "Hardship Duty Pay",
    category: "entitlements",
    description:
      "Extra pay for duty in hardship locations. Ranges from $50–$150/month depending on location.",
    taxable: true,
  },
  {
    code: "HFP/IDP",
    aliases: ["HFP", "IDP", "IMMINENT DANGER"],
    name: "Hostile Fire / Imminent Danger Pay",
    category: "entitlements",
    description:
      "Paid when serving in a designated hostile fire or imminent danger zone. Currently $225/month. Tax-free under CZTE.",
    taxable: false,
  },
  {
    code: "JUMP",
    aliases: ["JUMP PAY", "PARACHUTE"],
    name: "Parachute / Jump Pay",
    category: "entitlements",
    description:
      "Hazardous Duty Incentive Pay for parachute duty. $150/month for non-HALO, $225/month for HALO.",
    taxable: true,
  },
  {
    code: "FLIGHT",
    aliases: ["FLIGHT PAY", "ACIP", "AVIP"],
    name: "Flight / Aviation Incentive Pay",
    category: "entitlements",
    description:
      "Aviation Career Incentive Pay for officers performing operational flying duties. Varies by years of aviation service.",
    taxable: true,
  },
  {
    code: "SDAP",
    aliases: ["SPECIAL DUTY"],
    name: "Special Duty Assignment Pay",
    category: "entitlements",
    description:
      "Compensates members for assignments to extremely difficult duties (recruiter, drill sergeant, etc.). Up to $450/month.",
    taxable: true,
  },
  {
    code: "SUBSAS",
    aliases: ["SEA PAY", "CSP"],
    name: "Career Sea Pay",
    category: "entitlements",
    description: "Special pay for service members assigned to sea duty.",
    taxable: true,
  },
  {
    code: "ENLBONUS",
    aliases: ["ENL BONUS", "REENL BONUS", "SRB"],
    name: "Enlistment / Reenlistment Bonus",
    category: "entitlements",
    description:
      "Lump-sum or installment bonus for enlistment, reenlistment, or critical-skill retention. Taxable.",
    taxable: true,
  },
  {
    code: "FITW",
    aliases: ["FED TAX", "FEDERAL"],
    name: "Federal Income Tax Withholding",
    category: "deductions",
    description:
      "Federal income tax withheld based on your W-4. Only applies to taxable pay. Allowances like BAH/BAS are not taxed.",
    taxable: true,
  },
  {
    code: "SITW",
    aliases: ["STATE TAX", "STATE"],
    name: "State Income Tax Withholding",
    category: "deductions",
    description:
      "State income tax based on your state of legal residence (SLR). Some states have no income tax.",
    taxable: true,
  },
  {
    code: "FICA-SS",
    aliases: ["FICA SOC", "OASDI", "SOC SEC"],
    name: "Social Security Tax (OASDI)",
    category: "deductions",
    description:
      "Social Security tax at 6.2% of taxable wages up to the annual cap. Funds your future Social Security benefits.",
    taxable: true,
  },
  {
    code: "FICA-MED",
    aliases: ["MEDICARE", "FICA MED"],
    name: "Medicare Tax",
    category: "deductions",
    description:
      "Medicare tax at 1.45% of all taxable wages with no cap. Funds the Medicare program.",
    taxable: true,
  },
  {
    code: "SGLI",
    aliases: ["SGLI PREMIUM"],
    name: "Servicemembers Group Life Insurance",
    category: "deductions",
    description:
      "Life insurance premium. Maximum coverage is $500,000 at $25/month. You can reduce coverage or decline.",
    taxable: false,
  },
  {
    code: "TSGLI",
    aliases: ["TRAUM"],
    name: "Traumatic Injury Protection (TSGLI)",
    category: "deductions",
    description:
      "Automatic $1/month add-on to SGLI providing a lump-sum payment for qualifying traumatic injuries.",
    taxable: false,
  },
  {
    code: "FSGLI",
    aliases: ["FAMILY SGLI"],
    name: "Family SGLI Spouse Coverage",
    category: "deductions",
    description:
      "Optional spouse life insurance (up to $100,000). Premium varies by spouse age.",
    taxable: false,
  },
  {
    code: "TSP",
    aliases: ["TSP CONT", "TSP TRAD", "TSP ROTH"],
    name: "Thrift Savings Plan Contribution",
    category: "deductions",
    description:
      "Retirement savings contribution. Traditional (pre-tax) or Roth (post-tax). Government matches up to 5% under BRS.",
    taxable: false,
  },
  {
    code: "AFRH",
    aliases: ["AFRDP", "ARMED FORCES RET"],
    name: "Armed Forces Retirement Home Contribution",
    category: "deductions",
    description: "Mandatory $0.50/month contribution to the AFRH trust fund.",
    taxable: false,
  },
  {
    code: "MID-MO",
    aliases: ["MID MO PAY", "MID-MONTH", "MID MONTH"],
    name: "Mid-Month Pay",
    category: "deductions",
    description:
      "Half of your monthly pay paid on the 15th. Shown as a deduction so the end-of-month LES reflects only the 2nd half.",
    taxable: false,
  },
  {
    code: "ADV PAY",
    aliases: ["ADVANCE PAY"],
    name: "Advance Pay Repayment",
    category: "deductions",
    description:
      "Repayment of an advance of basic pay (typically issued for PCS moves). Auto-deducted over 12 months.",
    taxable: false,
  },
  {
    code: "DEBT",
    aliases: ["DFAS DEBT", "MIL DEBT"],
    name: "DFAS Debt Repayment",
    category: "deductions",
    description:
      "Recoupment of overpayment, lost equipment, or other DFAS-assessed debt. Review carefully and dispute via your finance office if incorrect.",
    taxable: false,
  },
  {
    code: "MEAL DED",
    aliases: ["MEALS", "ESM", "DINING FAC"],
    name: "Meal Deduction",
    category: "deductions",
    description:
      "Daily charge for chow hall meals when subsistence-in-kind is provided. Common for trainees and shipboard sailors.",
    taxable: false,
  },
  {
    code: "DENTAL",
    aliases: ["TRICARE DEN", "TDP"],
    name: "Tricare Dental Premium",
    category: "deductions",
    description:
      "Tricare Dental Program (TDP) family premium when enrolled. Active-duty members themselves get free dental.",
    taxable: false,
  },
  {
    code: "DISCRETIONARY",
    aliases: ["DISC ALMT", "ALLOTMENT"],
    name: "Discretionary Allotment",
    category: "allotments",
    description:
      "Voluntary allotment to a bank account, family member, or investment account. Manage through myPay.",
    taxable: false,
  },
  {
    code: "CFC",
    aliases: ["CHARITY", "COMBINED FED"],
    name: "Combined Federal Campaign",
    category: "allotments",
    description: "Voluntary charitable donations through the CFC program.",
    taxable: false,
  },
  {
    code: "SAVINGS BOND",
    aliases: ["BOND", "TREASURY"],
    name: "Savings Bond / Treasury Direct",
    category: "allotments",
    description: "Voluntary allotment to purchase US savings bonds.",
    taxable: false,
  },
  {
    code: "INSURANCE",
    aliases: ["INS ALMT", "INSURANCE ALMT"],
    name: "Commercial Insurance Allotment",
    category: "allotments",
    description:
      "Commercial life or property insurance premium paid via allotment. Compare to non-allotment options for cost.",
    taxable: false,
  },
  {
    code: "MORTGAGE",
    aliases: ["MORTGAGE ALMT", "RENT", "HOUSING ALMT"],
    name: "Mortgage / Rent Allotment",
    category: "allotments",
    description:
      "Allotment to a mortgage or rental payee. Verify the payee is your actual landlord/lender.",
    taxable: false,
  },
  {
    code: "LOAN ALMT",
    aliases: ["LOAN", "REPAY ALMT", "PAYDAY"],
    name: "Loan / Lender Allotment",
    category: "allotments",
    description:
      "Allotment to a lender. Watch for high-APR lenders or rent-to-own outfits that target service members.",
    taxable: false,
  },
];

const NORMALIZE_TOKEN = (s: string) => s.replace(/[^A-Z0-9]/g, "");

const lookupIndex = new Map<string, DictionaryEntry>();

for (const entry of LES_DICTIONARY) {
  lookupIndex.set(NORMALIZE_TOKEN(entry.code.toUpperCase()), entry);
  for (const alias of entry.aliases ?? []) {
    lookupIndex.set(NORMALIZE_TOKEN(alias.toUpperCase()), entry);
  }
}

export function findDictionaryEntry(rawCode: string): DictionaryEntry | undefined {
  const key = NORMALIZE_TOKEN(rawCode.toUpperCase());
  if (!key) return undefined;
  if (lookupIndex.has(key)) return lookupIndex.get(key);
  for (const [dictKey, entry] of lookupIndex) {
    if (dictKey.length >= 3 && (key.includes(dictKey) || dictKey.includes(key))) {
      return entry;
    }
  }
  return undefined;
}

export function describeUnknownCode(rawCode: string, category: LesSectionKind): DictionaryEntry {
  return {
    code: rawCode.toUpperCase(),
    name: rawCode.toUpperCase(),
    category,
    description:
      "We don't recognize this LES code yet. Check your branch's pay manual or ask your finance office to confirm what it represents.",
    taxable: category === "entitlements",
  };
}
