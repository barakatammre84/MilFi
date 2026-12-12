/**
 * Bills one vote or one signature away from law, as published by Our Civics
 * (https://ourcivics.us/data/engine/could-become-law.json). Facts only:
 * official bill status, recorded votes, and CBO's own cost figures.
 */

export interface PriceEffect {
  what: string;
  change: "increase" | "decrease";
  amount: number;
  period: string;
}

export interface BillPrice {
  headline: string;
  what: string;
  period: string;
  per_person?: string;
  effects: PriceEffect[];
  source?: { label: string; src: string; where?: string };
}

export interface CouldBecomeLawBill {
  id: string;
  label: string;
  title: string;
  status: string;
  status_label: string;
  next: string;
  latest_action?: { date: string; text: string };
  price: BillPrice | null;
  family: string | null;
  congress_gov: string;
  receipt_url?: string;
  checked_on?: string;
}

export interface CouldBecomeLaw {
  congress_ends?: string;
  bills: CouldBecomeLawBill[];
}

/**
 * Your share of a bill's yearly cost, in proportion to the federal taxes you
 * pay (same formula as Our Civics' could-become-law.js).
 */
export function yourShareOfBill(price: BillPrice | null, yearlyTaxes: number, receiptsBillions: number) {
  if (!price || !yearlyTaxes || !receiptsBillions) return null;
  const e = price.effects.find((x) => x.what === "deficits") ?? price.effects[0];
  if (!e) return null;
  const [a, b] = String(e.period).split("-").map(Number);
  const years = b - a + 1 || 10;
  const perYear = ((e.change === "increase" ? 1 : -1) * e.amount) / years;
  return { perYear: perYear * (yearlyTaxes / (receiptsBillions * 1e9)), saves: perYear < 0 };
}

/** Bills with a known cost first, then the newest action. */
export function sortBillsForMoney(bills: CouldBecomeLawBill[]): CouldBecomeLawBill[] {
  return [...bills].sort((x, y) => {
    if (!!x.price !== !!y.price) return x.price ? -1 : 1;
    if (!!x.family !== !!y.family) return x.family ? -1 : 1;
    return String(y.latest_action?.date ?? "").localeCompare(String(x.latest_action?.date ?? ""));
  });
}
