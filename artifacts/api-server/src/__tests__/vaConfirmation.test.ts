import { describe, expect, it, vi } from "vitest";
import { checkVeteranStatus, DailyAttempts, isReviewer, readVeteranStatus } from "../lib/vaConfirmation";

const person = { firstName: " Pat ", lastName: "Doe", birthDate: "1980-05-02", ssn: "123-45-6789" };

function fakeFetch(status: number, body: unknown) {
  return vi.fn(async () => new Response(JSON.stringify(body), { status, headers: { "Content-Type": "application/json" } }));
}

describe("readVeteranStatus", () => {
  it("reads the VA's two answers in any case", () => {
    expect(readVeteranStatus({ veteran_status: "confirmed" })).toBe("confirmed");
    expect(readVeteranStatus({ veteran_status: "Not Confirmed" })).toBe("not_confirmed");
    expect(readVeteranStatus({ veteran_status: "not_confirmed" })).toBe("not_confirmed");
  });
  it("treats anything else as unavailable", () => {
    expect(readVeteranStatus({})).toBe("unavailable");
    expect(readVeteranStatus(null)).toBe("unavailable");
    expect(readVeteranStatus({ veteran_status: "maybe" })).toBe("unavailable");
  });
});

describe("checkVeteranStatus", () => {
  it("is unavailable without a key and never calls out", async () => {
    const f = fakeFetch(200, { veteran_status: "confirmed" });
    expect(await checkVeteranStatus(person, { apiKey: undefined, fetchImpl: f })).toBe("unavailable");
    expect(f).not.toHaveBeenCalled();
  });

  it("sends the VA's field names with digits-only SSN", async () => {
    const f = fakeFetch(200, { veteran_status: "confirmed" });
    expect(await checkVeteranStatus(person, { apiKey: "k", url: "https://x/status", fetchImpl: f })).toBe("confirmed");
    const [url, init] = f.mock.calls[0] as unknown as [string, RequestInit];
    expect(url).toBe("https://x/status");
    expect((init.headers as Record<string, string>).apikey).toBe("k");
    expect(JSON.parse(init.body as string)).toEqual({ ssn: "123456789", first_name: "Pat", last_name: "Doe", birth_date: "1980-05-02" });
  });

  it("is unavailable on VA errors", async () => {
    expect(await checkVeteranStatus(person, { apiKey: "k", fetchImpl: fakeFetch(500, {}) })).toBe("unavailable");
    const boom = vi.fn(async () => { throw new Error("network"); });
    expect(await checkVeteranStatus(person, { apiKey: "k", fetchImpl: boom as unknown as typeof fetch })).toBe("unavailable");
  });
});

describe("DailyAttempts", () => {
  it("allows 3 a day and resets the next day", () => {
    const a = new DailyAttempts(3);
    for (let i = 0; i < 3; i++) a.use("u", "2026-12-11");
    expect(a.left("u", "2026-12-11")).toBe(0);
    expect(a.left("u", "2026-12-12")).toBe(3);
    expect(a.left("other", "2026-12-11")).toBe(3);
  });
});

describe("isReviewer", () => {
  it("only allows listed Clerk ids", () => {
    expect(isReviewer("user_a", "user_a, user_b")).toBe(true);
    expect(isReviewer("user_c", "user_a,user_b")).toBe(false);
    expect(isReviewer("user_a", undefined)).toBe(false);
    expect(isReviewer("", "")).toBe(false);
  });
});
