import { describe, it, expect } from "vitest";
import {
  calculateDti,
  getResidualIncomeRequired,
  round2,
  VA_GROSS_UP_FACTOR,
} from "../lib/dtiCalculator";

describe("DTI Ratio Calculations", () => {
  it("calculates conventional DTI correctly", () => {
    const result = calculateDti({
      income: { basePay: 4000, bah: 1500, bas: 400, vaDisability: 0, otherIncome: 0 },
      debts: [{ monthlyPayment: 500 }, { monthlyPayment: 300 }],
      proposedMortgage: 1200,
      vaDisability3YearConfirmed: false,
      region: "south",
      familySize: 2,
    });
    const expectedDti = round2((2000 / 5900) * 100);
    expect(result.conventionalDti).toBe(expectedDti);
  });

  it("calculates VA adjusted DTI with grossed-up BAH/BAS", () => {
    const result = calculateDti({
      income: { basePay: 4000, bah: 1500, bas: 400, vaDisability: 0, otherIncome: 0 },
      debts: [{ monthlyPayment: 500 }],
      proposedMortgage: 1200,
      vaDisability3YearConfirmed: false,
      region: "south",
      familySize: 2,
    });
    const vaIncome = 4000 + round2(1500 * VA_GROSS_UP_FACTOR) + round2(400 * VA_GROSS_UP_FACTOR);
    const expectedVaDti = round2((1700 / vaIncome) * 100);
    expect(result.vaAdjustedDti).toBe(expectedVaDti);
  });

  it("includes VA disability in income when 3-year confirmed", () => {
    const withVa = calculateDti({
      income: { basePay: 4000, bah: 1500, bas: 400, vaDisability: 500, otherIncome: 0 },
      debts: [{ monthlyPayment: 500 }],
      proposedMortgage: 1200,
      vaDisability3YearConfirmed: true,
      region: "south",
      familySize: 2,
    });
    const withoutVa = calculateDti({
      income: { basePay: 4000, bah: 1500, bas: 400, vaDisability: 500, otherIncome: 0 },
      debts: [{ monthlyPayment: 500 }],
      proposedMortgage: 1200,
      vaDisability3YearConfirmed: false,
      region: "south",
      familySize: 2,
    });
    expect(withVa.conventionalDti).toBeLessThan(withoutVa.conventionalDti);
  });

  it("returns 0 DTI when income is 0", () => {
    const result = calculateDti({
      income: { basePay: 0, bah: 0, bas: 0, vaDisability: 0, otherIncome: 0 },
      debts: [{ monthlyPayment: 500 }],
      proposedMortgage: 1200,
      vaDisability3YearConfirmed: false,
      region: "south",
      familySize: 1,
    });
    expect(result.conventionalDti).toBe(0);
    expect(result.vaAdjustedDti).toBe(0);
  });

  it("handles no debts scenario", () => {
    const result = calculateDti({
      income: { basePay: 5000, bah: 1500, bas: 400, vaDisability: 0, otherIncome: 0 },
      debts: [],
      proposedMortgage: 0,
      vaDisability3YearConfirmed: false,
      region: "south",
      familySize: 1,
    });
    expect(result.conventionalDti).toBe(0);
    expect(result.vaAdjustedDti).toBe(0);
  });

  it("respects custom basGrossUpFactor", () => {
    const defaultFactor = calculateDti({
      income: { basePay: 4000, bah: 1500, bas: 400, vaDisability: 0, otherIncome: 0 },
      debts: [{ monthlyPayment: 500 }],
      proposedMortgage: 1200,
      vaDisability3YearConfirmed: false,
      region: "south",
      familySize: 2,
    });
    const customFactor = calculateDti({
      income: { basePay: 4000, bah: 1500, bas: 400, vaDisability: 0, otherIncome: 0 },
      debts: [{ monthlyPayment: 500 }],
      proposedMortgage: 1200,
      basGrossUpFactor: 1.5,
      vaDisability3YearConfirmed: false,
      region: "south",
      familySize: 2,
    });
    expect(customFactor.incomeBreakdown.basGrossedUp).toBe(round2(400 * 1.5));
    expect(defaultFactor.incomeBreakdown.basGrossedUp).toBe(round2(400 * 1.25));
    expect(customFactor.vaAdjustedDti).toBeLessThan(defaultFactor.vaAdjustedDti);
  });

  it("returns correct income breakdown", () => {
    const result = calculateDti({
      income: { basePay: 4000, bah: 1500, bas: 400, vaDisability: 300, otherIncome: 200 },
      debts: [],
      proposedMortgage: 0,
      vaDisability3YearConfirmed: true,
      region: "south",
      familySize: 2,
    });
    expect(result.incomeBreakdown.basePay).toBe(4000);
    expect(result.incomeBreakdown.bah).toBe(1500);
    expect(result.incomeBreakdown.bahGrossedUp).toBe(round2(1500 * 1.25));
    expect(result.incomeBreakdown.bas).toBe(400);
    expect(result.incomeBreakdown.basGrossedUp).toBe(round2(400 * 1.25));
    expect(result.incomeBreakdown.vaDisability).toBe(300);
    expect(result.incomeBreakdown.vaDisabilityGrossedUp).toBe(round2(300 * 1.25));
    expect(result.incomeBreakdown.otherIncome).toBe(200);
  });
});

