import { describe, expect, it } from "vitest";
import { giBillTimeline } from "../giBillTransfer.js";

describe("giBillTimeline", () => {
  const base = { parentServiceStart: "2018-06-01", childBirthday: "2010-03-15", today: "2026-12-11" };

  it("computes the key dates", () => {
    const t = giBillTimeline({ ...base, transferred: false })!;
    expect(t.canTransferFrom).toBe("2024-06-01");
    expect(t.childCanUseFrom).toBe("2028-06-01");
    expect(t.childTurns18).toBe("2028-03-15");
    expect(t.useBefore).toBe("2036-03-15");
    expect(t.earliestStart).toBe("2028-06-01");
  });

  it("says transfer now once the parent passes 6 years", () => {
    expect(giBillTimeline({ ...base, transferred: false })!.step).toBe("transfer_now");
  });

  it("says not yet before 6 years", () => {
    const t = giBillTimeline({ ...base, parentServiceStart: "2022-01-10", transferred: false })!;
    expect(t.step).toBe("transfer_not_yet_possible");
    expect(t.message).toContain("January 10, 2028");
  });

  it("waits for 10 years after transfer", () => {
    expect(giBillTimeline({ ...base, transferred: true })!.step).toBe("wait_for_ten_years");
  });

  it("can use once 10 years and 18 have passed", () => {
    const t = giBillTimeline({ ...base, parentServiceStart: "2010-01-01", childBirthday: "2006-01-01", transferred: true })!;
    expect(t.step).toBe("can_use");
  });

  it("expires at 26", () => {
    const t = giBillTimeline({ ...base, parentServiceStart: "2000-01-01", childBirthday: "1999-01-01", transferred: true })!;
    expect(t.step).toBe("expired");
  });

  it("handles Feb 29 birthdays", () => {
    const t = giBillTimeline({ ...base, childBirthday: "2008-02-29", transferred: true })!;
    expect(t.childTurns18).toBe("2026-02-28");
  });

  it("rejects bad or future dates", () => {
    expect(giBillTimeline({ ...base, childBirthday: "2010-13-01", transferred: false })).toBeNull();
    expect(giBillTimeline({ ...base, parentServiceStart: "2030-01-01", transferred: false })).toBeNull();
  });
});
