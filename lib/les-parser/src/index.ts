export * from "./types";
export { parseLesText } from "./parser";
export {
  LES_DICTIONARY,
  findDictionaryEntry,
  describeUnknownCode,
  type DictionaryEntry,
} from "./dictionary";
export {
  ANOMALY_RULES,
  evaluateLineRules,
  evaluateGlobalRules,
  type AnomalyRule,
  type AnomalyEvalContext,
} from "./anomalyRules";
export { annotateLes } from "./annotate";
export {
  SAMPLE_LES_E5_ARMY,
  SAMPLE_LES_O3_DEPLOYED_CZTE,
  SAMPLE_LES_E7_PREDATORY_ALLOTMENT,
  SAMPLE_LES_E4_NO_BAH,
  SAMPLE_LES_O5_LEAVE_OVERAGE,
  SAMPLE_LES_FIXTURES,
  type SampleLesFixture,
} from "./sample";

export function buildShareSummary(args: {
  code: string;
  name: string;
  amount: number;
  description: string;
  appUrl?: string;
}): string {
  const { code, name, amount, description } = args;
  const formatted = formatCurrency(amount);
  const url = args.appUrl ?? "https://milfi.app";
  return `${code} — ${name}: ${formatted}\n\n${description}\n\nDecoded with MilFi LES Decoder · ${url}`;
}

export function formatCurrency(amount: number): string {
  if (!Number.isFinite(amount)) return "$0.00";
  const abs = Math.abs(amount);
  const formatted = "$" + abs.toLocaleString("en-US", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
  return amount < 0 ? `-${formatted}` : formatted;
}
