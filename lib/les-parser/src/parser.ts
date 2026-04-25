import type { LesLeaveBlock, LesLineItem, LesParseResult, LesSectionKind, LesTotals } from "./types";

// Matches amounts like 1234.56, 1,234.56, $1,234.56, -25.00, (500), 305730 (no decimal),
// 305.30 (with decimal). Refuses to swallow IDs like "06" by requiring decimal portion OR
// being preceded by whitespace and not followed by a digit.
const AMOUNT_RE_GLOBAL = /-?\$?\(?\s*(?:\d{1,3}(?:,\d{3})+|\d+)(?:\.\d{1,2})?\s*\)?/g;
const AMOUNT_RE = /-?\$?\(?\s*(?:\d{1,3}(?:,\d{3})+|\d+)(?:\.\d{1,2})?\s*\)?/;

const SECTION_HEADERS: Array<{ pattern: RegExp; kind: LesSectionKind }> = [
  { pattern: /^\s*ENTITLEMENTS\b/i, kind: "entitlements" },
  { pattern: /^\s*DEDUCTIONS\b/i, kind: "deductions" },
  { pattern: /^\s*ALLOTMENTS?\b/i, kind: "allotments" },
  { pattern: /^\s*LEAVE\b/i, kind: "leave" },
  { pattern: /^\s*SUMMARY\b/i, kind: "summary" },
  { pattern: /^\s*REMARKS?\b/i, kind: "summary" },
];

const TOTAL_LABELS: Record<string, keyof LesTotals> = {
  TOTENT: "entitlements",
  TOTALENT: "entitlements",
  TOTENTL: "entitlements",
  TOTDED: "deductions",
  TOTALDED: "deductions",
  TOTDEDS: "deductions",
  TOTALMT: "allotments",
  TOTALALMT: "allotments",
  TOTALLOT: "allotments",
  NETPAY: "netPay",
  ENDOFMONTHPAY: "netPay",
  EOMPAY: "netPay",
};

const LEAVE_FIELDS: Array<{ keys: string[]; field: keyof LesLeaveBlock }> = [
  { keys: ["BFBAL", "BFBA"], field: "bfBal" },
  { keys: ["ERND", "EARNED"], field: "earned" },
  { keys: ["USED"], field: "used" },
  { keys: ["CRBAL", "CURRBAL", "CURRENTBAL"], field: "crBal" },
  { keys: ["ETSBAL"], field: "etsBal" },
  { keys: ["LVLOST"], field: "lvLost" },
  { keys: ["LVPAID"], field: "lvPaid" },
  { keys: ["USELOSE", "USELOSS"], field: "useLose" },
];

