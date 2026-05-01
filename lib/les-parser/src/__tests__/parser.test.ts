import { describe, expect, it } from "vitest";
import {
  annotateLes,
  parseLesText,
  SAMPLE_LES_E4_NO_BAH,
  SAMPLE_LES_E5_ARMY,
  SAMPLE_LES_E7_PREDATORY_ALLOTMENT,
  SAMPLE_LES_FIXTURES,
  SAMPLE_LES_O3_DEPLOYED_CZTE,
  SAMPLE_LES_O5_LEAVE_OVERAGE,
} from "../index";
import {
  FIXTURE_E4_NO_BAH_WITH_DEPS,
  FIXTURE_E5_BASIC,
  FIXTURE_E7_PREDATORY_ALMT,
  FIXTURE_FREEFORM_PASTE,
  FIXTURE_O3_DEPLOYED_CZTE,
  FIXTURE_O5_LEAVE_OVERAGE,
} from "./fixtures";

const PREDATORY = ["ACE CASH EXPRESS", "TITLEMAX", "SPEEDY CASH"];

describe("parseLesText - E-5 basic LES", () => {
  const parsed = parseLesText(FIXTURE_E5_BASIC);

  it("captures meta", () => {
    expect(parsed.meta.payGrade).toBe("E-5");
    expect(parsed.meta.branchOfService).toBe("ARMY");
    expect(parsed.meta.yearsOfService).toBe(6);
  });

  it("parses entitlements", () => {
    const codes = parsed.entitlements.map(e => e.code);
    expect(codes).toContain("BASE PAY");
    expect(codes).toContain("BAH");
    expect(codes).toContain("BAS");
    expect(parsed.entitlements.find(e => e.code === "BASE PAY")?.amount).toBeCloseTo(3057.30);
  });

  it("parses deductions and allotments", () => {
    const dedCodes = parsed.deductions.map(d => d.code);
    expect(dedCodes).toContain("FITW");
    expect(dedCodes).toContain("SGLI");
    expect(parsed.allotments.length).toBeGreaterThanOrEqual(2);
  });

  it("captures totals", () => {
    expect(parsed.totals.entitlements).toBeCloseTo(4922.86);
    expect(parsed.totals.deductions).toBeCloseTo(871.33);
    expect(parsed.totals.allotments).toBeCloseTo(520.0);
    expect(parsed.totals.netPay).toBeCloseTo(3531.53);
  });

  it("captures leave block", () => {
    expect(parsed.leave.bfBal).toBe(15);
    expect(parsed.leave.crBal).toBe(17.5);
    expect(parsed.leave.etsBal).toBe(45);
  });
});

describe("annotateLes - E-5 basic LES", () => {
  it("reconciles totals successfully", () => {
    const parsed = parseLesText(FIXTURE_E5_BASIC);
    const annotated = annotateLes(parsed, { hasDependents: true });
    expect(annotated.reconciliation.matches).toBe(true);
    expect(annotated.computedTotals.netPay).toBeCloseTo(3531.53, 1);
  });
});

describe("annotateLes - O-3 deployed CZTE", () => {
  const parsed = parseLesText(FIXTURE_O3_DEPLOYED_CZTE);
  const annotated = annotateLes(parsed, { hasDependents: true });

  it("recognizes HFP/IDP", () => {
    const idp = annotated.annotated.entitlements.find(e => e.code === "HFP/IDP");
    expect(idp).toBeDefined();
    expect(idp!.taxable).toBe(false);
  });

  it("recognizes FSA and surfaces FYI", () => {
    const fsa = annotated.annotated.entitlements.find(e => e.code === "FSA");
    expect(fsa).toBeDefined();
    expect(fsa!.anomalies.some(a => a.ruleId === "fsa-without-deployment")).toBe(true);
  });
});

describe("annotateLes - E-7 with predatory allotment", () => {
  const parsed = parseLesText(FIXTURE_E7_PREDATORY_ALMT);
  const annotated = annotateLes(parsed, { hasDependents: true, predatoryLenders: PREDATORY });

  it("flags predatory allotment", () => {
    const ace = annotated.annotated.allotments.find(a => /ACE/.test(a.rawLabel));
    expect(ace).toBeDefined();
    expect(ace!.anomalies.some(a => a.ruleId === "predatory-allotment")).toBe(true);
  });

  it("flags SGLI premium above 25", () => {
    const sgli = annotated.annotated.deductions.find(d => d.code === "SGLI");
    expect(sgli!.anomalies.some(a => a.ruleId === "sgli-over-25")).toBe(true);
  });

  it("flags zero TSP", () => {
    const tsp = annotated.annotated.deductions.find(d => d.code === "TSP");
    expect(tsp!.anomalies.some(a => a.ruleId === "tsp-zero-contribution")).toBe(true);
  });

  it("flags advance pay and dfas debt", () => {
    const adv = annotated.annotated.deductions.find(d => d.code === "ADV PAY");
    expect(adv!.anomalies.some(a => a.ruleId === "advance-pay-deduction")).toBe(true);
    const debt = annotated.annotated.deductions.find(d => d.code === "DEBT");
    expect(debt!.anomalies.some(a => a.ruleId === "dfas-debt")).toBe(true);
  });
});

