import { describeUnknownCode, findDictionaryEntry } from "./dictionary";
import {
  evaluateGlobalRules,
  evaluateLineRules,
  type AnomalyEvalContext,
} from "./anomalyRules";
import type {
  AnnotateContext,
  AnnotatedLesResult,
  AnnotatedLineItem,
  LesLineItem,
  LesParseResult,
  LesSectionKind,
  ReconciliationDiscrepancy,
} from "./types";

const RECONCILIATION_TOLERANCE = 1.0; // dollars

function annotateItem(
  item: LesLineItem,
  category: LesSectionKind,
  evalCtxBase: Omit<AnomalyEvalContext, "matchedDictionaryCode">,
): AnnotatedLineItem {
  const dict = findDictionaryEntry(item.code) ?? describeUnknownCode(item.code, category);
  const evalCtx: AnomalyEvalContext = {
    ...evalCtxBase,
    category,
    matchedDictionaryCode: dict.code,
  };
  const anomalies = evaluateLineRules(item, evalCtx);
  return {
    code: item.code,
    rawLabel: item.rawLabel,
    amount: item.amount,
    name: dict.name,
    description: dict.description,
    taxable: dict.taxable,
    category,
    anomalies,
  };
}

function sumAmounts(items: LesLineItem[]): number {
  return items.reduce((sum, it) => sum + it.amount, 0);
}

function nearlyEqual(a: number, b: number): boolean {
  return Math.abs(a - b) <= RECONCILIATION_TOLERANCE;
}

export function annotateLes(parsed: LesParseResult, ctx: AnnotateContext = {}): AnnotatedLesResult {
  const evalCtxBase: Omit<AnomalyEvalContext, "matchedDictionaryCode" | "category"> = {
    ctx,
    allEntitlements: parsed.entitlements,
    allDeductions: parsed.deductions,
    allAllotments: parsed.allotments,
    leave: parsed.leave,
  };

  const entitlements = parsed.entitlements.map(it =>
    annotateItem(it, "entitlements", { ...evalCtxBase, category: "entitlements" }),
  );
  const deductions = parsed.deductions.map(it =>
    annotateItem(it, "deductions", { ...evalCtxBase, category: "deductions" }),
  );
  const allotments = parsed.allotments.map(it =>
    annotateItem(it, "allotments", { ...evalCtxBase, category: "allotments" }),
  );

  const computedEntitlements = sumAmounts(parsed.entitlements);
  const computedDeductions = Math.abs(sumAmounts(parsed.deductions));
  const computedAllotments = Math.abs(sumAmounts(parsed.allotments));
  const computedNetPay = computedEntitlements - computedDeductions - computedAllotments;

  const discrepancies: ReconciliationDiscrepancy[] = [];
  if (parsed.totals.entitlements !== undefined && !nearlyEqual(parsed.totals.entitlements, computedEntitlements)) {
    discrepancies.push({
      field: "entitlements",
      detected: computedEntitlements,
      reported: parsed.totals.entitlements,
      delta: computedEntitlements - parsed.totals.entitlements,
    });
  }
  if (parsed.totals.deductions !== undefined && !nearlyEqual(parsed.totals.deductions, computedDeductions)) {
    discrepancies.push({
      field: "deductions",
      detected: computedDeductions,
      reported: parsed.totals.deductions,
      delta: computedDeductions - parsed.totals.deductions,
    });
  }
  if (parsed.totals.allotments !== undefined && !nearlyEqual(parsed.totals.allotments, computedAllotments)) {
    discrepancies.push({
      field: "allotments",
      detected: computedAllotments,
      reported: parsed.totals.allotments,
      delta: computedAllotments - parsed.totals.allotments,
    });
  }
  if (parsed.totals.netPay !== undefined && !nearlyEqual(parsed.totals.netPay, computedNetPay)) {
    discrepancies.push({
      field: "netPay",
      detected: computedNetPay,
      reported: parsed.totals.netPay,
      delta: computedNetPay - parsed.totals.netPay,
    });
  }

  const globalAnomalies = evaluateGlobalRules({
    ...evalCtxBase,
    category: "summary",
    matchedDictionaryCode: undefined,
  });

  const anomalyCount =
    entitlements.reduce((s, x) => s + x.anomalies.length, 0) +
    deductions.reduce((s, x) => s + x.anomalies.length, 0) +
    allotments.reduce((s, x) => s + x.anomalies.length, 0) +
    globalAnomalies.length;

  return {
    parsed,
    annotated: {
      entitlements,
      deductions,
      allotments,
      leave: parsed.leave,
    },
    computedTotals: {
      entitlements: computedEntitlements,
      deductions: computedDeductions,
      allotments: computedAllotments,
      netPay: computedNetPay,
    },
    reconciliation: {
      matches: discrepancies.length === 0,
      discrepancies,
    },
    anomalyCount,
    globalAnomalies,
  };
}
