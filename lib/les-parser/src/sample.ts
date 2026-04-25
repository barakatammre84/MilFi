// Sample LES fixtures for the "Try with sample LES" demo. Numbers reconcile
// against 2024 pay tables in artifacts/api-server/src/lib/militaryData.ts.

export interface SampleLesFixture {
  id: string;
  label: string;
  description: string;
  text: string;
  hasDependents: boolean;
}

export const SAMPLE_LES_E5_ARMY: SampleLesFixture = {
  id: "e5-army-fort-liberty",
  label: "E-5 · 6 years · Fort Liberty",
  description:
    "Sergeant (E-5), 6 years of service, married, stationed at Fort Liberty, NC. Contributing 5% to TSP with standard $500K SGLI coverage.",
  hasDependents: true,
  text: `NAME: SAMPLE SOLDIER A     GRADE: E-5     YRS SVC: 06     BRANCH OF SVC: ARMY
PERIOD: 04/30/2026

ENTITLEMENTS              DEDUCTIONS               ALLOTMENTS
BASE PAY    3390.90       FITW         254.32      SAVINGS         300.00
BAH         1413.00       FICA-SS      210.24
BAS          452.56       FICA-MED      49.17
                          SGLI          25.00
                          TSGLI          1.00
                          TSP          169.55

SUMMARY
+TOT ENT 5256.46  -TOT DED 709.28  -TOT ALMT 300.00  =NET PAY 4247.18

LEAVE
BF BAL  18.0   ERND 2.5   USED 0.0   CR BAL 20.5   ETS BAL 50.5
`,
};

/** All sample fixtures shipped with the parser. */
export const SAMPLE_LES_FIXTURES: SampleLesFixture[] = [SAMPLE_LES_E5_ARMY];
