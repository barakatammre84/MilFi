/**
 * "Safe to spend until payday"
 *
 * The one number the daily money app is built around:
 *   cash on hand
 *   - bills due before the next paycheck lands
 *   - money set aside for goals this pay period
 *   - a small cushion
 *
 * Pure functions only (no storage, no network) so web, mobile and the API
 * server can all share the exact same math.
 *
 * Dates are plain "YYYY-MM-DD" strings in the user's own calendar so that
 * time zones never shift a bill or payday by a day.
 */

export type IsoDate = string;

export type PaySchedule =
  /** Paid on fixed days of the month, e.g. military and many salaried jobs: [1, 15]. */
  | { kind: "semimonthly"; days: [number, number] }
  /** Paid every two weeks, counting from any known payday. */
  | { kind: "biweekly"; anchor: IsoDate }
  /** Paid every week, counting from any known payday. */
  | { kind: "weekly"; anchor: IsoDate }
  /** Paid once a month on a fixed day (e.g. Social Security, pensions). */
  | { kind: "monthly"; day: number };

export interface RecurringBill {
  name: string;
  amount: number;
  /** Day of the month the bill is charged (1-31; clipped to the month's last day). */
  dueDay: number;
}

export interface SafeToSpendInput {
  today: IsoDate;
  /** Spendable cash right now (checking balance, not credit). */
  balance: number;
  schedule: PaySchedule;
  bills: RecurringBill[];
  /** Amount to move to goals before the next payday. */
  goalSetAside?: number;
  /** Extra buffer kept untouched, so a surprise charge doesn't overdraw. */
  cushion?: number;
  /**
   * When a fixed payday falls on a weekend, most employers (and DFAS for the
   * military) pay on the Friday before. Default true.
   */
  weekendPaysEarly?: boolean;
}

export interface BillDue {
  name: string;
  amount: number;
  dueDate: IsoDate;
}

export type SafeToSpendStatus = "comfortable" | "tight" | "short";

export interface SafeToSpendResult {
  /** Can be negative: that is how much the person is short before payday. */
  safeToSpend: number;
  nextPayday: IsoDate;
  /** Whole days from today until payday (payday itself not counted). */
  daysUntilPayday: number;
  /** safeToSpend spread evenly over the days left (0 if short). */
  perDay: number;
  billsDue: BillDue[];
  billsTotal: number;
  goalSetAside: number;
  cushion: number;
  status: SafeToSpendStatus;
}

// ---------- date helpers (UTC math on calendar dates, never local time) ----------

function parse(d: IsoDate): Date {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(d);
  if (!m) throw new Error(`Invalid date "${d}", expected YYYY-MM-DD`);
  return new Date(Date.UTC(Number(m[1]), Number(m[2]) - 1, Number(m[3])));
}

function fmt(d: Date): IsoDate {
  return d.toISOString().slice(0, 10);
}

function addDays(d: IsoDate, n: number): IsoDate {
  const x = parse(d);
  x.setUTCDate(x.getUTCDate() + n);
  return fmt(x);
}

export function daysBetween(from: IsoDate, to: IsoDate): number {
  return Math.round((parse(to).getTime() - parse(from).getTime()) / 86_400_000);
}

function daysInMonth(year: number, monthIndex: number): number {
  return new Date(Date.UTC(year, monthIndex + 1, 0)).getUTCDate();
}

/** Day `day` of the given month, clipped to the month's length (31 -> 30 in April). */
function dayOfMonth(year: number, monthIndex: number, day: number): IsoDate {
  const clipped = Math.min(Math.max(1, Math.floor(day)), daysInMonth(year, monthIndex));
  return fmt(new Date(Date.UTC(year, monthIndex, clipped)));
}

function moveWeekendToFriday(d: IsoDate): IsoDate {
  const dow = parse(d).getUTCDay(); // 0 Sun .. 6 Sat
  if (dow === 6) return addDays(d, -1);
  if (dow === 0) return addDays(d, -2);
  return d;
}

