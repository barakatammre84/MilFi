import { describe, expect, it } from "vitest";
import {
  billsDueBefore,
  computeSafeToSpend,
  nextPayday,
} from "../safeToSpend.js";
import { SAMPLE_MONEY } from "../sampleMoney.js";

describe("nextPayday", () => {
  it("semimonthly 1st/15th: Fri Dec 11 2026 -> Tue Dec 15", () => {
    expect(nextPayday({ kind: "semimonthly", days: [1, 15] }, "2026-12-11")).toBe("2026-12-15");
  });

  it("on payday itself, returns the following payday", () => {
    expect(nextPayday({ kind: "semimonthly", days: [1, 15] }, "2026-12-15")).toBe("2027-01-01");
  });

  it("weekend payday moves to the Friday before (Nov 15 2026 is a Sunday)", () => {
    expect(nextPayday({ kind: "semimonthly", days: [1, 15] }, "2026-11-02")).toBe("2026-11-13");
  });

  it("can turn off the weekend rule", () => {
    expect(nextPayday({ kind: "semimonthly", days: [1, 15] }, "2026-11-02", false)).toBe("2026-11-15");
  });

  it("an early-moved payday that is already past is skipped", () => {
    // Nov 15 2026 (Sun) pays Fri Nov 13; on Sat Nov 14 the next is Dec 1.
    expect(nextPayday({ kind: "semimonthly", days: [1, 15] }, "2026-11-14")).toBe("2026-12-01");
  });

  it("crosses the year end", () => {
    expect(nextPayday({ kind: "semimonthly", days: [1, 15] }, "2026-12-20")).toBe("2027-01-01");
  });

  it("biweekly counts from the anchor", () => {
    const s = { kind: "biweekly", anchor: "2026-12-04" } as const;
    expect(nextPayday(s, "2026-12-11")).toBe("2026-12-18");
    expect(nextPayday(s, "2026-12-18")).toBe("2027-01-01");
    expect(nextPayday(s, "2026-11-01")).toBe("2026-11-06");
  });

  it("weekly counts from the anchor", () => {
    expect(nextPayday({ kind: "weekly", anchor: "2026-12-04" }, "2026-12-11")).toBe("2026-12-18");
  });

  it("monthly day 31 clips to short months", () => {
    expect(nextPayday({ kind: "monthly", day: 31 }, "2027-02-10", false)).toBe("2027-02-28");
  });
});

describe("billsDueBefore", () => {
  it("includes bills due today, excludes bills due on payday", () => {
    const bills = [
      { name: "Today", amount: 10, dueDay: 11 },
      { name: "Payday", amount: 20, dueDay: 15 },
      { name: "Between", amount: 30, dueDay: 13 },
    ];
    expect(billsDueBefore(bills, "2026-12-11", "2026-12-15").map((b) => b.name)).toEqual([
      "Today",
      "Between",
    ]);
  });

  it("finds bills in the next month when the period crosses months", () => {
    const due = billsDueBefore([{ name: "Rent", amount: 1000, dueDay: 1 }], "2026-12-20", "2027-01-08");
    expect(due).toEqual([{ name: "Rent", amount: 1000, dueDate: "2027-01-01" }]);
  });

  it("skips zero or negative amounts", () => {
    expect(billsDueBefore([{ name: "Free", amount: 0, dueDay: 12 }], "2026-12-11", "2026-12-15")).toEqual([]);
  });
});

describe("computeSafeToSpend", () => {
  it("sample household on Fri Dec 11 2026", () => {
    const r = computeSafeToSpend({ today: "2026-12-11", ...SAMPLE_MONEY });
    expect(r.nextPayday).toBe("2026-12-15");
    expect(r.daysUntilPayday).toBe(4);
    expect(r.billsDue.map((b) => b.name)).toEqual(["Phone", "Car insurance", "Streaming"]);
    expect(r.billsTotal).toBe(243);
    // 1180 - 243 - 50 goal - 100 cushion
    expect(r.safeToSpend).toBe(787);
    expect(r.perDay).toBe(196.75);
    expect(r.status).toBe("comfortable");
  });

  it("reports a shortfall as a negative number", () => {
    const r = computeSafeToSpend({
      today: "2026-12-11",
      balance: 100,
      schedule: { kind: "semimonthly", days: [1, 15] },
      bills: [{ name: "Phone", amount: 150, dueDay: 12 }],
    });
    expect(r.safeToSpend).toBe(-50);
    expect(r.perDay).toBe(0);
    expect(r.status).toBe("short");
  });

  it("flags tight when under $20 a day", () => {
    const r = computeSafeToSpend({
      today: "2026-12-11",
      balance: 60,
      schedule: { kind: "semimonthly", days: [1, 15] },
      bills: [],
    });
    expect(r.perDay).toBe(15);
    expect(r.status).toBe("tight");
  });

  it("rejects malformed dates", () => {
    expect(() =>
      computeSafeToSpend({ today: "12/11/2026", balance: 1, schedule: { kind: "monthly", day: 1 }, bills: [] }),
    ).toThrow(/Invalid date/);
  });
});