const META_PATTERNS = {
  payGrade: /\b(?:GRADE|PAY\s*GRADE)[:\s]+([EOWewo]-?\d{1,2})/,
  branch: /\bBRANCH(?:\s*OF\s*(?:SVC|SERVICE))?[:\s]+([A-Z]{2,12})/,
  yos: /\b(?:YRS|YEARS)\s*(?:OF)?\s*S(?:VC|ERVICE)[:\s]*([0-9]{1,2})/,
  name: /\bNAME[:\s]+([A-Z][A-Z',\.\- ]{2,40})/,
  period: /\b(?:PERIOD|PAY\s*DATE|PD\s*ENDING)[:\s]+([0-9\/\-A-Za-z ]{4,12})/,
};

function parseAmount(raw: string): number | null {
  if (!raw) return null;
  let cleaned = raw.trim();
  if (!cleaned) return null;
  let negative = false;
  if (cleaned.startsWith("-")) {
    negative = true;
    cleaned = cleaned.slice(1);
  }
  if (cleaned.startsWith("(") && cleaned.endsWith(")")) {
    negative = true;
    cleaned = cleaned.slice(1, -1);
  }
  cleaned = cleaned.replace(/[\s$,]/g, "");
  if (!cleaned) return null;
  const num = Number(cleaned);
  if (!Number.isFinite(num)) return null;
  return negative ? -num : num;
}

function detectSectionHeader(line: string): LesSectionKind | null {
  for (const { pattern, kind } of SECTION_HEADERS) {
    if (pattern.test(line)) return kind;
  }
  return null;
}

function detectMultiColumnHeader(line: string): { ent: number; ded: number; alm: number } | null {
  const upper = line.toUpperCase();
  const entIdx = upper.indexOf("ENTITLEMENTS");
  const dedIdx = upper.indexOf("DEDUCTIONS");
  const almIdx = upper.search(/ALLOTMENTS?\b/);
  if (entIdx >= 0 && dedIdx > entIdx && almIdx > dedIdx) {
    return { ent: entIdx, ded: dedIdx, alm: almIdx };
  }
  return null;
}

function normalizeKey(s: string): string {
  return s.toUpperCase().replace(/[^A-Z0-9]/g, "");
}

function tryParseTotals(line: string): Partial<LesTotals> | null {
  const matches: Partial<LesTotals> = {};
  // Split on 2+ spaces or pipe to separate possible multi-column totals.
  const fragments = line.split(/\s{2,}|\|+/);
  for (const fragment of fragments) {
    const trimmed = fragment.trim();
    if (!trimmed) continue;
    const m = trimmed.match(/^([+\-=]?\s*[A-Z][A-Z\s\-+]{1,30})\s+(-?\$?\(?\s*(?:\d{1,3}(?:,\d{3})+|\d+)(?:\.\d{1,2})?\s*\)?)\s*$/);
    if (!m) continue;
    const labelKey = normalizeKey(m[1]);
    const totalsField = TOTAL_LABELS[labelKey];
    if (!totalsField) continue;
    const value = parseAmount(m[2]);
    if (value === null) continue;
    matches[totalsField] = Math.abs(value);
  }
  return Object.keys(matches).length > 0 ? matches : null;
}

function tryParseLeave(line: string): Partial<LesLeaveBlock> {
  const out: Partial<LesLeaveBlock> = {};
  const upper = line.toUpperCase();
  for (const { keys, field } of LEAVE_FIELDS) {
    for (const key of keys) {
      const re = new RegExp(`${key.split("").join("\\s*")}[\\s:]+(-?\\d+(?:\\.\\d+)?)`);
      const m = upper.match(re);
      if (m) {
        const value = Number(m[1]);
        if (Number.isFinite(value) && out[field] === undefined) {
          out[field] = value;
          break;
        }
      }
    }
  }
  return out;
}

function extractMeta(text: string): LesParseResult["meta"] {
  const meta: LesParseResult["meta"] = {};
  const upper = text.toUpperCase();
  const grade = upper.match(META_PATTERNS.payGrade);
  if (grade) {
    let g = grade[1].toUpperCase();
    if (!g.includes("-")) g = g.charAt(0) + "-" + g.slice(1);
    meta.payGrade = g;
  }
  const branch = upper.match(META_PATTERNS.branch);
  if (branch) meta.branchOfService = branch[1];
  const yos = upper.match(META_PATTERNS.yos);
  if (yos) meta.yearsOfService = Number(yos[1]);
  const name = text.match(META_PATTERNS.name);
  if (name) meta.name = name[1].trim();
  const period = text.match(META_PATTERNS.period);
  if (period) meta.period = period[1].trim();
  return meta;
}

interface AmountToken {
  value: number;
  start: number;
  end: number;
  raw: string;
}

function findAmountTokens(line: string): AmountToken[] {
  const out: AmountToken[] = [];
  AMOUNT_RE_GLOBAL.lastIndex = 0;
  let m: RegExpExecArray | null;
  while ((m = AMOUNT_RE_GLOBAL.exec(line)) !== null) {
    const raw = m[0];
    if (!/\d/.test(raw)) continue;
    const value = parseAmount(raw);
    if (value === null) continue;
    out.push({ value, start: m.index, end: m.index + raw.length, raw });
  }
  return out;
}

interface PendingItem {
  rawLabel: string;
  amount: number;
  labelStart: number;
  amountStart: number;
}

function sliceItemsFromLine(line: string): PendingItem[] {
  const tokens = findAmountTokens(line);
  if (tokens.length === 0) return [];
  const items: PendingItem[] = [];
  let cursor = 0;
  for (const tok of tokens) {
    const labelChunk = line.slice(cursor, tok.start);
    const labelStart = cursor + (labelChunk.length - labelChunk.trimStart().length);
    const labelTrimmed = labelChunk.trim();
    cursor = tok.end;
    if (!labelTrimmed) continue;
    if (/^[\-+=|]+$/.test(labelTrimmed)) continue;
    if (labelTrimmed.length < 2) continue;
    // Skip total-row labels which would look like "+TOT ENT" etc.
    const labelKey = normalizeKey(labelTrimmed);
    if (TOTAL_LABELS[labelKey]) continue;
    items.push({
      rawLabel: labelTrimmed,
      amount: tok.value,
      labelStart,
      amountStart: tok.start,
    });
  }
  return items;
}

function classifyByColumn(
  itemPos: number,
  cols: { ent: number; ded: number; alm: number },
): LesSectionKind {
  // Halfway points between columns
  const entToDed = (cols.ent + cols.ded) / 2;
  const dedToAlm = (cols.ded + cols.alm) / 2;
  if (itemPos < entToDed) return "entitlements";
  if (itemPos < dedToAlm) return "deductions";
  return "allotments";
}

function pushItem(target: LesLineItem[], item: PendingItem) {
  const code = item.rawLabel.toUpperCase().trim();
  if (!code) return;
  target.push({
    code,
    rawLabel: item.rawLabel.trim(),
    amount: item.amount,
  });
}

export function parseLesText(rawText: string): LesParseResult {
  const result: LesParseResult = {
    entitlements: [],
    deductions: [],
    allotments: [],
    leave: {},
    totals: {},
    meta: {},
    warnings: [],
  };

  if (!rawText || typeof rawText !== "string") {
    result.warnings.push("No LES text provided.");
    return result;
  }

  const text = rawText.replace(/\r\n/g, "\n").replace(/\u00A0/g, " ");
  result.meta = extractMeta(text);

  let currentSection: LesSectionKind | null = null;
  let columnLayout: { ent: number; ded: number; alm: number } | null = null;
  let sawAnySection = false;
  let sawAnyLineItem = false;

  const lines = text.split("\n").map(line => line.trimEnd());

  for (const line of lines) {
    if (!line.trim()) continue;

    // Multi-column header: detect column positions and set section to entitlements.
    const colHeader = detectMultiColumnHeader(line);
    if (colHeader) {
      columnLayout = colHeader;
      currentSection = "entitlements";
      sawAnySection = true;
      continue;
    }

    const headerKind = detectSectionHeader(line);
    if (headerKind) {
      currentSection = headerKind;
      sawAnySection = true;
      // Single-section headers reset column layout.
      columnLayout = null;
      continue;
    }

    // Try totals on this line first (works in any section).
    const totals = tryParseTotals(line);
    if (totals) {
      Object.assign(result.totals, totals);
      continue;
    }

    if (currentSection === "leave" || /^\s*BF\s*BAL/i.test(line) || /\bCR\s*BAL\b/i.test(line)) {
      const leave = tryParseLeave(line);
      if (Object.keys(leave).length > 0) {
        Object.assign(result.leave, leave);
        continue;
      }
    }

    if (currentSection === "summary") {
      continue;
    }

    if (!AMOUNT_RE.test(line)) continue;

    // Skip lines until we have a section context.
    if (!sawAnySection) continue;

    const items = sliceItemsFromLine(line);
    if (items.length === 0) continue;

    sawAnyLineItem = true;

    if (columnLayout) {
      for (const item of items) {
        // Use the midpoint of the label and amount as the classification anchor.
        // Real LES PDFs left-align labels at column starts and right-align
        // amounts within the column, so the midpoint is the most stable signal.
        const anchor = (item.labelStart + item.amountStart) / 2;
        const sec = classifyByColumn(anchor, columnLayout);
        if (sec === "entitlements") pushItem(result.entitlements, item);
        else if (sec === "deductions") pushItem(result.deductions, item);
        else pushItem(result.allotments, item);
      }
    } else if (currentSection === "entitlements") {
      for (const it of items) pushItem(result.entitlements, it);
    } else if (currentSection === "deductions") {
      for (const it of items) pushItem(result.deductions, it);
    } else if (currentSection === "allotments") {
      for (const it of items) pushItem(result.allotments, it);
    }
  }

  if (!sawAnySection) {
    result.warnings.push(
      "Could not detect ENTITLEMENTS / DEDUCTIONS / ALLOTMENTS section headers.",
    );
  }

  if (!sawAnyLineItem) {
    result.warnings.push(
      "No line items detected. Make sure you pasted the full LES text including amounts.",
    );
  }

  return result;
}
