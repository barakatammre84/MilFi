/**
 * Payday tax receipt: where the federal taxes from one paycheck go.
 * Ported from Our Civics (public/your-dollar-math.js, public/payday-math.js),
 * same formulas and the same checked figures. Runs on the phone only.
 */

export type FilingStatus = "single" | "married" | "head";
export type PayEvery = "weekly" | "biweekly" | "semimonthly" | "monthly";

export const PERIODS: Record<PayEvery, number> = { weekly: 52, biweekly: 26, semimonthly: 24, monthly: 12 };

export interface TaxTables {
  standard_deduction: Record<FilingStatus, number>;
  brackets: Record<FilingStatus, Array<[number | null, number]>>;
  child_credit: { per_child: number; phaseout_start: Record<FilingStatus, number>; phaseout_per_1000: number };
  social_security: { rate: number; wage_cap: number };
  medicare: { rate: number; additional_rate: number; additional_over: Record<FilingStatus, number> };
}

export type SetBy = "standing_law" | "must_pay" | "yearly_bills" | "mixed";

export interface BudgetLine {
  id: string;
  name: string;
  /** Billions of dollars. */
  amount: number;
  set_by: SetBy;
  /** "all" = paid entirely by a payroll tax; a number = that many billions are. */
  payroll_funded?: "all" | number;
}

export interface Budget {
  fiscal_year: number;
  totals: { outlays: number; receipts: number; deficit: number };
  spending: BudgetLine[];
}

const sumBrackets = (taxable: number, brackets: Array<[number | null, number]>) => {
  let tax = 0;
  let low = 0;
  for (const [top, rate] of brackets) {
    const hi = top ?? Infinity;
    if (taxable > low) tax += (Math.min(taxable, hi) - low) * rate;
    low = hi;
  }
  return tax;
};

/** Rough yearly federal taxes for wage earners who take the standard deduction. */
export function estimateTaxes(
  T: TaxTables,
  { status = "single", wages1 = 0, wages2 = 0, kids = 0 }: { status?: FilingStatus; wages1?: number; wages2?: number; kids?: number },
) {
  const w1 = Math.max(0, Number(wages1) || 0);
  const w2 = status === "married" ? Math.max(0, Number(wages2) || 0) : 0;
  const wages = w1 + w2;
  const taxable = Math.max(0, wages - T.standard_deduction[status]);
  const before = sumBrackets(taxable, T.brackets[status]);
  const over = Math.max(0, wages - T.child_credit.phaseout_start[status]);
  const credit = Math.max(0, kids * T.child_credit.per_child - Math.ceil(over / 1000) * T.child_credit.phaseout_per_1000);
  const income_tax = Math.max(0, before - credit);
  const ss = T.social_security.rate * (Math.min(w1, T.social_security.wage_cap) + Math.min(w2, T.social_security.wage_cap));
  const medicare = T.medicare.rate * wages + T.medicare.additional_rate * Math.max(0, wages - T.medicare.additional_over[status]);
  return { income_tax: Math.round(income_tax), social_security: Math.round(ss), medicare: Math.round(medicare), taxable: Math.round(taxable) };
}

const cents = (x: number) => Math.round(x * 100) / 100;

/** Federal taxes on one paycheck: yearly income tax spread evenly; payroll taxes per paycheck. */
export function paycheckTaxes(
  T: TaxTables,
  { every = "biweekly", gross = 0, status = "single", kids = 0 }: { every?: PayEvery; gross?: number; status?: FilingStatus; kids?: number },
) {
  const n = PERIODS[every] ?? 26;
  const pay = Math.max(0, Number(gross) || 0);
  const year = estimateTaxes(T, { status, wages1: pay * n, kids });
  const income_tax = cents(year.income_tax / n);
  const social_security = cents(T.social_security.rate * Math.min(pay, T.social_security.wage_cap / n));
  const medicare = cents(T.medicare.rate * pay + T.medicare.additional_rate * Math.max(0, pay - T.medicare.additional_over[status] / n));
  const total = cents(income_tax + social_security + medicare);
  return { periods: n, gross: pay, income_tax, social_security, medicare, total, after: cents(pay - total) };
}

/** Splits a whole-dollar total across weights so the lines add up exactly. */
export function splitDollars<T extends { weight: number }>(total: number, items: T[]): Array<T & { amount: number }> {
  const sum = items.reduce((s, x) => s + x.weight, 0);
  if (!sum || total <= 0) return items.map((x) => ({ ...x, amount: 0 }));
  const raw = items.map((x) => ({ x, exact: (total * x.weight) / sum }));
  const out = raw.map((r) => ({ ...r.x, amount: Math.floor(r.exact), _exact: r.exact }));
  let left = Math.round(total) - out.reduce((s, x) => s + x.amount, 0);
  [...out]
    .sort((a, b) => b._exact - b.amount - (a._exact - a.amount))
    .forEach((x) => {
      if (left > 0) {
        x.amount++;
        left--;
      }
    });
  return out.map(({ _exact, ...x }) => x as T & { amount: number });
}

export interface ReceiptLine {
  id: string;
  name: string;
  set_by: SetBy;
  amount: number;
}

/**
 * Two tracks, so nothing is counted twice: payroll taxes go where the law
 * sends them; income tax is split across everything else.
 */
export function taxReceipt(B: Budget, t: { income_tax: number; social_security: number; medicare: number }) {
  const general = B.spending
    .filter((s) => s.payroll_funded !== "all")
    .map((s) => ({ id: s.id, name: s.name, set_by: s.set_by, weight: s.amount - (typeof s.payroll_funded === "number" ? s.payroll_funded : 0) }));
  const income: ReceiptLine[] = splitDollars(Math.round(t.income_tax), general)
    .sort((a, b) => b.weight - a.weight)
    .map(({ weight: _w, ...x }) => x);
  const payroll: ReceiptLine[] = [
    { id: "social_security", name: "Social Security", set_by: "standing_law", amount: Math.round(t.social_security) },
    { id: "medicare_hi", name: "Medicare hospital insurance (Part A)", set_by: "standing_law", amount: Math.round(t.medicare) },
  ];
  const total = Math.round(t.income_tax) + Math.round(t.social_security) + Math.round(t.medicare);
  const ratio = B.totals.outlays / B.totals.receipts;
  return {
    income,
    payroll,
    total,
    per_dollar: Math.round(ratio * 100) / 100,
    borrowed_alongside: Math.round(total * (ratio - 1)),
    borrowed_share: Math.round((B.totals.deficit / B.totals.outlays) * 1000) / 10,
  };
}
