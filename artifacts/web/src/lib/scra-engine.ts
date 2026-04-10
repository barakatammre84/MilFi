export const SCRA_CAP = 6.0;

export interface LoanType {
  value: string;
  label: string;
  math: "amortizing" | "simple" | "revolving";
}

export const LOAN_TYPES: LoanType[] = [
  { value: "mortgage", label: "Mortgage", math: "amortizing" },
  { value: "auto", label: "Auto Loan", math: "amortizing" },
  { value: "student_fed", label: "Student Loan (Federal)", math: "amortizing" },
  { value: "student_priv", label: "Student Loan (Private)", math: "amortizing" },
  { value: "personal", label: "Personal Loan", math: "simple" },
  { value: "credit_card", label: "Credit Card", math: "revolving" },
  { value: "heloc", label: "HELOC", math: "revolving" },
  { value: "other", label: "Other", math: "simple" },
];

export interface LenderContact {
  dept: string;
  phone: string;
  notes: string;
}

const LENDER_CONTACTS: Record<string, LenderContact> = {
  "chase": { dept: "Chase Military Services", phone: "1-877-469-0110", notes: "Ask for SCRA Rate Reduction team" },
  "bank of america": { dept: "Military Support Line", phone: "1-800-421-2110", notes: "Have orders ready in PDF" },
  "wells fargo": { dept: "Wells Fargo Military", phone: "1-800-869-3557", notes: "Request 'Military Benefits' department" },
  "navy federal": { dept: "Navy Federal SCRA", phone: "1-888-842-6328", notes: "Already military-focused; process is fast" },
  "usaa": { dept: "USAA Benefits", phone: "1-800-531-8722", notes: "Typically auto-applied; call to confirm" },
  "sallie mae": { dept: "Sallie Mae Military", phone: "1-855-765-4237", notes: "Request 'Military Deferment & Benefits'" },
  "navient": { dept: "Navient Military Benefits", phone: "1-800-722-1300", notes: "Ask specifically for SCRA rate cap" },
  "citibank": { dept: "Citi Military Desk", phone: "1-877-804-1082", notes: "Escalate if front-line rep is unaware" },
  "capital one": { dept: "Capital One Military", phone: "1-800-955-7070", notes: "Say 'SCRA' immediately to route correctly" },
  "discover": { dept: "Discover Military Benefits", phone: "1-800-347-2683", notes: "Written request preferred; keep copy" },
};

export function getLenderContact(lenderName: string): LenderContact | null {
  const key = lenderName.toLowerCase().trim();
  for (const [name, info] of Object.entries(LENDER_CONTACTS)) {
    if (key.includes(name)) return info;
  }
  return null;
}

export interface Loan {
  id: string;
  type: string;
  lender: string;
  lenderAddress: string;
  accountNumber: string;
  balance: string;
  balanceRaw: string;
  rate: string;
  remainingMonths: string;
  originDate: string;
}

export interface SavingsResult {
  eligible: true;
  annualSavings: number;
  monthlySavings: number;
  retroactiveSavings: number;
  retroMonths: number;
  excessRate: number;
  currentRate: number;
  balance: number;
  mathNote: string;
  isEstimate: boolean;
  mathType: string;
  lenderContact: LenderContact | null;
}

export interface IneligibleResult {
  eligible: false;
  reason: string;
}

export type CalcResult = SavingsResult | IneligibleResult | null;

export function calcSavings(loan: Loan, activationDate: string): CalcResult {
  const currentRate = parseFloat(loan.rate);
  const balance = parseFloat(String(loan.balance).replace(/[^0-9.]/g, ""));
  const originDate = loan.originDate ? new Date(loan.originDate) : null;
  const activation = activationDate ? new Date(activationDate) : null;

  if (!currentRate || !balance) return null;
  if (currentRate <= SCRA_CAP) return { eligible: false, reason: "Rate already at or below 6% cap" };

  if (originDate && activation) {
    if (originDate > activation) {
      return { eligible: false, reason: "Loan originated after activation — not SCRA eligible" };
    }
  }

  const excessRate = currentRate - SCRA_CAP;
  const loanType = LOAN_TYPES.find(t => t.value === loan.type);
  const mathType = loanType?.math || "simple";

  let annualSavings = 0;
  let mathNote = "";
  let isEstimate = false;

  if (mathType === "amortizing") {
    const parsedMonths = loan.remainingMonths ? parseInt(loan.remainingMonths) : 0;
    const remainingMonths = parsedMonths > 0 ? parsedMonths : 60;
    const monthlyRateCurrent = currentRate / 100 / 12;
    const monthlyRateCap = SCRA_CAP / 100 / 12;

    const paymentCurrent = balance * (monthlyRateCurrent * Math.pow(1 + monthlyRateCurrent, remainingMonths)) /
      (Math.pow(1 + monthlyRateCurrent, remainingMonths) - 1);
    const paymentCap = balance * (monthlyRateCap * Math.pow(1 + monthlyRateCap, remainingMonths)) /
      (Math.pow(1 + monthlyRateCap, remainingMonths) - 1);

    if (!isFinite(paymentCurrent) || !isFinite(paymentCap)) {
      return { eligible: false, reason: "Unable to calculate — check balance and rate values" };
    }

    const monthlySavings = paymentCurrent - paymentCap;
    annualSavings = monthlySavings * 12;
    mathNote = `Based on ${remainingMonths}-month remaining term. Payment drops from $${Math.round(paymentCurrent)} → $${Math.round(paymentCap)}/mo.`;
    isEstimate = !loan.remainingMonths || parsedMonths <= 0;
  } else if (mathType === "revolving") {
    annualSavings = balance * (excessRate / 100);
    mathNote = "Based on current balance as avg daily balance. Actual savings vary with spending.";
    isEstimate = true;
  } else {
    annualSavings = balance * (excessRate / 100);
    mathNote = "Simple interest calculation on outstanding balance.";
  }

  let retroactiveSavings = 0;
  let retroMonths = 0;
  if (activation) {
    const today = new Date();
    const msPerMonth = 1000 * 60 * 60 * 24 * 30.44;
    retroMonths = Math.max(0, Math.floor((today.getTime() - activation.getTime()) / msPerMonth));
    retroactiveSavings = (annualSavings / 12) * retroMonths;
  }

  return {
    eligible: true,
    annualSavings,
    monthlySavings: annualSavings / 12,
    retroactiveSavings,
    retroMonths,
    excessRate,
    currentRate,
    balance,
    mathNote,
    isEstimate,
    mathType,
    lenderContact: getLenderContact(loan.lender || ""),
  };
}

