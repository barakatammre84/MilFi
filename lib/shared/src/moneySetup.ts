/**
 * The person's own numbers for "safe to spend until payday", as typed into the
 * setup screen. Parsing lives here (not in the screen) so it is tested once
 * and shared by web and mobile.
 */
import type { IsoDate, PaySchedule, RecurringBill } from "./safeToSpend.js";

export interface MoneySetup {
  balance: number;
  schedule: PaySchedule;
  bills: RecurringBill[];
  goalSetAside: number;
  cushion: number;
}

export type PayKind = "semimonthly" | "biweekly" | "weekly" | "monthly";

export interface MoneySetupForm {
  balance: string;
  payKind: PayKind;
  /** For biweekly/weekly: any recent payday, YYYY-MM-DD. */
  lastPayday?: IsoDate;
  /** For monthly: day of month as typed. */
  monthlyDay?: string;
  bills: { name: string; amount: string; dueDay: string }[];
  goalSetAside: string;
  cushion: string;
}

export type MoneySetupErrors = Partial<Record<"balance" | "pay" | "bills" | "goalSetAside" | "cushion", string>>;

export type ParseResult = { ok: true; setup: MoneySetup } | { ok: false; errors: MoneySetupErrors };

/** "$1,234.50" -> 1234.5; blank -> fallback; anything else -> NaN. */
export function parseMoney(text: string, fallback = NaN): number {
  const cleaned = text.replace(/[$,\s]/g, "");
  if (cleaned === "") return fallback;
  if (!/^-?\d*(\.\d{0,2})?$/.test(cleaned) || cleaned === "." || cleaned === "-") return NaN;
  return Number(cleaned);
}

function parseDay(text: string): number {
  const t = text.trim();
  if (!/^\d{1,2}$/.test(t)) return NaN;
  const n = Number(t);
  return n >= 1 && n <= 31 ? n : NaN;
}

export function parseMoneySetupForm(form: MoneySetupForm): ParseResult {
  const errors: MoneySetupErrors = {};

  const balance = parseMoney(form.balance);
  if (Number.isNaN(balance)) errors.balance = "Enter how much is in your checking account, like 1250.";

  let schedule: PaySchedule | null = null;
  switch (form.payKind) {
    case "semimonthly":
      schedule = { kind: "semimonthly", days: [1, 15] };
      break;
    case "biweekly":
    case "weekly":
      if (form.lastPayday && /^\d{4}-\d{2}-\d{2}$/.test(form.lastPayday)) {
        schedule = { kind: form.payKind, anchor: form.lastPayday };
      } else {
        errors.pay = "Pick the date of your last payday.";
      }
      break;
    case "monthly": {
      const day = parseDay(form.monthlyDay ?? "");
      if (Number.isNaN(day)) errors.pay = "Enter the day of the month you get paid (1 to 31).";
      else schedule = { kind: "monthly", day };
      break;
    }
  }

  const bills: RecurringBill[] = [];
  for (const row of form.bills) {
    const blank = !row.name.trim() && !row.amount.trim() && !row.dueDay.trim();
    if (blank) continue;
    const amount = parseMoney(row.amount);
    const dueDay = parseDay(row.dueDay);
    if (!row.name.trim() || Number.isNaN(amount) || amount <= 0 || Number.isNaN(dueDay)) {
      errors.bills = "Each bill needs a name, an amount and a due day (1 to 31).";
      continue;
    }
    bills.push({ name: row.name.trim(), amount, dueDay });
  }

  const goalSetAside = parseMoney(form.goalSetAside, 0);
  if (Number.isNaN(goalSetAside) || goalSetAside < 0) errors.goalSetAside = "Enter an amount, or leave it blank.";

  const cushion = parseMoney(form.cushion, 0);
  if (Number.isNaN(cushion) || cushion < 0) errors.cushion = "Enter an amount, or leave it blank.";

  if (Object.keys(errors).length > 0 || !schedule) return { ok: false, errors };
  return { ok: true, setup: { balance, schedule, bills, goalSetAside, cushion } };
}

/** Turn a saved setup back into form text, for editing. */
export function setupToForm(setup: MoneySetup): MoneySetupForm {
  const s = setup.schedule;
  return {
    balance: String(setup.balance),
    payKind: s.kind,
    lastPayday: s.kind === "biweekly" || s.kind === "weekly" ? s.anchor : undefined,
    monthlyDay: s.kind === "monthly" ? String(s.day) : undefined,
    bills: setup.bills.map((b) => ({ name: b.name, amount: String(b.amount), dueDay: String(b.dueDay) })),
    goalSetAside: setup.goalSetAside ? String(setup.goalSetAside) : "",
    cushion: setup.cushion ? String(setup.cushion) : "",
  };
}
