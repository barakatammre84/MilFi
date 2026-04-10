export const FEDERAL_TAX_RATE = 0.22;
export const STATE_TAX_AVG = 0.05;
export const SDP_APR = 0.10;
export const SDP_CAP = 10000;
export const TSP_ANNUAL_LIMIT = 23500;

export interface DeploymentResults {
  czteTaxSavings: number;
  sdpEarnings: number;
  sdpContribution: number;
  tspContribution: number;
  tspTaxSavings: number;
  monthlyFreedUp: number;
  totalDeploymentSavings: number;
  rothAdvantage: number;
}

export function calculateDeployment(
  basePay: number,
  deploymentMonths: number,
  currentTspPercent: number,
  monthlyExpenses: number,
): DeploymentResults {
  const taxRate = FEDERAL_TAX_RATE + STATE_TAX_AVG;
  const czteTaxSavings = basePay * taxRate * deploymentMonths;

  const monthlyRate = SDP_APR / 12;
  const sdpContribution = Math.min(SDP_CAP, basePay * deploymentMonths * 0.5);
  let sdpEarnings = 0;
  for (let m = 0; m < deploymentMonths; m++) {
    const deposited = sdpContribution / deploymentMonths;
    sdpEarnings += deposited * monthlyRate * (deploymentMonths - m);
  }

  const monthlyTsp = (currentTspPercent / 100) * basePay;
  const maxMonthlyTsp = TSP_ANNUAL_LIMIT / 12;
  const recommendedTsp = Math.min(maxMonthlyTsp, basePay * 0.6);
  const tspContribution = recommendedTsp * deploymentMonths;
  const tspTaxSavings = (recommendedTsp - monthlyTsp) * taxRate * deploymentMonths;

  const monthlyFreedUp = basePay * taxRate - monthlyExpenses * 0.3;
  const rothAdvantage = czteTaxSavings * 0.4;

  const totalDeploymentSavings =
    czteTaxSavings + sdpEarnings + tspTaxSavings + monthlyFreedUp * deploymentMonths;

  return {
    czteTaxSavings: Math.round(czteTaxSavings * 100) / 100,
    sdpEarnings: Math.round(sdpEarnings * 100) / 100,
    sdpContribution: Math.round(sdpContribution * 100) / 100,
    tspContribution: Math.round(tspContribution * 100) / 100,
    tspTaxSavings: Math.round(tspTaxSavings * 100) / 100,
    monthlyFreedUp: Math.round(Math.max(0, monthlyFreedUp) * 100) / 100,
    totalDeploymentSavings: Math.round(totalDeploymentSavings * 100) / 100,
    rothAdvantage: Math.round(rothAdvantage * 100) / 100,
  };
}
