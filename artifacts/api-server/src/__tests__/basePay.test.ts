import { describe, it, expect } from "vitest";
import {
  BASE_PAY_TABLE,
  PAY_GRADES,
  getBasePay,
  getBasRate,
  getPayCategory,
  calculateCivilianEquivalent,
  BAS_RATES,
} from "../lib/militaryData";

describe("Base Pay Table Coverage", () => {
  it("has entries for all enlisted grades E-1 through E-9", () => {
    for (let i = 1; i <= 9; i++) {
      expect(BASE_PAY_TABLE[`E-${i}`]).toBeDefined();
    }
  });

  it("has entries for all officer grades O-1 through O-10", () => {
    for (let i = 1; i <= 10; i++) {
      expect(BASE_PAY_TABLE[`O-${i}`]).toBeDefined();
    }
  });

  it("has entries for all warrant officer grades W-1 through W-5", () => {
    for (let i = 1; i <= 5; i++) {
      expect(BASE_PAY_TABLE[`W-${i}`]).toBeDefined();
    }
  });

  it("PAY_GRADES list includes all 24 grades", () => {
    expect(PAY_GRADES.length).toBe(24);
    const grades = PAY_GRADES.map((g) => g.grade);
    expect(grades).toContain("E-1");
    expect(grades).toContain("E-9");
    expect(grades).toContain("O-1");
    expect(grades).toContain("O-10");
    expect(grades).toContain("W-1");
    expect(grades).toContain("W-5");
  });
});

describe("getBasePay", () => {
  it("returns correct E-1 pay at 0 years", () => {
    expect(getBasePay("E-1", 0)).toBe(1917.60);
  });

  it("returns correct E-1 pay at max years (capped at same rate)", () => {
    expect(getBasePay("E-1", 6)).toBe(1917.60);
    expect(getBasePay("E-1", 20)).toBe(1917.60);
  });

  it("returns correct E-5 pay at 0 years", () => {
    expect(getBasePay("E-5", 0)).toBe(2730.30);
  });

  it("returns correct E-5 pay at 6 years", () => {
    expect(getBasePay("E-5", 6)).toBe(3390.90);
  });

  it("returns correct E-5 pay at 10 years", () => {
    expect(getBasePay("E-5", 10)).toBe(3746.70);
  });

  it("returns correct E-7 pay at 0 years", () => {
    expect(getBasePay("E-7", 0)).toBe(3445.80);
  });

  it("returns correct E-7 pay at 26 years (max)", () => {
    expect(getBasePay("E-7", 26)).toBe(5762.40);
  });

  it("returns correct E-9 pay at 0 years", () => {
    expect(getBasePay("E-9", 0)).toBe(6044.40);
  });

  it("returns correct E-9 pay at 26 years", () => {
    expect(getBasePay("E-9", 26)).toBe(8025.60);
  });

  it("returns correct O-1 pay at 0 years", () => {
    expect(getBasePay("O-1", 0)).toBe(3637.20);
  });

  it("returns correct O-3 pay at 4 years", () => {
    expect(getBasePay("O-3", 4)).toBe(6472.80);
  });

  it("returns correct O-5 pay at 18 years", () => {
    expect(getBasePay("O-5", 18)).toBe(10596.00);
  });

  it("returns correct O-6 pay at 26 years", () => {
    expect(getBasePay("O-6", 26)).toBe(13176.30);
  });

  it("returns correct O-10 pay at 0 years", () => {
    expect(getBasePay("O-10", 0)).toBe(13753.50);
  });

  it("returns correct W-1 pay at 0 years", () => {
    expect(getBasePay("W-1", 0)).toBe(3399.00);
  });

  it("returns correct W-3 pay at 10 years", () => {
    expect(getBasePay("W-3", 10)).toBe(5619.60);
  });

  it("returns correct W-5 pay at 26 years", () => {
    expect(getBasePay("W-5", 26)).toBe(8786.70);
  });

  it("uses the highest applicable YOS bracket for intermediate values", () => {
    expect(getBasePay("E-5", 5)).toBe(3200.10);
    expect(getBasePay("E-5", 7)).toBe(3390.90);
    expect(getBasePay("E-5", 9)).toBe(3602.70);
  });

  it("returns 0 for invalid pay grade", () => {
    expect(getBasePay("X-1", 0)).toBe(0);
    expect(getBasePay("", 0)).toBe(0);
  });

  it("handles years of service beyond table maximum", () => {
    const maxPay = getBasePay("E-7", 26);
    expect(getBasePay("E-7", 30)).toBe(maxPay);
    expect(getBasePay("E-7", 40)).toBe(maxPay);
  });
});

describe("getBasRate", () => {
  it("returns enlisted BAS for E grades", () => {
    expect(getBasRate("E-1")).toBe(452.56);
    expect(getBasRate("E-5")).toBe(452.56);
    expect(getBasRate("E-9")).toBe(452.56);
  });

  it("returns officer BAS for O grades", () => {
    expect(getBasRate("O-1")).toBe(311.68);
    expect(getBasRate("O-10")).toBe(311.68);
  });

  it("returns warrant BAS for W grades", () => {
    expect(getBasRate("W-1")).toBe(311.68);
    expect(getBasRate("W-5")).toBe(311.68);
  });

  it("returns 0 for invalid grade", () => {
    expect(getBasRate("X-1")).toBe(0);
  });
});

describe("getPayCategory", () => {
  it("returns enlisted for E grades", () => {
    expect(getPayCategory("E-1")).toBe("enlisted");
    expect(getPayCategory("E-9")).toBe("enlisted");
  });

  it("returns officer for O grades", () => {
    expect(getPayCategory("O-1")).toBe("officer");
    expect(getPayCategory("O-10")).toBe("officer");
  });

  it("returns warrant for W grades", () => {
    expect(getPayCategory("W-1")).toBe("warrant");
    expect(getPayCategory("W-5")).toBe("warrant");
  });
});

describe("calculateCivilianEquivalent", () => {
  it("correctly grosses up tax-free allowances", () => {
    const basePay = 3000;
    const bah = 1500;
    const bas = 400;
    const taxFreeAllowances = bah + bas;
    const effectiveTaxRate = 0.22;
    const taxFreeEquivalent = taxFreeAllowances / (1 - effectiveTaxRate);
    const expected = (basePay + taxFreeEquivalent) * 12;
    expect(calculateCivilianEquivalent(basePay, bah, bas)).toBeCloseTo(expected, 2);
  });

  it("returns annualized value", () => {
    const result = calculateCivilianEquivalent(3000, 0, 0);
    expect(result).toBe(3000 * 12);
  });

  it("handles zero allowances", () => {
    const result = calculateCivilianEquivalent(5000, 0, 0);
    expect(result).toBe(60000);
  });
});

describe("BAS_RATES data integrity", () => {
  it("enlisted BAS is greater than officer BAS", () => {
    expect(BAS_RATES["enlisted"]).toBeGreaterThan(BAS_RATES["officer"]!);
  });

  it("all BAS rates are positive", () => {
    Object.values(BAS_RATES).forEach((rate) => {
      expect(rate).toBeGreaterThan(0);
    });
  });
});
