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
