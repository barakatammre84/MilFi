// Representative LES paste fixtures.
// These mirror the column-stripped text that users typically paste from
// myPay PDFs after the PDF text-layer is extracted.

export const FIXTURE_E5_BASIC = `
NAME: SMITH JOHN A         GRADE: E-5     YRS SVC: 06     BRANCH OF SVC: ARMY
PERIOD: 04/30/2026

ENTITLEMENTS              DEDUCTIONS               ALLOTMENTS
BASE PAY    3057.30       FITW         458.59      DISCRETIONARY  500.00
BAH         1413.00       FICA-SS      189.55      CFC             20.00
BAS          452.56       FICA-MED      44.33
                          SGLI          25.00
                          TSGLI          1.00
                          TSP          152.86

SUMMARY
+TOT ENT 4922.86  -TOT DED 871.33  -TOT ALMT 520.00  =NET PAY 3531.53

LEAVE
BF BAL  15.0   ERND 2.5   USED 0.0   CR BAL 17.5   ETS BAL 45.0
`;

export const FIXTURE_O3_DEPLOYED_CZTE = `
NAME: DOE JANE M           GRADE: O-3     YRS SVC: 08     BRANCH OF SVC: USAF
PERIOD: 03/31/2026

ENTITLEMENTS              DEDUCTIONS               ALLOTMENTS
BASE PAY    7121.10       FITW         623.18      MORTGAGE      1850.00
BAH         2421.00       FICA-SS      441.51
BAS          311.68       FICA-MED     103.26
HFP/IDP      225.00       SGLI          25.00
FSA          250.00       TSP          712.11

SUMMARY
TOT ENT 10328.78  TOT DED 1905.06  TOT ALMT 1850.00  NET PAY 6573.72

LEAVE
BF BAL 28.0  ERND 2.5  USED 5.0  CR BAL 25.5  ETS BAL 60.0
`;

export const FIXTURE_E7_PREDATORY_ALMT = `
NAME: JOHNSON ROBERT       GRADE: E-7     YRS SVC: 14     BRANCH OF SVC: NAVY
PERIOD: 02/28/2026

ENTITLEMENTS              DEDUCTIONS               ALLOTMENTS
BASE PAY    5095.80       FITW         764.37      ACE CASH EXPRESS  450.00
BAH         1968.00       FICA-SS      315.94      DISCRETIONARY     200.00
BAS          452.56       FICA-MED      73.89
                          SGLI          29.00
                          TSP            0.00
                          ADV PAY      350.00
                          DEBT          85.00

SUMMARY
+TOT ENT 7516.36  -TOT DED 1618.20  -TOT ALMT 650.00  =NET PAY 5248.16

LEAVE
BF BAL 22.5  ERND 2.5  USED 0.0  CR BAL 25.0  ETS BAL 38.0
`;

export const FIXTURE_E4_NO_BAH_WITH_DEPS = `
NAME: GARCIA MARIA         GRADE: E-4     YRS SVC: 04     BRANCH OF SVC: USMC
PERIOD: 01/31/2026

ENTITLEMENTS              DEDUCTIONS               ALLOTMENTS
BASE PAY    2891.40       FITW         433.71      DISCRETIONARY  300.00
BAS          452.56       FICA-SS      179.27
                          FICA-MED      41.93
                          SGLI          25.00
                          TSP          144.57

SUMMARY
TOT ENT 3343.96   TOT DED 824.48   TOT ALMT 300.00   NET PAY 2219.48

LEAVE
BF BAL 30.0  ERND 2.5  USED 0.0  CR BAL 32.5  ETS BAL 48.0
`;

export const FIXTURE_O5_LEAVE_OVERAGE = `
NAME: MARTINEZ DAVID       GRADE: O-5     YRS SVC: 18     BRANCH OF SVC: USAF
PERIOD: 09/30/2026

ENTITLEMENTS              DEDUCTIONS               ALLOTMENTS
BASE PAY    10596.00      FITW        1589.40      DISCRETIONARY  1000.00
BAH          2634.00      FICA-SS      656.95
BAS           311.68      FICA-MED     153.64
                          SGLI          25.00
                          TSP         1059.60

SUMMARY
+TOT ENT 13541.68  -TOT DED 3484.59  -TOT ALMT 1000.00  =NET PAY 9057.09

LEAVE
BF BAL 65.0  ERND 2.5  USED 0.0  CR BAL 67.5  ETS BAL 80.0  USELOSE 7.5
`;

export const FIXTURE_FREEFORM_PASTE = `
ENTITLEMENTS:
  Base Pay 4500
  BAH 1700
  BAS 452.56

DEDUCTIONS:
  FITW 675
  Social Security 279
  Medicare 65.25
  TSP 225
`;
