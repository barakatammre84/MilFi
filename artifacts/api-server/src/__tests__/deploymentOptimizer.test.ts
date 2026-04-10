import { describe, it, expect } from "vitest";
import {
  calculateDeployment,
  FEDERAL_TAX_RATE,
  STATE_TAX_AVG,
  SDP_APR,
  SDP_CAP,
  TSP_ANNUAL_LIMIT,
} from "@web/lib/deployment-calculator";

describe("CZTE Tax Savings", () => {
  it("calculates CZTE savings at combined 27% rate", () => {
    const result = calculateDeployment(4000, 6, 5, 1500);
    const taxRate = FEDERAL_TAX_RATE + STATE_TAX_AVG;
    const expected = 4000 * taxRate * 6;
    expect(result.czteTaxSavings).toBeCloseTo(expected, 2);
  });

  it("scales linearly with deployment length", () => {
    const short = calculateDeployment(4000, 3, 5, 1500);
    const long = calculateDeployment(4000, 9, 5, 1500);
    expect(long.czteTaxSavings).toBeCloseTo(short.czteTaxSavings * 3, 2);
  });

  it("scales linearly with base pay", () => {
    const low = calculateDeployment(3000, 6, 5, 1500);
    const high = calculateDeployment(6000, 6, 5, 1500);
    expect(high.czteTaxSavings).toBeCloseTo(low.czteTaxSavings * 2, 2);
  });

  it("is zero when base pay is 0", () => {
    const result = calculateDeployment(0, 6, 5, 1500);
    expect(result.czteTaxSavings).toBe(0);
  });
});

describe("SDP Earnings (10% APR)", () => {
  it("uses correct APR constant", () => {
    expect(SDP_APR).toBe(0.10);
  });

  it("caps SDP contribution at $10,000", () => {
    expect(SDP_CAP).toBe(10000);
    const result = calculateDeployment(5000, 12, 5, 1500);
    expect(result.sdpContribution).toBe(10000);
  });

  it("calculates contribution as 50% of total base pay when under cap", () => {
    const result = calculateDeployment(3000, 6, 5, 1500);
    const expectedContribution = Math.min(SDP_CAP, 3000 * 6 * 0.5);
    expect(result.sdpContribution).toBe(expectedContribution);
  });

  it("earns positive interest over deployment", () => {
    const result = calculateDeployment(4000, 9, 5, 1500);
    expect(result.sdpEarnings).toBeGreaterThan(0);
  });

  it("earnings increase with longer deployment", () => {
    const short = calculateDeployment(4000, 3, 5, 1500);
    const long = calculateDeployment(4000, 12, 5, 1500);
    expect(long.sdpEarnings).toBeGreaterThan(short.sdpEarnings);
  });

  it("calculates monthly compounding correctly for 6 months", () => {
    const basePay = 4000;
    const months = 6;
    const contribution = Math.min(SDP_CAP, basePay * months * 0.5);
    const monthlyRate = SDP_APR / 12;
    const deposited = contribution / months;
    let expectedEarnings = 0;
    for (let m = 0; m < months; m++) {
      expectedEarnings += deposited * monthlyRate * (months - m);
    }
    const result = calculateDeployment(basePay, months, 5, 1500);
    expect(result.sdpEarnings).toBeCloseTo(expectedEarnings, 2);
  });
});

describe("TSP Calculations", () => {
  it("uses correct TSP annual limit", () => {
    expect(TSP_ANNUAL_LIMIT).toBe(23500);
  });

  it("recommends TSP based on 60% of base pay or annual limit", () => {
    const basePay = 4000;
    const result = calculateDeployment(basePay, 6, 5, 1500);
    const maxMonthlyTsp = TSP_ANNUAL_LIMIT / 12;
    const expectedRecommended = Math.min(maxMonthlyTsp, basePay * 0.6);
    expect(result.tspContribution).toBeCloseTo(expectedRecommended * 6, 2);
  });

  it("calculates TSP tax savings from contribution increase", () => {
    const basePay = 4000;
    const currentTspPercent = 5;
    const months = 6;
    const taxRate = FEDERAL_TAX_RATE + STATE_TAX_AVG;
    const monthlyTsp = (currentTspPercent / 100) * basePay;
    const recommendedTsp = Math.min(TSP_ANNUAL_LIMIT / 12, basePay * 0.6);
    const expectedTaxSavings = (recommendedTsp - monthlyTsp) * taxRate * months;
    const result = calculateDeployment(basePay, months, currentTspPercent, 1500);
    expect(result.tspTaxSavings).toBeCloseTo(expectedTaxSavings, 2);
  });

  it("TSP tax savings decrease when already contributing at high rate", () => {
    const low = calculateDeployment(4000, 6, 5, 1500);
    const high = calculateDeployment(4000, 6, 50, 1500);
    expect(low.tspTaxSavings).toBeGreaterThan(high.tspTaxSavings);
  });
});

describe("Roth Advantage", () => {
  it("is 40% of CZTE savings", () => {
    const result = calculateDeployment(4000, 6, 5, 1500);
    expect(result.rothAdvantage).toBeCloseTo(result.czteTaxSavings * 0.4, 2);
  });
});

describe("Monthly Freed Up", () => {
  it("is non-negative (capped at 0)", () => {
    const result = calculateDeployment(2000, 6, 5, 5000);
    expect(result.monthlyFreedUp).toBeGreaterThanOrEqual(0);
  });

  it("calculates freed-up cash from tax savings minus reduced expenses", () => {
    const basePay = 5000;
    const expenses = 1000;
    const taxRate = FEDERAL_TAX_RATE + STATE_TAX_AVG;
    const result = calculateDeployment(basePay, 6, 5, expenses);
    const expected = basePay * taxRate - expenses * 0.3;
    expect(result.monthlyFreedUp).toBeCloseTo(Math.max(0, expected), 2);
  });
});

describe("Total Deployment Savings", () => {
  it("sums CZTE + SDP + TSP tax savings + monthly freed up", () => {
    const basePay = 4000;
    const months = 6;
    const taxRate = FEDERAL_TAX_RATE + STATE_TAX_AVG;
    const result = calculateDeployment(basePay, months, 5, 1500);
    const monthlyFreedUp = Math.max(0, basePay * taxRate - 1500 * 0.3);
    const expected = result.czteTaxSavings + result.sdpEarnings + result.tspTaxSavings + monthlyFreedUp * months;
    expect(result.totalDeploymentSavings).toBeCloseTo(expected, 0);
  });

  it("increases with longer deployments", () => {
    const short = calculateDeployment(4000, 3, 5, 1500);
    const long = calculateDeployment(4000, 12, 5, 1500);
    expect(long.totalDeploymentSavings).toBeGreaterThan(short.totalDeploymentSavings);
  });

  it("handles edge case of 1 month deployment", () => {
    const taxRate = FEDERAL_TAX_RATE + STATE_TAX_AVG;
    const result = calculateDeployment(4000, 1, 5, 1500);
    expect(result.totalDeploymentSavings).toBeGreaterThan(0);
    expect(result.czteTaxSavings).toBeCloseTo(4000 * taxRate, 2);
  });

  it("handles edge case of 18 month deployment", () => {
    const result = calculateDeployment(4000, 18, 5, 1500);
    expect(result.totalDeploymentSavings).toBeGreaterThan(0);
    expect(result.sdpContribution).toBe(SDP_CAP);
  });
});
