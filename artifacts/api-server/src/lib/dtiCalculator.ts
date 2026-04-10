export const VA_GROSS_UP_FACTOR = 1.25;

export const VA_RESIDUAL_INCOME_THRESHOLDS: Record<string, Record<number, number>> = {
  northeast: { 1: 390, 2: 654, 3: 788, 4: 888, 5: 921 },
  midwest: { 1: 382, 2: 641, 3: 772, 4: 868, 5: 902 },
  south: { 1: 382, 2: 641, 3: 772, 4: 868, 5: 902 },
  west: { 1: 425, 2: 713, 3: 859, 4: 967, 5: 1004 },
};

export function getResidualIncomeRequired(region: string, familySize: number): number {
  const regionThresholds = VA_RESIDUAL_INCOME_THRESHOLDS[region];
  if (!regionThresholds) return 0;
  const cappedSize = Math.min(familySize, 5);
  const base = regionThresholds[cappedSize] || regionThresholds[5] || 0;
  if (familySize > 5) {
    return base + (familySize - 5) * 75;
  }
  return base;
}

export function round2(n: number): number {
  return Math.round(n * 100) / 100;
}

export interface DtiInput {
  income: { basePay: number; bah: number; bas: number; vaDisability: number; otherIncome: number };
  debts: { monthlyPayment: number }[];
  proposedMortgage: number;
  basGrossUpFactor?: number;
  vaDisability3YearConfirmed: boolean;
  squareFootage?: number;
  region: string;
  familySize: number;
  federalTax?: number;
  stateTax?: number;
  ficaTax?: number;
  childcareCosts?: number;
  jobRelatedExpenses?: number;
}

export interface DtiResult {
  conventionalDti: number;
  vaAdjustedDti: number;
  qualifyingIncome: number;
  vaQualifyingIncome: number;
  totalMonthlyDebts: number;
  residualIncome: number;
  residualIncomeRequired: number;
  residualIncomePass: boolean;
  maintenanceUtility: number;
  incomeBreakdown: {
    basePay: number;
    bah: number;
    bahGrossedUp: number;
    bas: number;
    basGrossedUp: number;
    vaDisability: number;
    vaDisabilityGrossedUp: number;
    otherIncome: number;
  };
}

export function calculateDti(input: DtiInput): DtiResult {
  const {
    income,
    debts,
    proposedMortgage,
    basGrossUpFactor,
    vaDisability3YearConfirmed,
    squareFootage,
    region,
    familySize,
    federalTax,
    stateTax,
    ficaTax,
    childcareCosts,
    jobRelatedExpenses,
  } = input;

  const grossUpFactor = basGrossUpFactor ?? VA_GROSS_UP_FACTOR;

  const bahGrossedUp = round2(income.bah * VA_GROSS_UP_FACTOR);
  const basGrossedUp = round2(income.bas * grossUpFactor);

  const vaDisabilityGrossedUp = vaDisability3YearConfirmed
    ? round2(income.vaDisability * VA_GROSS_UP_FACTOR)
    : 0;

  const conventionalIncome =
    income.basePay + income.bah + income.bas + income.otherIncome +
    (vaDisability3YearConfirmed ? income.vaDisability : 0);

  const vaAdjustedIncome =
    income.basePay + bahGrossedUp + basGrossedUp + income.otherIncome +
    vaDisabilityGrossedUp;

  const totalDebts = debts.reduce((sum, d) => sum + d.monthlyPayment, 0) + proposedMortgage;

  const conventionalDti = conventionalIncome > 0
    ? round2((totalDebts / conventionalIncome) * 100)
    : 0;

  const vaAdjustedDti = vaAdjustedIncome > 0
    ? round2((totalDebts / vaAdjustedIncome) * 100)
    : 0;

  const maintenanceUtility = round2((squareFootage ?? 0) * 0.14);

  const totalTaxes = (federalTax ?? 0) + (stateTax ?? 0) + (ficaTax ?? 0);

  const grossIncome =
    income.basePay + income.bah + income.bas + income.otherIncome +
    (vaDisability3YearConfirmed ? income.vaDisability : 0);

  const residualIncome = round2(
    grossIncome -
    totalDebts -
    maintenanceUtility -
    totalTaxes -
    (childcareCosts ?? 0) -
    (jobRelatedExpenses ?? 0)
  );

  const residualIncomeRequired = getResidualIncomeRequired(region, familySize);
  const residualIncomePass = residualIncome >= residualIncomeRequired;

  return {
    conventionalDti,
    vaAdjustedDti,
    qualifyingIncome: round2(conventionalIncome),
    vaQualifyingIncome: round2(vaAdjustedIncome),
    totalMonthlyDebts: round2(totalDebts),
    residualIncome,
    residualIncomeRequired,
    residualIncomePass,
    maintenanceUtility,
    incomeBreakdown: {
      basePay: round2(income.basePay),
      bah: round2(income.bah),
      bahGrossedUp,
      bas: round2(income.bas),
      basGrossedUp,
      vaDisability: round2(income.vaDisability),
      vaDisabilityGrossedUp,
      otherIncome: round2(income.otherIncome),
    },
  };
}