// ---------- payday ----------

/**
 * The next day money lands, strictly after `today`'s start. If today is
 * payday, the paycheck is assumed to have landed already, so the next one is
 * returned.
 */
export function nextPayday(schedule: PaySchedule, today: IsoDate, weekendPaysEarly = true): IsoDate {
  if (schedule.kind === "weekly" || schedule.kind === "biweekly") {
    const step = schedule.kind === "weekly" ? 7 : 14;
    const diff = daysBetween(schedule.anchor, today);
    // smallest k with anchor + k*step > today
    const k = Math.floor(diff / step) + 1;
    return addDays(schedule.anchor, k * step);
  }

  const t = parse(today);
  const days = schedule.kind === "monthly" ? [schedule.day] : [...schedule.days].sort((a, b) => a - b);
  // Look at this month and the next two; adjusted paydays can move earlier,
  // so collect candidates and pick the first one after today.
  const candidates: IsoDate[] = [];
  for (let offset = 0; offset < 3; offset++) {
    const y = t.getUTCFullYear();
    const m = t.getUTCMonth() + offset;
    const year = y + Math.floor(m / 12);
    const month = ((m % 12) + 12) % 12;
    for (const day of days) {
      let d = dayOfMonth(year, month, day);
      if (weekendPaysEarly) d = moveWeekendToFriday(d);
      candidates.push(d);
    }
  }
  candidates.sort();
  const next = candidates.find((d) => d > today);
  if (!next) throw new Error("Could not find next payday");
  return next;
}

// ---------- bills ----------

/** Every bill charge from today (inclusive) up to payday (exclusive). */
export function billsDueBefore(bills: RecurringBill[], today: IsoDate, payday: IsoDate): BillDue[] {
  const out: BillDue[] = [];
  const t = parse(today);
  const span = daysBetween(today, payday);
  const monthsToScan = Math.ceil(span / 28) + 1;
  for (const bill of bills) {
    if (!(bill.amount > 0)) continue;
    for (let offset = 0; offset <= monthsToScan; offset++) {
      const m = t.getUTCMonth() + offset;
      const year = t.getUTCFullYear() + Math.floor(m / 12);
      const month = ((m % 12) + 12) % 12;
      const due = dayOfMonth(year, month, bill.dueDay);
      if (due >= today && due < payday) out.push({ name: bill.name, amount: bill.amount, dueDate: due });
    }
  }
  return out.sort((a, b) => (a.dueDate === b.dueDate ? b.amount - a.amount : a.dueDate < b.dueDate ? -1 : 1));
}

// ---------- the number ----------

const round2 = (n: number) => Math.round(n * 100) / 100;

export function computeSafeToSpend(input: SafeToSpendInput): SafeToSpendResult {
  const { today, balance, schedule } = input;
  const goalSetAside = Math.max(0, input.goalSetAside ?? 0);
  const cushion = Math.max(0, input.cushion ?? 0);

  const payday = nextPayday(schedule, today, input.weekendPaysEarly ?? true);
  const billsDue = billsDueBefore(input.bills, today, payday);
  const billsTotal = round2(billsDue.reduce((s, b) => s + b.amount, 0));
  const safeToSpend = round2(balance - billsTotal - goalSetAside - cushion);
  const daysUntilPayday = Math.max(1, daysBetween(today, payday));
  const perDay = safeToSpend > 0 ? Math.floor((safeToSpend / daysUntilPayday) * 100) / 100 : 0;

  let status: SafeToSpendStatus = "comfortable";
  if (safeToSpend < 0) status = "short";
  else if (perDay < 20) status = "tight";

  return {
    safeToSpend,
    nextPayday: payday,
    daysUntilPayday,
    perDay,
    billsDue,
    billsTotal,
    goalSetAside,
    cushion,
    status,
  };
}
