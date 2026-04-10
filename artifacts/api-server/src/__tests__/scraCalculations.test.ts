import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import {
  calcSavings,
  createEmptyLoan,
  SCRA_CAP,
  getLenderContact,
  type Loan,
} from "@web/lib/scra-engine";

function makeLoan(overrides: Partial<Loan> = {}): Loan {
  return {
    ...createEmptyLoan(),
    type: "personal",
    balance: "10000",
    balanceRaw: "10000",
    rate: "12",
    originDate: "2020-01-01",
    ...overrides,
  };
}

describe("SCRA Interest Rate Cap - 6% Cap", () => {
  it("cap is 6%", () => {
    expect(SCRA_CAP).toBe(6.0);
  });

  it("identifies loan as eligible when rate > 6%", () => {
    const result = calcSavings(makeLoan({ rate: "12" }), "2021-06-01");
    expect(result).not.toBeNull();
    expect(result!.eligible).toBe(true);
  });

  it("rejects loan when rate <= 6%", () => {
    const result = calcSavings(makeLoan({ rate: "5.5" }), "2021-06-01");
    expect(result).not.toBeNull();
    expect(result!.eligible).toBe(false);
  });

  it("rejects loan at exactly 6%", () => {
    const result = calcSavings(makeLoan({ rate: "6" }), "2021-06-01");
    expect(result!.eligible).toBe(false);
  });

  it("calculates correct excess rate", () => {
    const result = calcSavings(makeLoan({ rate: "18" }), "2021-06-01");
    expect(result!.eligible).toBe(true);
    if (result!.eligible) {
      expect(result.excessRate).toBe(12);
    }
  });

  it("rejects loan originated after activation date", () => {
    const result = calcSavings(
      makeLoan({ rate: "12", originDate: "2022-01-01" }),
      "2021-06-01"
    );
    expect(result!.eligible).toBe(false);
    if (!result!.eligible) {
      expect(result.reason).toContain("originated after activation");
    }
  });

  it("returns null for missing rate", () => {
    const result = calcSavings(makeLoan({ rate: "" }), "2021-06-01");
    expect(result).toBeNull();
  });

  it("returns null for missing balance", () => {
    const result = calcSavings(makeLoan({ balance: "" }), "2021-06-01");
    expect(result).toBeNull();
  });
});

describe("SCRA Simple Interest Calculations", () => {
  it("calculates annual savings for simple interest loan", () => {
    const result = calcSavings(
      makeLoan({ type: "personal", rate: "12", balance: "10000" }),
      "2021-06-01"
    );
    expect(result!.eligible).toBe(true);
    if (result!.eligible) {
      expect(result.annualSavings).toBeCloseTo(10000 * (6 / 100), 2);
      expect(result.monthlySavings).toBeCloseTo(10000 * (6 / 100) / 12, 2);
      expect(result.mathType).toBe("simple");
    }
  });

  it("calculates savings for 18% rate personal loan", () => {
    const result = calcSavings(
      makeLoan({ type: "personal", rate: "18", balance: "5000" }),
      "2021-06-01"
    );
    if (result!.eligible) {
      expect(result.annualSavings).toBeCloseTo(5000 * (12 / 100), 2);
    }
  });
});

