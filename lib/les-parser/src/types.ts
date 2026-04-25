export type LesSectionKind = "entitlements" | "deductions" | "allotments" | "leave" | "summary";

export interface LesLineItem {
  code: string;
  rawLabel: string;
  amount: number;
}

export interface LesLeaveBlock {
  bfBal?: number;
  earned?: number;
  used?: number;
  crBal?: number;
  etsBal?: number;
  lvLost?: number;
  lvPaid?: number;
  useLose?: number;
}

export interface LesTotals {
  entitlements?: number;
  deductions?: number;
  allotments?: number;
  netPay?: number;
}

export interface LesParseResult {
  entitlements: LesLineItem[];
  deductions: LesLineItem[];
  allotments: LesLineItem[];
  leave: LesLeaveBlock;
  totals: LesTotals;
  meta: {
    name?: string;
    payGrade?: string;
    branchOfService?: string;
    yearsOfService?: number;
    period?: string;
  };
  warnings: string[];
}

export interface AnomalySeverity {
  level: "info" | "warn" | "alert";
  label: string;
}

export interface DetectedAnomaly {
  ruleId: string;
  severity: AnomalySeverity;
  message: string;
  suggestion?: string;
}

export interface AnnotatedLineItem {
  code: string;
  rawLabel: string;
  amount: number;
  name: string;
  description: string;
  taxable: boolean;
  category: LesSectionKind;
  anomalies: DetectedAnomaly[];
}

export interface ReconciliationDiscrepancy {
  field: "entitlements" | "deductions" | "allotments" | "netPay";
  detected: number;
  reported: number;
  delta: number;
}

export interface AnnotatedLesResult {
  parsed: LesParseResult;
  annotated: {
    entitlements: AnnotatedLineItem[];
    deductions: AnnotatedLineItem[];
    allotments: AnnotatedLineItem[];
    leave: LesLeaveBlock;
  };
  computedTotals: {
    entitlements: number;
    deductions: number;
    allotments: number;
    netPay: number;
  };
  reconciliation: {
    matches: boolean;
    discrepancies: ReconciliationDiscrepancy[];
  };
  anomalyCount: number;
  globalAnomalies: DetectedAnomaly[];
}

export interface AnnotateContext {
  hasDependents?: boolean;
  payGrade?: string;
  predatoryLenders?: string[];
}
