import { describe, it, expect } from "vitest";
import { parseLesText, annotateLes } from "@workspace/les-parser";

type PdfParseFn = (buf: Buffer) => Promise<{ text: string }>;

/**
 * Regression test for the /les/parse-pdf route's PDF backend.
 *
 * The route imports `pdf-parse/lib/pdf-parse.js` directly (avoiding the
 * package's top-level test-PDF read). pdf-parse v2 also pulls in pdfjs canvas
 * code that requires DOMMatrix/ImageData/Path2D and a worker file, neither of
 * which are present in our Node runtime. Pinning to v1.1.1 + the inner path
 * keeps text extraction working without those polyfills.
 *
 * This test guards against accidental upgrades that would re-break the route.
 */
async function loadPdfParse(): Promise<PdfParseFn> {
  const mod = (await import("pdf-parse/lib/pdf-parse.js")) as
    | { default: PdfParseFn }
    | PdfParseFn;
  return typeof mod === "function" ? mod : mod.default;
}

describe("LES parse-pdf backend (pdf-parse import contract)", () => {
  it("loads pdf-parse via the inner path without throwing at import time", async () => {
    const fn = await loadPdfParse();
    expect(typeof fn).toBe("function");
  });

  it("rejects garbage bytes with a parse error (route maps this to 500)", async () => {
    const pdfParse = await loadPdfParse();
    await expect(pdfParse(Buffer.from("not a pdf at all"))).rejects.toThrow();
  });

  it("the parser correctly handles realistic LES text (route's downstream call)", () => {
    const text = [
      "NAME: SMITH JOHN A   GRADE: E-5   YRS SVC: 06   BRANCH OF SVC: ARMY",
      "PERIOD: 04/30/2026",
      "",
      "ENTITLEMENTS              DEDUCTIONS               ALLOTMENTS",
      "BASE PAY    3057.30       FITW         458.59      CFC                20.00",
      "BAH         1413.00       SGLI          30.00",
      "BAS          452.56       FICA-SS      189.55",
      "                          TSP          150.00",
      "SUMMARY",
      "+TOT ENT 4922.86  -TOT DED 828.14  -TOT ALMT 20.00  =NET PAY 4074.72",
    ].join("\n");
    const parsed = parseLesText(text);
    const annotated = annotateLes(parsed, { hasDependents: true });
    expect(annotated.computedTotals.netPay).toBeCloseTo(4074.72, 2);
    expect(annotated.reconciliation.matches).toBe(true);
    expect(annotated.annotated.entitlements.map((e) => e.code)).toEqual(
      expect.arrayContaining(["BASE PAY", "BAH", "BAS"]),
    );
  });
});

import { validateLesEvent, MAX_EVENT_DATA_BYTES } from "../routes/les";

describe("validateLesEvent", () => {
  it("accepts whitelisted eventType with no eventData", () => {
    const r = validateLesEvent({ eventType: "les_pasted" });
    expect(r.ok).toBe(true);
    if (r.ok) expect(r.safeEventData).toBeNull();
  });

  it("accepts the new les_upgrade_clicked event with a small object payload", () => {
    const r = validateLesEvent({
      eventType: "les_upgrade_clicked",
      eventData: { anomalyCount: 2 },
    });
    expect(r.ok).toBe(true);
    if (r.ok) expect(r.safeEventData).toEqual({ anomalyCount: 2 });
  });

  it("rejects unknown eventType with 400", () => {
    const r = validateLesEvent({ eventType: "hax", eventData: {} });
    expect(r.ok).toBe(false);
    if (!r.ok) {
      expect(r.status).toBe(400);
      expect(r.error).toMatch(/eventType/i);
    }
  });

  it("rejects oversized eventData with 413 (byte-accurate)", () => {
    const big = "x".repeat(MAX_EVENT_DATA_BYTES + 100);
    const r = validateLesEvent({
      eventType: "les_pasted",
      eventData: { big },
    });
    expect(r.ok).toBe(false);
    if (!r.ok) {
      expect(r.status).toBe(413);
      expect(r.error).toMatch(/large/i);
    }
  });

  it("treats arrays as no-op (safeEventData=null) rather than rejecting hard", () => {
    const r = validateLesEvent({
      eventType: "les_pasted",
      eventData: [1, 2, 3],
    });
    expect(r.ok).toBe(true);
    if (r.ok) expect(r.safeEventData).toBeNull();
  });
});
