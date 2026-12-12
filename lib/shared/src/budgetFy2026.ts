import type { Budget, TaxTables } from "./paydayTaxes.js";

/**
 * Copied from Our Civics public/data/budget-fy2026.json (checked 2026-12-10).
 * Spending by budget function: U.S. Treasury Monthly Treasury Statement, FY2026.
 * Taxes: IRS 2026 tax year adjustments; SSA 2026 fact sheet. Update yearly.
 */
export const BUDGET_FY2026: Budget = {
  fiscal_year: 2026,
  totals: { outlays: 7396, receipts: 5403, deficit: 1992 },
  spending: [
    { id: "social_security", name: "Social Security", amount: 1667.1, set_by: "standing_law", payroll_funded: "all" },
    { id: "medicare", name: "Medicare", amount: 1072.6, set_by: "standing_law", payroll_funded: 403.2 },
    { id: "interest", name: "Interest on the debt", amount: 1051.8, set_by: "must_pay" },
    { id: "health", name: "Health, including Medicaid", amount: 1025.6, set_by: "mixed" },
    { id: "defense", name: "National defense", amount: 965.2, set_by: "yearly_bills" },
    { id: "income_security", name: "Income security", amount: 694.2, set_by: "mixed" },
    { id: "veterans", name: "Veterans' benefits and services", amount: 416.2, set_by: "mixed" },
    { id: "transportation", name: "Transportation", amount: 142.9, set_by: "mixed" },
    { id: "justice", name: "Law enforcement and courts", amount: 109.9, set_by: "yearly_bills" },
    { id: "education", name: "Education, jobs and social services", amount: 107.6, set_by: "mixed" },
    { id: "community", name: "Community development and disaster relief", amount: 62.4, set_by: "mixed" },
    { id: "environment", name: "Natural resources and environment", amount: 57.1, set_by: "yearly_bills" },
    { id: "agriculture", name: "Agriculture", amount: 52.6, set_by: "mixed" },
    { id: "international", name: "International affairs", amount: 48.0, set_by: "yearly_bills" },
    { id: "science", name: "Science and space", amount: 39.9, set_by: "yearly_bills" },
    { id: "government", name: "Running the government", amount: 32.3, set_by: "yearly_bills" },
    { id: "energy", name: "Energy", amount: 21.0, set_by: "mixed" },
  ],
};

export const TAXES_2026: TaxTables = {
  standard_deduction: { single: 16100, married: 32200, head: 24150 },
  brackets: {
    single: [[12400, 0.1], [50400, 0.12], [105700, 0.22], [201775, 0.24], [256225, 0.32], [640600, 0.35], [null, 0.37]],
    married: [[24800, 0.1], [100800, 0.12], [211400, 0.22], [403550, 0.24], [512450, 0.32], [768700, 0.35], [null, 0.37]],
    head: [[17700, 0.1], [67450, 0.12], [105700, 0.22], [201750, 0.24], [256200, 0.32], [640600, 0.35], [null, 0.37]],
  },
  child_credit: { per_child: 2200, phaseout_start: { single: 200000, head: 200000, married: 400000 }, phaseout_per_1000: 50 },
  social_security: { rate: 0.062, wage_cap: 184500 },
  medicare: { rate: 0.0145, additional_rate: 0.009, additional_over: { single: 200000, head: 200000, married: 250000 } },
};

export const SET_BY_WORDS = {
  standing_law: "Set by standing law. Paid every year unless Congress changes the law.",
  must_pay: "Must be paid. Set by past borrowing and interest rates.",
  yearly_bills: "Set by Congress's yearly funding bills.",
  mixed: "Partly standing law, partly yearly funding bills.",
} as const;

export const BUDGET_SOURCES = [
  { label: "U.S. Treasury, Monthly Treasury Statement, FY2026", url: "https://fiscaldata.treasury.gov/datasets/monthly-treasury-statement/" },
  { label: "IRS, 2026 tax year adjustments", url: "https://www.irs.gov/newsroom/irs-releases-tax-inflation-adjustments-for-tax-year-2026-including-amendments-from-the-one-big-beautiful-bill" },
];