describe("annotateLes - E-4 missing BAH with deps", () => {
  const parsed = parseLesText(FIXTURE_E4_NO_BAH_WITH_DEPS);
  const annotated = annotateLes(parsed, { hasDependents: true });

  it("emits global missing-bah anomaly", () => {
    expect(annotated.globalAnomalies.some(a => a.ruleId === "missing-bah")).toBe(true);
  });
});

describe("annotateLes - O-5 leave overage", () => {
  const parsed = parseLesText(FIXTURE_O5_LEAVE_OVERAGE);
  const annotated = annotateLes(parsed);

  it("emits use-or-lose anomaly", () => {
    expect(annotated.globalAnomalies.some(a => a.ruleId === "leave-use-or-lose")).toBe(true);
  });
});

describe("parseLesText - free-form paste", () => {
  it("handles freeform paste without column layout", () => {
    const parsed = parseLesText(FIXTURE_FREEFORM_PASTE);
    expect(parsed.entitlements.find(e => /BASE/.test(e.code))).toBeDefined();
    expect(parsed.deductions.find(d => /TSP/.test(d.code))).toBeDefined();
    expect(parsed.warnings.length).toBeGreaterThanOrEqual(0);
  });
});

describe("SAMPLE_LES fixtures - shipped demo data", () => {
  it("ships at least five demo fixtures with stable ids", () => {
    expect(SAMPLE_LES_FIXTURES.length).toBeGreaterThanOrEqual(5);
    expect(SAMPLE_LES_FIXTURES[0]).toBe(SAMPLE_LES_E5_ARMY);
    const ids = SAMPLE_LES_FIXTURES.map((f) => f.id);
    expect(new Set(ids).size).toBe(ids.length);
    expect(ids).toEqual(
      expect.arrayContaining([
        SAMPLE_LES_E5_ARMY.id,
        SAMPLE_LES_O3_DEPLOYED_CZTE.id,
        SAMPLE_LES_E7_PREDATORY_ALLOTMENT.id,
        SAMPLE_LES_E4_NO_BAH.id,
        SAMPLE_LES_O5_LEAVE_OVERAGE.id,
      ]),
    );
  });

  it("E-5 sample reconciles cleanly and surfaces no anomalies", () => {
    const parsed = parseLesText(SAMPLE_LES_E5_ARMY.text);
    const annotated = annotateLes(parsed, {
      hasDependents: SAMPLE_LES_E5_ARMY.hasDependents,
      payGrade: SAMPLE_LES_E5_ARMY.payGrade,
    });
    expect(parsed.meta.payGrade).toBe("E-5");
    expect(parsed.entitlements.map((e) => e.code)).toEqual(
      expect.arrayContaining(["BASE PAY", "BAH", "BAS"]),
    );
    expect(parsed.deductions.map((d) => d.code)).toEqual(
      expect.arrayContaining(["FITW", "FICA-SS", "FICA-MED", "SGLI", "TSP"]),
    );
    expect(annotated.reconciliation.matches).toBe(true);
    expect(annotated.computedTotals.netPay).toBeCloseTo(4247.18, 1);
    // Demo LES is intentionally clean — no anomalies should fire.
    expect(annotated.anomalyCount).toBe(0);
    expect(annotated.globalAnomalies).toHaveLength(0);
  });

  it("O-3 deployed CZTE sample reconciles and surfaces special-pays FYI", () => {
    const parsed = parseLesText(SAMPLE_LES_O3_DEPLOYED_CZTE.text);
    const annotated = annotateLes(parsed, {
      hasDependents: SAMPLE_LES_O3_DEPLOYED_CZTE.hasDependents,
      payGrade: SAMPLE_LES_O3_DEPLOYED_CZTE.payGrade,
    });
    expect(parsed.meta.payGrade).toBe("O-3");
    expect(parsed.entitlements.map((e) => e.code)).toEqual(
      expect.arrayContaining(["BASE PAY", "BAH", "BAS", "HFP/IDP", "FSA"]),
    );
    expect(annotated.reconciliation.matches).toBe(true);
    expect(annotated.computedTotals.netPay).toBeCloseTo(7429.9, 1);
    // CZTE means FITW is zero on this LES.
    const fitw = annotated.annotated.deductions.find((d) => d.code === "FITW");
    expect(fitw?.amount).toBe(0);
    // FSA fires the "confirm 30+ day separation" FYI — the headline scenario for this sample.
    const fsa = annotated.annotated.entitlements.find((e) => e.code === "FSA");
    expect(fsa?.anomalies.some((a) => a.ruleId === "fsa-without-deployment")).toBe(true);
    // HFP/IDP is recognized as tax-free under CZTE.
    const hfp = annotated.annotated.entitlements.find((e) => e.code === "HFP/IDP");
    expect(hfp?.taxable).toBe(false);
  });

  it("E-7 predatory-allotment sample reconciles and trips every red-flag rule", () => {
    const parsed = parseLesText(SAMPLE_LES_E7_PREDATORY_ALLOTMENT.text);
    const annotated = annotateLes(parsed, {
      hasDependents: SAMPLE_LES_E7_PREDATORY_ALLOTMENT.hasDependents,
      payGrade: SAMPLE_LES_E7_PREDATORY_ALLOTMENT.payGrade,
      predatoryLenders: ["ACE CASH EXPRESS", "TITLEMAX"],
    });
    expect(parsed.meta.payGrade).toBe("E-7");
    expect(annotated.reconciliation.matches).toBe(true);
    expect(annotated.computedTotals.netPay).toBeCloseTo(5377.03, 1);

    const ace = annotated.annotated.allotments.find((a) => /ACE/.test(a.rawLabel));
    expect(ace?.anomalies.some((a) => a.ruleId === "predatory-allotment")).toBe(true);

    const sgli = annotated.annotated.deductions.find((d) => d.code === "SGLI");
    expect(sgli?.anomalies.some((a) => a.ruleId === "sgli-over-25")).toBe(true);

    const tsp = annotated.annotated.deductions.find((d) => d.code === "TSP");
    expect(tsp?.anomalies.some((a) => a.ruleId === "tsp-zero-contribution")).toBe(true);

    const adv = annotated.annotated.deductions.find((d) => d.code === "ADV PAY");
    expect(adv?.anomalies.some((a) => a.ruleId === "advance-pay-deduction")).toBe(true);

    const debt = annotated.annotated.deductions.find((d) => d.code === "DEBT");
    expect(debt?.anomalies.some((a) => a.ruleId === "dfas-debt")).toBe(true);
  });

  it("E-4 missing-BAH sample reconciles and trips the global missing-bah anomaly", () => {
    const parsed = parseLesText(SAMPLE_LES_E4_NO_BAH.text);
    const annotated = annotateLes(parsed, {
      hasDependents: SAMPLE_LES_E4_NO_BAH.hasDependents,
      payGrade: SAMPLE_LES_E4_NO_BAH.payGrade,
    });
    expect(parsed.meta.payGrade).toBe("E-4");
    // The headline scenario: dependents are claimed but no BAH line is present.
    expect(SAMPLE_LES_E4_NO_BAH.hasDependents).toBe(true);
    expect(parsed.entitlements.some((e) => /\bBAH/i.test(e.code))).toBe(false);
    expect(annotated.reconciliation.matches).toBe(true);
    expect(annotated.computedTotals.netPay).toBeCloseTo(2425.02, 1);
    expect(annotated.globalAnomalies.some((a) => a.ruleId === "missing-bah")).toBe(true);
  });

  it("every fixture exposes at least one anomalyHighlight badge", () => {
    for (const fixture of SAMPLE_LES_FIXTURES) {
      expect(fixture.anomalyHighlights.length).toBeGreaterThan(0);
      for (const highlight of fixture.anomalyHighlights) {
        expect(highlight.trim().length).toBeGreaterThan(0);
      }
    }
  });

  it("each fixture's anomalyHighlights match the anomalies it actually trips", () => {
    // Map every highlight badge to the concrete anomaly rule IDs we expect it
    // to advertise. Keep this aligned with the badges shown in the picker so
    // we don't ship a fixture whose label promises something the engine no
    // longer detects.
    const HIGHLIGHT_RULE_IDS: Record<string, string[]> = {
      "Missing BAH": ["missing-bah"],
      "Use-or-lose leave": ["leave-use-or-lose"],
      "Predatory allotment": ["predatory-allotment"],
      "Zero TSP": ["tsp-zero-contribution"],
      "DFAS debt": ["dfas-debt"],
      FSA: ["fsa-without-deployment"],
    };

    for (const fixture of SAMPLE_LES_FIXTURES) {
      const parsed = parseLesText(fixture.text);
      const annotated = annotateLes(parsed, {
        hasDependents: fixture.hasDependents,
        payGrade: fixture.payGrade,
        predatoryLenders: PREDATORY,
      });
      const trippedRuleIds = new Set<string>([
        ...annotated.globalAnomalies.map((a) => a.ruleId),
        ...annotated.annotated.entitlements.flatMap((i) => i.anomalies.map((a) => a.ruleId)),
        ...annotated.annotated.deductions.flatMap((i) => i.anomalies.map((a) => a.ruleId)),
        ...annotated.annotated.allotments.flatMap((i) => i.anomalies.map((a) => a.ruleId)),
      ]);

      // The clean fixture should advertise no anomaly badges and trip none.
      if (fixture.anomalyHighlights.includes("Clean / no anomalies")) {
        expect(fixture.anomalyHighlights).toEqual(["Clean / no anomalies"]);
        expect(annotated.anomalyCount).toBe(0);
        continue;
      }

      // Every other fixture should actually trip at least one anomaly rule
      // (otherwise the badges are lying to the user).
      expect(annotated.anomalyCount).toBeGreaterThan(0);

      for (const highlight of fixture.anomalyHighlights) {
        // Highlights with a known rule mapping must trip at least one of
        // those rules. Highlights without a mapping (e.g. "CZTE", "HFP / IDP")
        // are explanatory tags rather than anomaly promises and are skipped.
        const expectedRuleIds = HIGHLIGHT_RULE_IDS[highlight];
        if (!expectedRuleIds) continue;
        const tripped = expectedRuleIds.some((id) => trippedRuleIds.has(id));
        expect(
          tripped,
          `Fixture "${fixture.id}" advertises "${highlight}" but did not trip any of ${expectedRuleIds.join(", ")}`,
        ).toBe(true);
      }
    }
  });

  it("O-5 leave-overage sample reconciles and trips the leave-use-or-lose anomaly", () => {
    const parsed = parseLesText(SAMPLE_LES_O5_LEAVE_OVERAGE.text);
    const annotated = annotateLes(parsed, {
      hasDependents: SAMPLE_LES_O5_LEAVE_OVERAGE.hasDependents,
      payGrade: SAMPLE_LES_O5_LEAVE_OVERAGE.payGrade,
    });
    expect(parsed.meta.payGrade).toBe("O-5");
    expect(parsed.entitlements.map((e) => e.code)).toEqual(
      expect.arrayContaining(["BASE PAY", "BAH", "BAS"]),
    );
    expect(annotated.reconciliation.matches).toBe(true);
    expect(annotated.computedTotals.netPay).toBeCloseTo(7267.49, 1);
    // CR BAL is above the 60-day cap, fires the headline use-or-lose warning.
    expect(parsed.leave.crBal).toBeGreaterThan(60);
    expect(annotated.globalAnomalies.some((a) => a.ruleId === "leave-use-or-lose")).toBe(true);
  });
});

