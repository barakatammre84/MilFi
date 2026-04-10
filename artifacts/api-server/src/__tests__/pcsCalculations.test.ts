import { describe, it, expect } from "vitest";
import {
  calculateTravelDays,
  calculateMaltReimbursement,
  getDistance,
  MALT_RATE_PER_MILE,
} from "@web/lib/dtod-data";
import {
  calculatePCS,
  DLA_RATES,
  WEIGHT_ALLOWANCES,
  TLE_RATE_PER_DAY,
  PER_DIEM_CONUS,
} from "@web/lib/pcs-calculator";

describe("Travel Days Calculation", () => {
  it("returns 1 day for 0 miles", () => {
    expect(calculateTravelDays(0)).toBe(1);
  });

  it("returns 1 day for negative distance", () => {
    expect(calculateTravelDays(-100)).toBe(1);
  });

  it("returns 1 day for 350 miles (no extra day)", () => {
    expect(calculateTravelDays(350)).toBe(1);
  });

  it("returns 2 days for 351 miles (extra base day)", () => {
    expect(calculateTravelDays(351)).toBe(2);
  });

  it("returns 3 days for 401 miles (2 base + 1 extra)", () => {
    expect(calculateTravelDays(401)).toBe(3);
  });

  it("returns correct days for 1216 miles (Fort Liberty to Fort Cavazos)", () => {
    const baseDays = Math.ceil(1216 / 350);
    const extraDay = 1216 > 400 ? 1 : 0;
    expect(calculateTravelDays(1216)).toBe(baseDays + extraDay);
  });

  it("returns correct days for 2841 miles (Fort Liberty to JBLM)", () => {
    const baseDays = Math.ceil(2841 / 350);
    expect(calculateTravelDays(2841)).toBe(baseDays + 1);
  });
});

describe("DTOD Distance Lookups", () => {
  it("returns correct distance Fort Liberty to Fort Cavazos", () => {
    expect(getDistance("28307", "76544")).toBe(1216);
  });

  it("returns correct distance Fort Liberty to JBLM", () => {
    expect(getDistance("28307", "98433")).toBe(2841);
  });

  it("returns distance in both directions (symmetric)", () => {
    expect(getDistance("28307", "76544")).toBe(getDistance("76544", "28307"));
  });

  it("returns 0 for same ZIP", () => {
    expect(getDistance("28307", "28307")).toBe(0);
  });

  it("returns null for unknown ZIP pair", () => {
    expect(getDistance("00001", "00002")).toBeNull();
  });
});

describe("DLA Calculations", () => {
  it("returns correct DLA for E-5 with dependents", () => {
    const result = calculatePCS("E-5", true, 5000, 1000, 5, 4);
    expect(result.dla).toBe(2836.14);
  });

  it("returns correct DLA for E-5 without dependents", () => {
    const result = calculatePCS("E-5", false, 5000, 1000, 5, 4);
    expect(result.dla).toBe(2200.50);
  });

  it("returns correct DLA for O-6 with dependents", () => {
    const result = calculatePCS("O-6", true, 10000, 1000, 5, 4);
    expect(result.dla).toBe(3548.40);
  });

  it("returns correct DLA for W-3 without dependents", () => {
    const result = calculatePCS("W-3", false, 10000, 1000, 5, 4);
    expect(result.dla).toBe(2688.30);
  });

  it("DLA with dependents is always greater than without", () => {
    Object.entries(DLA_RATES).forEach(([grade, rates]) => {
      expect(rates.withDep).toBeGreaterThan(rates.withoutDep);
    });
  });
});

