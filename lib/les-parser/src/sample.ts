// Sample LES fixtures for the "Try with sample LES" demo. All numbers reconcile
// against the 2024 pay tables in artifacts/api-server/src/lib/militaryData.ts:
//  - BASE PAY matches the BASE_PAY_TABLE for that grade × years-of-service.
//  - BAS uses BAS_RATES (enlisted 452.56 / officer 311.68).
//  - BAH matches a real station ZIP rate from BAH_RATES at the documented YOS.

export interface SampleLesFixture {
  id: string;
  label: string;
  description: string;
  text: string;
  hasDependents: boolean;
  payGrade: string;
  /**
   * Short, human-readable badges summarizing the headline anomalies (or lack
   * thereof) this fixture is designed to trip. Surfaced in the sample picker
   * so users can scan what each demo will reveal before they pick it.
   */
  anomalyHighlights: string[];
}

export const SAMPLE_LES_E5_ARMY: SampleLesFixture = {
  id: "e5-army-fort-liberty",
  label: "E-5 · Fort Liberty (clean LES)",
  description:
    "Sergeant (E-5), 6 years of service, married, stationed at Fort Liberty, NC. Contributing 5% to TSP with standard $500K SGLI coverage. Reconciles cleanly with no anomalies.",
  hasDependents: true,
  payGrade: "E-5",
  anomalyHighlights: ["Clean / no anomalies"],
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

export const SAMPLE_LES_O3_DEPLOYED_CZTE: SampleLesFixture = {
  id: "o3-deployed-czte",
  label: "O-3 · Deployed CZTE (combat zone)",
  description:
    "Captain (O-3), 8 years, family at Joint Base Elmendorf-Richardson (Anchorage), forward-deployed in a designated combat zone. Base pay tax-free under CZTE; receives Hostile Fire / Imminent Danger Pay and Family Separation Allowance.",
  hasDependents: true,
  payGrade: "O-3",
  anomalyHighlights: ["CZTE", "HFP / IDP", "FSA"],
  text: `NAME: SAMPLE OFFICER B     GRADE: O-3     YRS SVC: 08     BRANCH OF SVC: USAF
PERIOD: 04/30/2026

ENTITLEMENTS              DEDUCTIONS               ALLOTMENTS
BASE PAY    7121.10       FITW           0.00      MORTGAGE     1850.00
BAH         2655.00       FICA-SS      441.51
BAS          311.68       FICA-MED     103.26
HFP/IDP      225.00       SGLI          25.00
FSA          250.00       TSGLI          1.00
                          TSP          712.11

SUMMARY
+TOT ENT 10562.78  -TOT DED 1282.88  -TOT ALMT 1850.00  =NET PAY 7429.90

LEAVE
BF BAL  32.0   ERND 2.5   USED 0.0   CR BAL 34.5   ETS BAL 60.0
`,
};

export const SAMPLE_LES_E7_PREDATORY_ALLOTMENT: SampleLesFixture = {
  id: "e7-predatory-allotment",
  label: "E-7 · Predatory allotment (red flags)",
  description:
    "Master Sergeant (E-7), 14 years, MacDill AFB, married. Carries an ACE Cash Express allotment, zero TSP contribution, an open advance-pay repayment, and a DFAS debt — every red flag the decoder catches in one LES.",
  hasDependents: true,
  payGrade: "E-7",
  anomalyHighlights: ["Predatory allotment", "Zero TSP", "DFAS debt"],
  text: `NAME: SAMPLE NCO C         GRADE: E-7     YRS SVC: 14     BRANCH OF SVC: USAF
PERIOD: 04/30/2026

ENTITLEMENTS              DEDUCTIONS               ALLOTMENTS
BASE PAY    5095.80       FITW         611.50      ACE CASH EXPRESS  450.00
BAH         1944.00       FICA-SS      315.94      DISCRETIONARY     200.00
BAS          452.56       FICA-MED      73.89
                          SGLI          29.00
                          TSP            0.00
                          ADV PAY      350.00
                          DEBT          85.00

SUMMARY
+TOT ENT 7492.36  -TOT DED 1465.33  -TOT ALMT 650.00  =NET PAY 5377.03

LEAVE
BF BAL  22.5   ERND 2.5   USED 0.0   CR BAL 25.0   ETS BAL 38.0
`,
};

export const SAMPLE_LES_E4_NO_BAH: SampleLesFixture = {
  id: "e4-missing-bah",
  label: "E-4 · Missing BAH (with dependents)",
  description:
    "Specialist (E-4), 4 years of service, USMC at Camp Lejeune, married with two children claimed in DEERS — but the LES is missing the BAH line entirely. One of the most expensive single-line LES errors a junior enlisted member can have.",
  hasDependents: true,
  payGrade: "E-4",
  anomalyHighlights: ["Missing BAH"],
  text: `NAME: SAMPLE MARINE D      GRADE: E-4     YRS SVC: 04     BRANCH OF SVC: USMC
PERIOD: 04/30/2026

ENTITLEMENTS              DEDUCTIONS               ALLOTMENTS
BASE PAY    2893.50       FITW         280.00      DISCRETIONARY  250.00
BAS          452.56       FICA-SS      179.40
                          FICA-MED      41.96
                          SGLI          25.00
                          TSP          144.68

SUMMARY
+TOT ENT 3346.06  -TOT DED 671.04  -TOT ALMT 250.00  =NET PAY 2425.02

LEAVE
BF BAL  18.0   ERND 2.5   USED 0.0   CR BAL 20.5   ETS BAL 50.0
`,
};

export const SAMPLE_LES_O5_LEAVE_OVERAGE: SampleLesFixture = {
  id: "o5-leave-use-or-lose",
  label: "O-5 · Use-or-lose leave (FY end)",
  description:
    "Lieutenant Colonel (O-5), 18 years, family at Joint Base Andrews, approaching the end of the fiscal year with a leave balance above the 60-day cap. Anything not taken by Sep 30 is forfeited unless covered by Special Leave Accrual.",
  hasDependents: true,
  payGrade: "O-5",
  anomalyHighlights: ["Use-or-lose leave"],
  text: `NAME: SAMPLE OFFICER E     GRADE: O-5     YRS SVC: 18     BRANCH OF SVC: USAF
PERIOD: 09/30/2026

ENTITLEMENTS              DEDUCTIONS               ALLOTMENTS
BASE PAY   10596.00       FITW        1500.00      MORTGAGE     2200.00
BAH         1956.00       FICA-SS      656.95
BAS          311.68       FICA-MED     153.64
                          SGLI          25.00
                          TSGLI          1.00
                          TSP         1059.60

SUMMARY
+TOT ENT 12863.68  -TOT DED 3396.19  -TOT ALMT 2200.00  =NET PAY 7267.49

LEAVE
BF BAL  65.0   ERND 2.5   USED 0.0   CR BAL 67.5   ETS BAL 80.0   USELOSE 7.5
`,
};

/** All sample fixtures shipped with the parser. */
export const SAMPLE_LES_FIXTURES: SampleLesFixture[] = [
  SAMPLE_LES_E5_ARMY,
  SAMPLE_LES_O3_DEPLOYED_CZTE,
  SAMPLE_LES_E7_PREDATORY_ALLOTMENT,
  SAMPLE_LES_E4_NO_BAH,
  SAMPLE_LES_O5_LEAVE_OVERAGE,
];