describe("parseLesText - empty", () => {
  it("returns warnings on empty input", () => {
    const parsed = parseLesText("");
    expect(parsed.warnings.length).toBeGreaterThan(0);
  });
});

describe("annotateLes - snapshot of full annotated payload", () => {
  it("matches stable annotated structure for E-5 basic LES", () => {
    const parsed = parseLesText(FIXTURE_E5_BASIC);
    const annotated = annotateLes(parsed, { hasDependents: true });

    // Snapshot a stable subset (drop volatile fields like dictionary descriptions
    // that may evolve and aren't part of the annotation contract).
    const snapshot = {
      computedTotals: annotated.computedTotals,
      reconciliation: annotated.reconciliation,
      anomalyCount: annotated.anomalyCount,
      annotated: {
        entitlements: annotated.annotated.entitlements.map((i) => ({
          code: i.code,
          amount: i.amount,
          taxable: i.taxable,
          anomalies: i.anomalies.map((a) => a.ruleId),
        })),
        deductions: annotated.annotated.deductions.map((i) => ({
          code: i.code,
          amount: i.amount,
          taxable: i.taxable,
          anomalies: i.anomalies.map((a) => a.ruleId),
        })),
        allotments: annotated.annotated.allotments.map((i) => ({
          code: i.code,
          amount: i.amount,
          anomalies: i.anomalies.map((a) => a.ruleId),
        })),
      },
      globalAnomalyRuleIds: annotated.globalAnomalies.map((a) => a.ruleId).sort(),
    };
    expect(snapshot).toMatchSnapshot();
  });
});