describe("MALT Calculations", () => {
  it("calculates correct MALT for single member", () => {
    const result = calculatePCS("E-5", false, 5000, 1000, 5, 4);
    expect(result.maltReimbursement).toBe(1000 * MALT_RATE_PER_MILE);
  });

  it("doubles MALT for member with dependents", () => {
    const result = calculatePCS("E-5", true, 5000, 1000, 5, 4);
    expect(result.maltReimbursement).toBe(1000 * MALT_RATE_PER_MILE * 2);
  });

  it("calculateMaltReimbursement utility matches", () => {
    const utilResult = calculateMaltReimbursement(1000, false);
    expect(utilResult).toBe(1000 * MALT_RATE_PER_MILE);
    const utilWithDep = calculateMaltReimbursement(1000, true);
    expect(utilWithDep).toBe(1000 * MALT_RATE_PER_MILE * 2);
  });

  it("calculates MALT for 2841 miles (cross-country)", () => {
    const result = calculatePCS("E-5", false, 5000, 2841, 5, 9);
    expect(result.maltReimbursement).toBeCloseTo(2841 * MALT_RATE_PER_MILE, 2);
  });
});

describe("TLE Calculations", () => {
  it("calculates TLE at rate per day for 5 days", () => {
    const result = calculatePCS("E-5", false, 5000, 1000, 5, 4);
    expect(result.tle).toBe(TLE_RATE_PER_DAY * 5);
  });

  it("caps TLE at 10 days", () => {
    const result = calculatePCS("E-5", false, 5000, 1000, 15, 4);
    expect(result.tle).toBe(TLE_RATE_PER_DAY * 10);
  });

  it("handles 0 TLE days", () => {
    const result = calculatePCS("E-5", false, 5000, 1000, 0, 4);
    expect(result.tle).toBe(0);
  });
});

describe("Per Diem Calculations", () => {
  it("calculates per diem at CONUS rate per day", () => {
    const result = calculatePCS("E-5", false, 5000, 1000, 5, 4);
    expect(result.perDiem).toBe(PER_DIEM_CONUS * 4);
    expect(result.perDiemDays).toBe(4);
  });
});

describe("PPM/DITY Calculations", () => {
  it("calculates PPM reimbursement at 95% of rate", () => {
    const result = calculatePCS("E-5", false, 5000, 1000, 5, 4);
    const expected = 5000 * 1000 * 0.00045 * 0.95;
    expect(result.ppmReimbursement).toBeCloseTo(expected, 2);
  });

  it("caps weight at allowance for grade", () => {
    const result = calculatePCS("E-1", false, 8000, 1000, 5, 4);
    expect(result.estimatedWeight).toBe(5000);
    expect(result.weightAllowance).toBe(5000);
  });

  it("uses actual weight when under allowance", () => {
    const result = calculatePCS("O-6", false, 10000, 1000, 5, 4);
    expect(result.estimatedWeight).toBe(10000);
    expect(result.weightAllowance).toBe(18000);
  });

  it("weight allowance is correct for each grade", () => {
    expect(WEIGHT_ALLOWANCES["E-1"]).toBe(5000);
    expect(WEIGHT_ALLOWANCES["E-5"]).toBe(7000);
    expect(WEIGHT_ALLOWANCES["E-9"]).toBe(13000);
    expect(WEIGHT_ALLOWANCES["O-6"]).toBe(18000);
    expect(WEIGHT_ALLOWANCES["W-5"]).toBe(16000);
  });
});

describe("Total PCS Estimate", () => {
  it("total equals sum of all components", () => {
    const result = calculatePCS("E-5", true, 5000, 1000, 5, 4);
    const expectedTotal = result.dla + result.tle + result.perDiem + result.maltReimbursement + result.ppmReimbursement;
    expect(result.totalEstimate).toBeCloseTo(expectedTotal, 2);
  });

  it("E-5 Fort Liberty to Fort Cavazos scenario (1216 mi, with dep)", () => {
    const travelDays = calculateTravelDays(1216);
    const result = calculatePCS("E-5", true, 5000, 1216, 5, travelDays);
    expect(result.dla).toBe(2836.14);
    expect(result.tle).toBe(TLE_RATE_PER_DAY * 5);
    expect(result.maltReimbursement).toBeCloseTo(1216 * MALT_RATE_PER_MILE * 2, 2);
    expect(result.perDiem).toBe(PER_DIEM_CONUS * travelDays);
    expect(result.totalEstimate).toBeGreaterThan(0);
  });
});
