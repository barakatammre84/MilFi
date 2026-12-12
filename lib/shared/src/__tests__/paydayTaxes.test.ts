import { describe, expect, it } from "vitest";
import { BUDGET_FY2026, TAXES_2026 } from "../budgetFy2026.js";
import { paycheckTaxes, splitDollars, taxReceipt } from "../paydayTaxes.js";

// Expected numbers come from running Our Civics' own payday math (public/payday-math.js)
// on the same inputs, so the money app and ourcivics.us always agree.
describe("paycheckTaxes matches Our Civics", () => {
  it("$2,400 every two weeks, single", () => {
    expect(paycheckTaxes(TAXES_2026, { every: "biweekly", gross: 2400, status: "single", kids: 0 })).toEqual({
      periods: 26, gross: 2400, income_tax: 204.15, social_security: 148.8, medicare: 34.8, total: 387.75, after: 2012.25,
    });
  });

  it("$3,100 twice a month, married, 2 kids", () => {
    expect(paycheckTaxes(TAXES_2026, { every: "semimonthly", gross: 3100, status: "married", kids: 2 })).toMatchObject({
      periods: 24, income_tax: 7, social_security: 192.2, medicare: 44.95, total: 244.15, after: 2855.85,
    });
  });

  it("low pay has payroll tax but no income tax", () => {
    const x = paycheckTaxes(TAXES_2026, { every: "monthly", gross: 1200 });
    expect(x.income_tax).toBe(0);
    expect(x.social_security).toBeGreaterThan(0);
  });
});

describe("taxReceipt matches Our Civics", () => {
  const r = taxReceipt(BUDGET_FY2026, { income_tax: 204.15, social_security: 148.8, medicare: 34.8 });

  it("totals and borrowing", () => {
    expect(r.total).toBe(388);
    expect(r.per_dollar).toBe(1.37);
    expect(r.borrowed_alongside).toBe(143);
    expect(r.borrowed_share).toBe(26.9);
  });

  it("top lines and payroll track", () => {
    expect(r.income.slice(0, 3).map((l) => [l.id, l.amount])).toEqual([["interest", 39], ["health", 38], ["defense", 36]]);
    expect(r.payroll.map((l) => l.amount)).toEqual([149, 35]);
  });

  it("income lines add up exactly and skip Social Security", () => {
    expect(r.income.reduce((s, l) => s + l.amount, 0)).toBe(204);
    expect(r.income.find((l) => l.id === "social_security")).toBeUndefined();
  });
});

describe("splitDollars", () => {
  it("never loses a dollar", () => {
    const out = splitDollars(10, [{ weight: 1 }, { weight: 1 }, { weight: 1 }]);
    expect(out.reduce((s, x) => s + x.amount, 0)).toBe(10);
  });
  it("gives zeros for nothing to split", () => {
    expect(splitDollars(0, [{ weight: 1 }]).map((x) => x.amount)).toEqual([0]);
  });
});
