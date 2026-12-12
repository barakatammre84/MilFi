/**
 * VA Lighthouse "Veteran Confirmation" API: a free check that answers only
 * "confirmed" or "not confirmed" for a name, birth date and SSN.
 *
 * The SSN is sent straight to the VA and is never stored or logged here.
 *
 * Settings (environment):
 * - VA_CONFIRMATION_API_KEY: key from developer.va.gov (sandbox first).
 * - VA_CONFIRMATION_URL: full URL of the status endpoint. Defaults to the
 *   sandbox. Check the current version on developer.va.gov when the key
 *   arrives, and switch to https://api.va.gov/... once the VA approves
 *   production access.
 */

export const DEFAULT_VA_CONFIRMATION_URL =
  "https://sandbox-api.va.gov/services/veteran_confirmation/v1/status";

export interface VeteranCheckInput {
  firstName: string;
  middleName?: string;
  lastName: string;
  /** YYYY-MM-DD */
  birthDate: string;
  /** 9 digits, dashes allowed */
  ssn: string;
}

export type VeteranCheckResult = "confirmed" | "not_confirmed" | "unavailable";

export interface VaConfig {
  apiKey: string | undefined;
  url?: string;
  fetchImpl?: typeof fetch;
  timeoutMs?: number;
}

export function vaConfigFromEnv(): VaConfig {
  return {
    apiKey: process.env.VA_CONFIRMATION_API_KEY,
    url: process.env.VA_CONFIRMATION_URL || DEFAULT_VA_CONFIRMATION_URL,
  };
}

/** Reads the VA's answer. Anything we don't recognise is "unavailable". */
export function readVeteranStatus(body: unknown): VeteranCheckResult {
  if (!body || typeof body !== "object") return "unavailable";
  const raw = (body as Record<string, unknown>).veteran_status;
  if (typeof raw !== "string") return "unavailable";
  const v = raw.trim().toLowerCase().replace(/[\s_]+/g, " ");
  if (v === "confirmed") return "confirmed";
  if (v === "not confirmed") return "not_confirmed";
  return "unavailable";
}

export async function checkVeteranStatus(input: VeteranCheckInput, config: VaConfig): Promise<VeteranCheckResult> {
  if (!config.apiKey) return "unavailable";
  const doFetch = config.fetchImpl ?? fetch;
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), config.timeoutMs ?? 10_000);
  try {
    const res = await doFetch(config.url ?? DEFAULT_VA_CONFIRMATION_URL, {
      method: "POST",
      headers: { apikey: config.apiKey, "Content-Type": "application/json", Accept: "application/json" },
      body: JSON.stringify({
        ssn: input.ssn.replace(/\D/g, ""),
        first_name: input.firstName.trim(),
        middle_name: input.middleName?.trim() || undefined,
        last_name: input.lastName.trim(),
        birth_date: input.birthDate,
      }),
      signal: controller.signal,
    });
    if (!res.ok) return "unavailable";
    return readVeteranStatus(await res.json());
  } catch {
    return "unavailable";
  } finally {
    clearTimeout(timer);
  }
}

/**
 * Simple per-person daily limit so the check can't be used to guess SSNs.
 * In memory: resets when the server restarts, which is fine at this size.
 */
export class DailyAttempts {
  private counts = new Map<string, { day: string; n: number }>();
  constructor(private readonly max = 3) {}

  left(key: string, today: string): number {
    const c = this.counts.get(key);
    return !c || c.day !== today ? this.max : Math.max(0, this.max - c.n);
  }

  use(key: string, today: string): void {
    const c = this.counts.get(key);
    if (!c || c.day !== today) this.counts.set(key, { day: today, n: 1 });
    else c.n += 1;
  }
}

/** Clerk user ids allowed to review uploads, comma separated. */
export function isReviewer(clerkId: string, env = process.env.ADMIN_CLERK_IDS): boolean {
  return (env ?? "")
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean)
    .includes(clerkId);
}
