import { describe, expect, it, vi } from "vitest";
import { CachedJson } from "../lib/civicsFeed";

const ok = (body: unknown) => new Response(JSON.stringify(body), { status: 200 });

describe("CachedJson", () => {
  it("caches for the time limit", async () => {
    let t = 0;
    const f = vi.fn(async () => ok({ bills: [] }));
    const c = new CachedJson("https://x", 1000, f as unknown as typeof fetch, () => t);
    await c.get();
    t = 500;
    await c.get();
    expect(f).toHaveBeenCalledTimes(1);
    t = 1500;
    await c.get();
    expect(f).toHaveBeenCalledTimes(2);
  });

  it("keeps the last good copy when the site is down", async () => {
    let t = 0;
    const f = vi.fn().mockResolvedValueOnce(ok({ bills: [1] })).mockRejectedValueOnce(new Error("down"));
    const c = new CachedJson<{ bills: number[] }>("https://x", 10, f as unknown as typeof fetch, () => t);
    expect(await c.get()).toEqual({ bills: [1] });
    t = 100;
    expect(await c.get()).toEqual({ bills: [1] });
  });

  it("returns null with nothing cached and the site down", async () => {
    const f = vi.fn(async () => new Response("no", { status: 500 }));
    expect(await new CachedJson("https://x", 10, f as unknown as typeof fetch).get()).toBeNull();
  });
});