export function createEmptyLoan(): Loan {
  return {
    id: Math.random().toString(36).slice(2),
    type: "",
    lender: "",
    lenderAddress: "",
    accountNumber: "",
    balance: "",
    balanceRaw: "",
    rate: "",
    remainingMonths: "",
    originDate: "",
  };
}

export function generateClaimLetter(
  loan: Loan,
  soldierName: string,
  branch: string,
  activationDate: string,
): string {
  const s = calcSavings(loan, activationDate);
  if (!s || !s.eligible) return "";
  const today = new Date().toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric" });
  const actDate = activationDate
    ? new Date(activationDate).toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric" })
    : "[ACTIVATION DATE]";
  const loanLabel = LOAN_TYPES.find(t => t.value === loan.type)?.label || "Loan";
  const addr = loan.lenderAddress || "[LENDER ADDRESS — add in loan entry]";
  const acct = loan.accountNumber || "[ACCOUNT NUMBER]";
  const retroLine = s.retroactiveSavings > 0
    ? `\nIn addition, I request a credit or refund of $${Math.round(s.retroactiveSavings).toLocaleString()} representing interest charged above 6% from my activation date of ${actDate} through today, as required by 50 U.S.C. § 3937(b).\n`
    : "";
  return `${today}

${loan.lender || "[LENDER NAME]"}
${addr}

RE: SCRA Interest Rate Reduction Request
Account Number: ${acct}

To Whom It May Concern,

I am writing pursuant to the Servicemembers Civil Relief Act (SCRA), 50 U.S.C. § 3937, to formally request a reduction of the interest rate on my account to no more than 6% per annum, effective the date of my activation to active duty military service.

SERVICEMEMBER INFORMATION
Full Name: ${soldierName || "[FULL NAME]"}
Branch: ${branch || "[BRANCH OF SERVICE]"}
Active Duty Start Date: ${actDate}

ACCOUNT INFORMATION
Loan Type: ${loanLabel}
Account Number: ${acct}
Outstanding Balance: $${Number(loan.balance || 0).toLocaleString()}
Current Interest Rate: ${loan.rate}%
SCRA Required Rate: 6.00%
Excess Rate: ${s.excessRate.toFixed(2)}%
Estimated Monthly Savings: $${Math.round(s.monthlySavings).toLocaleString()}
${retroLine}
My copy of active duty orders is enclosed. Under 50 U.S.C. § 3937(b)(2), you are required to reduce the rate to 6% and forgive (not defer) interest in excess of that cap.

I request written confirmation of this rate adjustment within 30 days of receipt of this letter and my orders. If I do not receive confirmation, I am prepared to file a complaint with the Consumer Financial Protection Bureau (CFPB) and contact my installation's Legal Assistance Office.

Respectfully submitted,

${soldierName || "[FULL NAME]"}
${branch || "[RANK, BRANCH]"}
[Phone Number]
[Email Address]
[Unit / Mailing Address]

Enclosures:
1. Copy of Active Duty Orders
2. SCRA Certificate from DMDC (https://scra.dmdc.osd.mil)`;
}

