import { describe, expect, it } from "vitest";
import { sortBillsForMoney, yourShareOfBill, type BillPrice, type CouldBecomeLawBill } from "../couldBecomeLaw.js";

const price: BillPrice = {
  headline: "+$50 million",
  what: "in spending",
  period: "2027-2031",
  effects: [{ what: "spending subject to appropriation", change: "increase", amount: 50_000_000, period: "2027-2031" }],
};

describe("yourShareOfBill", () => {
  it("spreads the cost over the years and scales by your taxes", () => {
    // $10M a year; you pay $10,084 of $5,403B -> about 1.87 cents a year
    const s = yourShareOfBill(price, 10084, 5403)!;
    expect(s.saves).toBe(false);
    expect(s.perYear).toBeCloseTo(10_000_000 * (10084 / 5403e9), 6);
  });
  it("prefers the deficit effect and shows savings", () => {
    const p: BillPrice = { ...price, effects: [price.effects[0], { what: "deficits", change: "decrease", amount: 1e9, period: "2027-2036" }] };
    const s = yourShareOfBill(p, 5403, 5403)!;
    expect(s.saves).toBe(true);
    expect(s.perYear).toBeCloseTo(-0.1, 6);
  });
  it("is null without a price or taxes", () => {
    expect(yourShareOfBill(null, 100, 5403)).toBeNull();
    expect(yourShareOfBill(price, 0, 5403)).toBeNull();
  });
});

describe("sortBillsForMoney", () => {
  const b = (id: string, priced: boolean, date: string): CouldBecomeLawBill => ({
    id, label: id, title: id, status: "", status_label: "", next: "", price: priced ? price : null, family: null, congress_gov: "",
    latest_action: { date, text: "" },
  });
  it("puts bills with a cost first, then newest", () => {
    expect(sortBillsForMoney([b("a", false, "2026-12-11"), b("b", true, "2026-12-01"), b("c", true, "2026-12-09")]).map((x) => x.id)).toEqual(["c", "b", "a"]);
  });
});
