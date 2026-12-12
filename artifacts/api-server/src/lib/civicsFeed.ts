/**
 * Reads Our Civics' public fact files and keeps a copy for an hour.
 * One way only: nothing about a person is ever sent to Our Civics.
 */
export const OUR_CIVICS_BASE = process.env.OUR_CIVICS_BASE_URL || "https://ourcivics.us";

export class CachedJson<T> {
  private value: T | null = null;
  private at = 0;
  constructor(
    private readonly url: string,
    private readonly ttlMs = 60 * 60 * 1000,
    private readonly fetchImpl: typeof fetch = fetch,
    private readonly now: () => number = Date.now,
  ) {}

  /** Fresh copy, or the last good copy if Our Civics can't be reached. */
  async get(): Promise<T | null> {
    if (this.value && this.now() - this.at < this.ttlMs) return this.value;
    try {
      const res = await this.fetchImpl(this.url, { headers: { Accept: "application/json" } });
      if (!res.ok) return this.value;
      this.value = (await res.json()) as T;
      this.at = this.now();
    } catch {
      /* keep the last good copy */
    }
    return this.value;
  }
}