export function generateCallScript(
  loan: Loan,
  soldierName: string,
  branch: string,
  activationDate: string,
): string {
  const s = calcSavings(loan, activationDate);
  const contact = s?.eligible ? s.lenderContact : null;
  const actDate = activationDate
    ? new Date(activationDate).toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric" })
    : "[ACTIVATION DATE]";
  const sep = "\u2500".repeat(45);

  return `CALL SCRIPT \u2014 ${loan.lender?.toUpperCase() || "LENDER"}
${sep}
${contact ? `CALL: ${contact.phone}\nDEPT: ${contact.dept}\nNOTE: ${contact.notes}` : "Call the number on the back of your statement and ask for the military benefits department."}

${sep}
OPENING (say this verbatim):

"Hi, my name is ${soldierName || "[YOUR NAME]"} and I'm an active duty ${branch || "servicemember"}.
I'm calling to request an SCRA interest rate reduction under
federal law 50 U.S.C. Section 3937. I need this applied to
my account ending in ${loan.accountNumber ? loan.accountNumber.slice(-4) : "XXXX"}.

Can you connect me to your SCRA or military benefits department?"

${sep}
IF THEY SAY THEY DON'T OFFER THIS:

"I understand, but this is a federal legal requirement under
the Servicemembers Civil Relief Act, not a voluntary program.
My legal rights under 50 U.S.C. § 3937 require you to reduce
my rate to 6%. I'd like to escalate to a supervisor please."

${sep}
KEY INFORMATION TO PROVIDE:
\u2022 Account number: ${loan.accountNumber || "[ACCOUNT NUMBER]"}
\u2022 Current rate: ${loan.rate}%
\u2022 Activation date: ${actDate}
\u2022 Will fax/email orders if required

${sep}
CONFIRM BEFORE HANGING UP:
\u25A1 Case/reference number: ________________
\u25A1 Agent name: ________________
\u25A1 Effective date of rate change: ________________
\u25A1 Back-interest credit amount: $${Math.round((s?.eligible ? s.retroactiveSavings : 0) || 0).toLocaleString()}
\u25A1 Confirm written notice will be mailed
${sep}`;
}

export function generateNcoReport(
  loans: Loan[],
  soldierName: string,
  branch: string,
  activationDate: string,
): string {
  const today = new Date().toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric" });
  const actDate = activationDate
    ? new Date(activationDate).toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric" })
    : "[ACTIVATION DATE]";
  const eligible = loans.filter(l => calcSavings(l, activationDate)?.eligible === true);
  const totalAnnual = eligible.reduce((sum, l) => {
    const s = calcSavings(l, activationDate);
    return sum + (s?.eligible ? s.annualSavings : 0);
  }, 0);
  const totalRetro = eligible.reduce((sum, l) => {
    const s = calcSavings(l, activationDate);
    return sum + (s?.eligible ? s.retroactiveSavings : 0);
  }, 0);
  const sep = "\u2500".repeat(50);
  const doubleSep = "\u2550".repeat(50);

  return `SCRA FINANCIAL REVIEW \u2014 FINANCE NCO REPORT
${doubleSep}
Generated: ${today}
Soldier: ${soldierName || "[NAME]"}
Branch: ${branch || "[BRANCH]"}
Activation Date: ${actDate}
${doubleSep}

SUMMARY
Eligible Loans:       ${eligible.length}
Annual Forward Savings: $${Math.round(totalAnnual).toLocaleString()}
Monthly Savings:      $${Math.round(totalAnnual / 12).toLocaleString()}
Back-Interest Owed:   $${Math.round(totalRetro).toLocaleString()}
Total Yr-1 Impact:    $${Math.round(totalAnnual + totalRetro).toLocaleString()}

${sep}
ELIGIBLE LOANS DETAIL
${sep}
${eligible.map((l, i) => {
    const s = calcSavings(l, activationDate);
    if (!s?.eligible) return "";
    const lLabel = LOAN_TYPES.find(t => t.value === l.type)?.label || l.type;
    return `${i + 1}. ${l.lender}
   Type: ${lLabel}
   Balance: $${Number(l.balance || 0).toLocaleString()}
   Rate: ${l.rate}% \u2192 6.00% (SCRA cap)
   Savings: $${Math.round(s.monthlySavings).toLocaleString()}/mo \u00B7 $${Math.round(s.annualSavings).toLocaleString()}/yr
   Back-interest: $${Math.round(s.retroactiveSavings).toLocaleString()} (${s.retroMonths} months)
   Math method: ${s.mathType}${s.isEstimate ? " (estimate)" : ""}
   ${s.mathNote}`;
  }).join("\n\n")}

${sep}
ACTION ITEMS FOR SOLDIER
${sep}
\u25A1 Pull SCRA certificate: https://scra.dmdc.osd.mil
\u25A1 Submit claim letter + orders to each lender (certified mail or email with read receipt)
\u25A1 Follow up in 30 days if no written confirmation
\u25A1 Request back-interest credit explicitly in each letter
\u25A1 File CFPB complaint if lender refuses: https://www.consumerfinance.gov/complaint/

NCO NOTES:
\u25A1 Verify activation date on orders matches date entered
\u25A1 Confirm all loans originated before activation date
\u25A1 Document all lender responses in soldier's file
\u25A1 Schedule 60-day follow-up counseling to confirm reductions applied

${doubleSep}
Legal basis: 50 U.S.C. § 3937, Servicemembers Civil Relief Act
CFPB Military Complaints: 855-411-2372
Legal Assistance Locator: https://legalassistance.law.af.mil
${doubleSep}

Finance NCO Signature: _________________ Date: _________
Soldier Signature: _________________ Date: _________`;
}
