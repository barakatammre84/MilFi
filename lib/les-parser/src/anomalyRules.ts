import type {
  AnnotateContext,
  DetectedAnomaly,
  LesLeaveBlock,
  LesLineItem,
  LesSectionKind,
} from "./types";

export interface AnomalyRule {
  id: string;
  applyTo: "line" | "global";
  severity: DetectedAnomaly["severity"];
  description: string;
  evaluate: (
    item: LesLineItem | null,
    ctx: AnomalyEvalContext,
  ) => Omit<DetectedAnomaly, "ruleId" | "severity"> | null;
  scope?: LesSectionKind | "any";
}

export interface AnomalyEvalContext {
  category: LesSectionKind;
  ctx: AnnotateContext;
  allEntitlements: LesLineItem[];
  allDeductions: LesLineItem[];
  allAllotments: LesLineItem[];
  leave: LesLeaveBlock;
  matchedDictionaryCode?: string;
}

const SEV_ALERT = { level: "alert" as const, label: "Alert" };
const SEV_WARN = { level: "warn" as const, label: "Heads up" };
const SEV_INFO = { level: "info" as const, label: "FYI" };

export const ANOMALY_RULES: AnomalyRule[] = [
  {
    id: "sgli-over-25",
    applyTo: "line",
    scope: "deductions",
    severity: SEV_WARN,
    description: "SGLI premium higher than the standard $25/month for $500K coverage.",
    evaluate: (item, { matchedDictionaryCode }) => {
      if (!item) return null;
      if (matchedDictionaryCode !== "SGLI") return null;
      if (Math.abs(item.amount) > 25) {
        return {
          message: `SGLI premium of $${Math.abs(item.amount).toFixed(2)} is higher than the standard $25 for $500K coverage. You may be enrolled in extra coverage.`,
          suggestion: "Confirm coverage level in myPay → SGLI Online Enrollment.",
        };
      }
      return null;
    },
  },
  {
    id: "tsp-zero-contribution",
    applyTo: "line",
    scope: "deductions",
    severity: SEV_INFO,
    description: "Zero TSP contribution flagged — you are leaving the BRS match on the table.",
    evaluate: (item, { matchedDictionaryCode }) => {
      if (!item) return null;
      if (matchedDictionaryCode !== "TSP") return null;
      if (Math.abs(item.amount) === 0) {
        return {
          message: "Zero TSP contribution detected. Under BRS the government matches up to 5% of base pay — you are leaving free money on the table.",
          suggestion: "Contribute at least 5% to capture the full match.",
        };
      }
      return null;
    },
  },
  {
    id: "predatory-allotment",
    applyTo: "line",
    scope: "allotments",
    severity: SEV_ALERT,
    description: "Allotment payee matches a known predatory-lender list.",
    evaluate: (item, { ctx }) => {
      if (!item) return null;
      const lenders = ctx.predatoryLenders ?? [];
      const upper = item.rawLabel.toUpperCase();
      const match = lenders.find(name => upper.includes(name));
      if (match) {
        return {
          message: `Allotment payee "${item.rawLabel}" matches the known predatory-lender list (${match}).`,
          suggestion: "Verify the APR and consider refinancing through Navy Federal, USAA, or PenFed.",
        };
      }
      return null;
    },
  },
  {
    id: "advance-pay-deduction",
    applyTo: "line",
    scope: "deductions",
    severity: SEV_INFO,
    description: "Advance pay repayment detected — usually from a recent PCS.",
    evaluate: (item, { matchedDictionaryCode }) => {
      if (!item) return null;
      if (matchedDictionaryCode !== "ADV PAY") return null;
      return {
        message: "Advance pay repayment detected. This typically lasts 12 months after a PCS move.",
        suggestion: "Track the remaining balance — the deduction stops automatically when paid off.",
      };
    },
  },
  {
    id: "dfas-debt",
    applyTo: "line",
    scope: "deductions",
    severity: SEV_ALERT,
    description: "DFAS debt deduction detected — review for accuracy.",
    evaluate: (item, { matchedDictionaryCode }) => {
      if (!item) return null;
      if (matchedDictionaryCode !== "DEBT") return null;
      return {
        message: `DFAS debt deduction of $${Math.abs(item.amount).toFixed(2)}. DFAS debts are common after PCS errors and can be disputed.`,
        suggestion: "Take this LES to your local finance office and request a debt explanation in writing.",
      };
    },
  },
  {
    id: "missing-bah",
    applyTo: "global",
    severity: SEV_WARN,
    description: "No BAH detected even though dependents are claimed.",
    evaluate: (_item, { ctx, allEntitlements }) => {
      if (!ctx.hasDependents) return null;
      const hasBah = allEntitlements.some(it => /\bBAH/i.test(it.code));
      if (!hasBah) {
        return {
          message: "Dependents are listed but no BAH appears on this LES. With dependents you should be receiving BAH at the with-dependent rate.",
          suggestion: "Check your DEERS and BAH-Dependency status with finance immediately — this can cost thousands.",
        };
      }
      return null;
    },
  },
  {
    id: "leave-use-or-lose",
    applyTo: "global",
    severity: SEV_WARN,
    description: "Use-or-lose leave above 60 days approaching FY end.",
    evaluate: (_item, { leave }) => {
      const balance = leave.crBal ?? leave.bfBal ?? 0;
      if (balance > 60) {
        return {
          message: `Current leave balance of ${balance.toFixed(1)} days is above the 60-day cap. Anything above 60 must be taken by Sep 30 or it is forfeited.`,
          suggestion: "Schedule leave or use Special Leave Accrual (SLA) if combat-eligible.",
        };
      }
      return null;
    },
  },
  {
    id: "many-allotments",
    applyTo: "global",
    severity: SEV_INFO,
    description: "More than the maximum allowed discretionary allotments detected.",
    evaluate: (_item, { allAllotments }) => {
      if (allAllotments.length > 6) {
        return {
          message: `${allAllotments.length} allotments detected. DoD limits discretionary allotments to 6 per service member.`,
          suggestion: "Consolidate allotments via myPay to stay within the cap.",
        };
      }
      return null;
    },
  },
  {
    id: "fsa-without-deployment",
    applyTo: "line",
    scope: "entitlements",
    severity: SEV_INFO,
    description: "FSA detected — confirm separation lasted >30 days.",
    evaluate: (item, { matchedDictionaryCode }) => {
      if (!item) return null;
      if (matchedDictionaryCode !== "FSA") return null;
      return {
        message: "Family Separation Allowance detected. This requires 30+ days separated from dependents under official orders.",
        suggestion: "If your separation ended early, FSA may need to be repaid — talk to finance.",
      };
    },
  },
];

export function evaluateLineRules(
  item: LesLineItem,
  evalCtx: AnomalyEvalContext,
): DetectedAnomaly[] {
  const out: DetectedAnomaly[] = [];
  for (const rule of ANOMALY_RULES) {
    if (rule.applyTo !== "line") continue;
    if (rule.scope && rule.scope !== "any" && rule.scope !== evalCtx.category) continue;
    const result = rule.evaluate(item, evalCtx);
    if (result) {
      out.push({ ruleId: rule.id, severity: rule.severity, ...result });
    }
  }
  return out;
}

export function evaluateGlobalRules(evalCtx: AnomalyEvalContext): DetectedAnomaly[] {
  const out: DetectedAnomaly[] = [];
  for (const rule of ANOMALY_RULES) {
    if (rule.applyTo !== "global") continue;
    const result = rule.evaluate(null, evalCtx);
    if (result) {
      out.push({ ruleId: rule.id, severity: rule.severity, ...result });
    }
  }
  return out;
}
