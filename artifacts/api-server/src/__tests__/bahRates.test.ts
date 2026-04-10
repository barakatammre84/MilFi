import { describe, it, expect } from "vitest";
import { BAH_RATES, getBahRate, STATIONS } from "../lib/militaryData";

describe("BAH Rate Lookups", () => {
  it("returns correct rate for E-5 with dependents at Fort Liberty (28307)", () => {
    expect(getBahRate("28307", "E-5", true)).toBe(1413);
  });

  it("returns correct rate for E-5 without dependents at Fort Liberty (28307)", () => {
    expect(getBahRate("28307", "E-5", false)).toBe(1119);
  });

  it("returns correct rate for O-3 with dependents at Camp Pendleton (92055)", () => {
    expect(getBahRate("92055", "O-3", true)).toBe(2928);
  });

  it("returns correct rate for O-3 without dependents at Camp Pendleton (92055)", () => {
    expect(getBahRate("92055", "O-3", false)).toBe(2385);
  });

  it("returns correct rate for E-1 at Fort Cavazos (76544) with dependents", () => {
    expect(getBahRate("76544", "E-1", true)).toBe(1089);
  });

  it("returns correct rate for E-1 at Fort Cavazos (76544) without dependents", () => {
    expect(getBahRate("76544", "E-1", false)).toBe(840);
  });

  it("returns correct rate for O-6 at JBLM (98433) with dependents", () => {
    expect(getBahRate("98433", "O-6", true)).toBe(2757);
  });

  it("returns correct rate for W-3 at Fort Carson (80913) without dependents", () => {
    expect(getBahRate("80913", "W-3", false)).toBe(1662);
  });

  it("returns correct rate for E-9 at Pearl Harbor (96860) with dependents", () => {
    expect(getBahRate("96860", "E-9", true)).toBe(3660);
  });

  it("returns correct rate for O-5 at Norfolk (23511) without dependents", () => {
    expect(getBahRate("23511", "O-5", false)).toBe(1944);
  });

  it("returns correct rate for W-5 at Fort Drum (13602) with dependents", () => {
    expect(getBahRate("13602", "W-5", true)).toBe(1959);
  });

  it("returns 0 for unknown ZIP code", () => {
    expect(getBahRate("00000", "E-5", true)).toBe(0);
  });

  it("returns 0 for invalid pay grade at valid ZIP", () => {
    expect(getBahRate("28307", "X-1", true)).toBe(0);
  });

  it("with dependents rate is always >= without dependents rate", () => {
    for (const [zip, grades] of Object.entries(BAH_RATES)) {
      for (const [grade, rates] of Object.entries(grades)) {
        expect(rates.withDependents).toBeGreaterThanOrEqual(
          rates.withoutDependents
        );
      }
    }
  });
});

describe("STATIONS data", () => {
  it("has entries for major installations", () => {
    const names = STATIONS.map((s) => s.name);
    expect(names).toContain("Fort Liberty");
    expect(names).toContain("Camp Pendleton");
    expect(names).toContain("Norfolk Naval Station");
    expect(names).toContain("Joint Base Lewis-McChord");
    expect(names).toContain("Schofield Barracks");
  });

  it("each station has a valid ZIP code", () => {
    STATIONS.forEach((s) => {
      expect(s.zipCode).toMatch(/^\d{5}$/);
    });
  });

  it("overseas stations are included", () => {
    const overseas = STATIONS.filter(
      (s) => s.state === "HI" || s.state === "AK" || s.state === "GU" || s.state === "AP"
    );
    expect(overseas.length).toBeGreaterThanOrEqual(3);
  });

  it("most station ZIP codes have BAH rate entries", () => {
    const withRates = STATIONS.filter((s) => BAH_RATES[s.zipCode] !== undefined);
    expect(withRates.length).toBeGreaterThan(STATIONS.length * 0.5);
  });

  it("major CONUS stations have BAH rate entries", () => {
    const majorZips = ["28307", "76544", "98433", "80913", "92055", "23511", "32212"];
    majorZips.forEach((zip) => {
      expect(BAH_RATES[zip]).toBeDefined();
    });
  });
});