describe("SCRA Amortizing Loan Calculations", () => {
  it("calculates savings for mortgage (amortizing)", () => {
    const result = calcSavings(
      makeLoan({ type: "mortgage", rate: "7.5", balance: "250000", remainingMonths: "360" }),
      "2021-06-01"
    );
    expect(result!.eligible).toBe(true);
    if (result!.eligible) {
      const monthlyRateCurrent = 7.5 / 100 / 12;
      const monthlyRateCap = 6 / 100 / 12;
      const paymentCurrent = 250000 * (monthlyRateCurrent * Math.pow(1 + monthlyRateCurrent, 360)) / (Math.pow(1 + monthlyRateCurrent, 360) - 1);
      const paymentCap = 250000 * (monthlyRateCap * Math.pow(1 + monthlyRateCap, 360)) / (Math.pow(1 + monthlyRateCap, 360) - 1);
      const expectedMonthly = paymentCurrent - paymentCap;
      expect(result.monthlySavings).toBeCloseTo(expectedMonthly, 2);
      expect(result.annualSavings).toBeCloseTo(expectedMonthly * 12, 2);
      expect(result.mathType).toBe("amortizing");
    }
  });

  it("calculates savings for auto loan", () => {
    const result = calcSavings(
      makeLoan({ type: "auto", rate: "9", balance: "25000", remainingMonths: "60" }),
      "2021-06-01"
    );
    expect(result!.eligible).toBe(true);
    if (result!.eligible) {
      expect(result.annualSavings).toBeGreaterThan(0);
      expect(result.mathType).toBe("amortizing");
      expect(result.isEstimate).toBe(false);
    }
  });

  it("defaults to 60 months when remaining months not provided", () => {
    const result = calcSavings(
      makeLoan({ type: "auto", rate: "9", balance: "25000", remainingMonths: "" }),
      "2021-06-01"
    );
    if (result!.eligible) {
      expect(result.isEstimate).toBe(true);
    }
  });
});

describe("SCRA Revolving Credit Calculations", () => {
  it("calculates savings for credit card (revolving)", () => {
    const result = calcSavings(
      makeLoan({ type: "credit_card", rate: "24.99", balance: "8000" }),
      "2021-06-01"
    );
    expect(result!.eligible).toBe(true);
    if (result!.eligible) {
      const excessRate = 24.99 - 6;
      expect(result.annualSavings).toBeCloseTo(8000 * (excessRate / 100), 2);
      expect(result.mathType).toBe("revolving");
      expect(result.isEstimate).toBe(true);
    }
  });
});

describe("SCRA Retroactive Back-Interest", () => {
  beforeEach(() => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date("2024-06-01"));
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it("calculates retroactive savings based on months since activation", () => {
    const result = calcSavings(
      makeLoan({ type: "personal", rate: "12", balance: "10000" }),
      "2023-06-01"
    );
    expect(result!.eligible).toBe(true);
    if (result!.eligible) {
      expect(result.retroMonths).toBeGreaterThanOrEqual(11);
      expect(result.retroMonths).toBeLessThanOrEqual(12);
      expect(result.retroactiveSavings).toBeCloseTo(
        (result.annualSavings / 12) * result.retroMonths,
        2
      );
    }
  });

  it("retroactive savings are 0 when activation is in the future", () => {
    const result = calcSavings(
      makeLoan({ type: "personal", rate: "12", balance: "10000", originDate: "2020-01-01" }),
      "2025-01-01"
    );
    expect(result!.eligible).toBe(true);
    if (result!.eligible) {
      expect(result.retroMonths).toBe(0);
      expect(result.retroactiveSavings).toBe(0);
    }
  });

  it("retroactive savings increase with longer time since activation", () => {
    const recent = calcSavings(
      makeLoan({ type: "personal", rate: "12", balance: "10000" }),
      "2024-01-01"
    );
    const older = calcSavings(
      makeLoan({ type: "personal", rate: "12", balance: "10000" }),
      "2022-06-01"
    );
    if (recent!.eligible && older!.eligible) {
      expect(older.retroactiveSavings).toBeGreaterThan(recent.retroactiveSavings);
    }
  });
});

describe("Lender Contact Lookup", () => {
  it("finds Chase contact info", () => {
    const contact = getLenderContact("Chase Bank");
    expect(contact).not.toBeNull();
    expect(contact!.dept).toContain("Chase");
  });

  it("finds USAA contact info", () => {
    const contact = getLenderContact("USAA");
    expect(contact).not.toBeNull();
  });

  it("returns null for unknown lender", () => {
    const contact = getLenderContact("Unknown Bank XYZ");
    expect(contact).toBeNull();
  });

  it("is case insensitive", () => {
    const contact = getLenderContact("CHASE");
    expect(contact).not.toBeNull();
  });
});
