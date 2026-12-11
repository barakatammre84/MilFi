/**
 * Post-9/11 GI Bill transfer timeline for a military kid.
 *
 * Rules used (VA, "Transfer your Post-9/11 GI Bill benefits"):
 * - The parent can transfer after 6 years of service, while still serving,
 *   and must agree to serve 4 more years.
 * - A child can start using the benefit once the parent has 10 years of
 *   service (and the child is 18 or has finished high school).
 * - A child must use the benefit before turning 26.
 *
 * Everything here is a plain date estimate. It is not a VA decision.
 */

export interface GiBillInput {
  /** Parent's service start date, "YYYY-MM-DD". */
  parentServiceStart: string;
  /** Child's birthday, "YYYY-MM-DD". */
  childBirthday: string;
  /** Has the parent already transferred months to this child? */
  transferred: boolean;
  /** Today, "YYYY-MM-DD". */
  today: string;
}

export type GiBillStep = "transfer_not_yet_possible" | "transfer_now" | "wait_for_ten_years" | "can_use" | "expired";

export interface GiBillTimeline {
  /** Parent hits 6 years: earliest transfer date. */
  canTransferFrom: string;
  /** Parent hits 10 years: child can start using it. */
  childCanUseFrom: string;
  /** Child turns 18: usual earliest start (unless high school done). */
  childTurns18: string;
  /** Child turns 26: last day to use it. */
  useBefore: string;
  /** The later of 10-year mark and 18th birthday. */
  earliestStart: string;
  step: GiBillStep;
  /** One plain sentence for the screen. */
  message: string;
}

function addYears(iso: string, years: number): string {
  const [y, m, d] = iso.split("-").map(Number);
  // Feb 29 + n years on a non-leap year -> Feb 28.
  const last = new Date(Date.UTC(y + years, m, 0)).getUTCDate();
  const day = Math.min(d, last);
  return `${String(y + years).padStart(4, "0")}-${String(m).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
}

function laterOf(a: string, b: string): string {
  return a > b ? a : b;
}

function isIsoDate(s: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(s)) return false;
  const [y, m, d] = s.split("-").map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d));
  return dt.getUTCFullYear() === y && dt.getUTCMonth() === m - 1 && dt.getUTCDate() === d;
}

export function formatLongDate(iso: string): string {
  const [y, m, d] = iso.split("-").map(Number);
  const months = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
  return `${months[m - 1]} ${d}, ${y}`;
}

export function giBillTimeline(input: GiBillInput): GiBillTimeline | null {
  const { parentServiceStart, childBirthday, transferred, today } = input;
  if (![parentServiceStart, childBirthday, today].every(isIsoDate)) return null;
  if (parentServiceStart > today || childBirthday > today) return null;

  const canTransferFrom = addYears(parentServiceStart, 6);
  const childCanUseFrom = addYears(parentServiceStart, 10);
  const childTurns18 = addYears(childBirthday, 18);
  const useBefore = addYears(childBirthday, 26);
  const earliestStart = laterOf(childCanUseFrom, childTurns18);

  let step: GiBillStep;
  let message: string;
  if (today >= useBefore || earliestStart >= useBefore) {
    step = "expired";
    message = "The benefit has to be used before age 26, so this window has closed or will close before it opens.";
  } else if (!transferred && today < canTransferFrom) {
    step = "transfer_not_yet_possible";
    message = `Your parent can ask to transfer starting ${formatLongDate(canTransferFrom)}, while still serving, and agreeing to 4 more years.`;
  } else if (!transferred) {
    step = "transfer_now";
    message = "Your parent can ask to transfer now, while still serving. It cannot be done after they leave the military.";
  } else if (today < earliestStart) {
    step = "wait_for_ten_years";
    message = `Transferred. You can start using it ${formatLongDate(earliestStart)}, and must use it before ${formatLongDate(useBefore)}.`;
  } else {
    step = "can_use";
    message = `You can use it now. Use it before ${formatLongDate(useBefore)}.`;
  }

  return { canTransferFrom, childCanUseFrom, childTurns18, useBefore, earliestStart, step, message };
}
