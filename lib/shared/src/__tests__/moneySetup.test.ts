import { describe, expect, it } from "vitest";
import { parseMoney, parseMoneySetupForm, setupToForm, type MoneySetupForm } from "../moneySetup.js";

const base: MoneySetupForm = {
  balance: "$1,250.50",
  payKind: "semimonthly",
  bills: [
    { name: "Phone", amount: "85", dueDay: "12" },
    { name: "", amount: "", dueDay: "" },
  ],
  goalSetAside: "",
  cushion: "100",
};

describe("parseMoney", () => {
  it("accepts dollar signs, commas and cents", () => {
    expect(parseMoney("$1,250.50")).toBe(1250.5);
    expect(parseMoney(" 40 ")).toBe(40);
  });
  it("uses the fallback for blank and NaN for junk", () => {
    expect(parseMoney("", 0)).toBe(0);
    expect(parseMoney("abc")).toBeNaN();
    expect(parseMoney("1.234")).toBeNaN();
  });
});

describe("parseMoneySetupForm", () => {
  it("parses a valid form and skips blank bill rows", () => {
    const r = parseMoneySetupForm(base);
    expect(r).toEqual({
      ok: true,
      setup: {
        balance: 1250.5,
        schedule: { kind: "semimonthly", days: [1, 15] },
        bills: [{ name: "Phone", amount: 85, dueDay: 12 }],
        goalSetAside: 0,
        cushion: 100,
      },
    });
  });

  it("needs a last payday for every-two-weeks pay", () => {
    const r = parseMoneySetupForm({ ...base, payKind: "biweekly" });
    expect(r.ok).toBe(false);
    if (!r.ok) expect(r.errors.pay).toMatch(/last payday/);
    const ok = parseMoneySetupForm({ ...base, payKind: "biweekly", lastPayday: "2026-12-04" });
    expect(ok.ok && ok.setup.schedule).toEqual({ kind: "biweekly", anchor: "2026-12-04" });
  });

  it("checks the monthly payday", () => {
    expect(parseMoneySetupForm({ ...base, payKind: "monthly", monthlyDay: "32" }).ok).toBe(false);
    const r = parseMoneySetupForm({ ...base, payKind: "monthly", monthlyDay: "3" });
    expect(r.ok && r.setup.schedule).toEqual({ kind: "monthly", day: 3 });
  });

  it("reports half-filled bills and a bad balance", () => {
    const r = parseMoneySetupForm({ ...base, balance: "lots", bills: [{ name: "Rent", amount: "", dueDay: "1" }] });
    expect(r.ok).toBe(false);
    if (!r.ok) {
      expect(r.errors.balance).toBeDefined();
      expect(r.errors.bills).toBeDefined();
    }
  });

  it("round-trips through setupToForm", () => {
    const r = parseMoneySetupForm({ ...base, payKind: "weekly", lastPayday: "2026-12-04", goalSetAside: "25" });
    if (!r.ok) throw new Error("expected ok");
    const again = parseMoneySetupForm(setupToForm(r.setup));
    expect(again).toEqual(r);
  });
});