describe("VA Residual Income Calculations", () => {
  it("returns correct threshold for south region, family of 2", () => {
    expect(getResidualIncomeRequired("south", 2)).toBe(641);
  });

  it("returns correct threshold for northeast region, family of 1", () => {
    expect(getResidualIncomeRequired("northeast", 1)).toBe(390);
  });

  it("returns correct threshold for west region, family of 5", () => {
    expect(getResidualIncomeRequired("west", 5)).toBe(1004);
  });

  it("adds $75 per person beyond 5 family members", () => {
    const base5 = getResidualIncomeRequired("south", 5);
    expect(getResidualIncomeRequired("south", 6)).toBe(base5 + 75);
    expect(getResidualIncomeRequired("south", 7)).toBe(base5 + 150);
    expect(getResidualIncomeRequired("south", 10)).toBe(base5 + 375);
  });

  it("returns 0 for unknown region", () => {
    expect(getResidualIncomeRequired("antarctica", 2)).toBe(0);
  });

  it("calculates maintenance utility at $0.14/sqft", () => {
    const result = calculateDti({
      income: { basePay: 5000, bah: 1500, bas: 400, vaDisability: 0, otherIncome: 0 },
      debts: [],
      proposedMortgage: 1500,
      vaDisability3YearConfirmed: false,
      squareFootage: 2000,
      region: "south",
      familySize: 3,
    });
    expect(result.maintenanceUtility).toBe(280);
  });

  it("calculates residual income correctly with all deductions", () => {
    const result = calculateDti({
      income: { basePay: 5000, bah: 1500, bas: 400, vaDisability: 0, otherIncome: 200 },
      debts: [{ monthlyPayment: 500 }],
      proposedMortgage: 1500,
      vaDisability3YearConfirmed: false,
      squareFootage: 1500,
      region: "south",
      familySize: 3,
      federalTax: 800,
      stateTax: 200,
      ficaTax: 300,
      childcareCosts: 500,
      jobRelatedExpenses: 100,
    });
    const grossIncome = 5000 + 1500 + 400 + 200;
    const totalDebts = 500 + 1500;
    const maintenance = 1500 * 0.14;
    const taxes = 800 + 200 + 300;
    const expected = round2(grossIncome - totalDebts - maintenance - taxes - 500 - 100);
    expect(result.residualIncome).toBe(expected);
  });

  it("residual income pass/fail reflects threshold comparison", () => {
    const passing = calculateDti({
      income: { basePay: 8000, bah: 1500, bas: 400, vaDisability: 0, otherIncome: 0 },
      debts: [],
      proposedMortgage: 1500,
      vaDisability3YearConfirmed: false,
      region: "south",
      familySize: 2,
    });
    expect(passing.residualIncomePass).toBe(true);

    const failing = calculateDti({
      income: { basePay: 2000, bah: 0, bas: 0, vaDisability: 0, otherIncome: 0 },
      debts: [{ monthlyPayment: 1500 }],
      proposedMortgage: 500,
      vaDisability3YearConfirmed: false,
      squareFootage: 2000,
      region: "west",
      familySize: 5,
      federalTax: 300,
      stateTax: 100,
    });
    expect(failing.residualIncomePass).toBe(false);
  });
});
