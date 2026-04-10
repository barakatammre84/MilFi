export const MALT_RATE_PER_MILE = 0.205;

export interface Installation {
  name: string;
  zipCode: string;
  city: string;
  state: string;
  branch: string;
}

export const INSTALLATIONS: Record<string, Installation> = {
  "28307": { name: "Fort Liberty", zipCode: "28307", city: "Fayetteville", state: "NC", branch: "Army" },
  "76544": { name: "Fort Cavazos", zipCode: "76544", city: "Killeen", state: "TX", branch: "Army" },
  "98433": { name: "Joint Base Lewis-McChord", zipCode: "98433", city: "Tacoma", state: "WA", branch: "Army" },
  "42223": { name: "Fort Campbell", zipCode: "42223", city: "Clarksville", state: "TN", branch: "Army" },
  "31314": { name: "Fort Stewart", zipCode: "31314", city: "Hinesville", state: "GA", branch: "Army" },
  "31905": { name: "Fort Moore", zipCode: "31905", city: "Columbus", state: "GA", branch: "Army" },
  "13602": { name: "Fort Drum", zipCode: "13602", city: "Watertown", state: "NY", branch: "Army" },
  "80913": { name: "Fort Carson", zipCode: "80913", city: "Colorado Springs", state: "CO", branch: "Army" },
  "66442": { name: "Fort Riley", zipCode: "66442", city: "Junction City", state: "KS", branch: "Army" },
  "79916": { name: "Fort Bliss", zipCode: "79916", city: "El Paso", state: "TX", branch: "Army" },
  "30905": { name: "Fort Eisenhower", zipCode: "30905", city: "Augusta", state: "GA", branch: "Army" },
  "85613": { name: "Fort Huachuca", zipCode: "85613", city: "Sierra Vista", state: "AZ", branch: "Army" },
  "71459": { name: "Fort Johnson", zipCode: "71459", city: "Leesville", state: "LA", branch: "Army" },
  "36362": { name: "Fort Novosel", zipCode: "36362", city: "Daleville", state: "AL", branch: "Army" },
  "99703": { name: "Fort Wainwright", zipCode: "99703", city: "Fairbanks", state: "AK", branch: "Army" },
  "96857": { name: "Schofield Barracks", zipCode: "96857", city: "Wahiawa", state: "HI", branch: "Army" },
  "92310": { name: "Fort Irwin", zipCode: "92310", city: "Barstow", state: "CA", branch: "Army" },
  "73503": { name: "Fort Sill", zipCode: "73503", city: "Lawton", state: "OK", branch: "Army" },
  "00934": { name: "Fort Buchanan", zipCode: "00934", city: "San Juan", state: "PR", branch: "Army" },
  "92055": { name: "Camp Pendleton", zipCode: "92055", city: "Oceanside", state: "CA", branch: "Marines" },
  "28547": { name: "Camp Lejeune", zipCode: "28547", city: "Jacksonville", state: "NC", branch: "Marines" },
  "92145": { name: "MCAS Miramar", zipCode: "92145", city: "San Diego", state: "CA", branch: "Marines" },
  "22134": { name: "MCB Quantico", zipCode: "22134", city: "Quantico", state: "VA", branch: "Marines" },
  "28533": { name: "MCAS Cherry Point", zipCode: "28533", city: "Havelock", state: "NC", branch: "Marines" },
  "96373": { name: "MCB Camp Butler", zipCode: "96373", city: "Okinawa", state: "AP", branch: "Marines" },
  "92140": { name: "MCRD San Diego", zipCode: "92140", city: "San Diego", state: "CA", branch: "Marines" },
  "23511": { name: "Norfolk Naval Station", zipCode: "23511", city: "Norfolk", state: "VA", branch: "Navy" },
  "32212": { name: "NAS Jacksonville", zipCode: "32212", city: "Jacksonville", state: "FL", branch: "Navy" },
  "92136": { name: "Naval Base San Diego", zipCode: "92136", city: "San Diego", state: "CA", branch: "Navy" },
  "96860": { name: "Joint Base Pearl Harbor-Hickam", zipCode: "96860", city: "Honolulu", state: "HI", branch: "Navy" },
  "32508": { name: "NAS Pensacola", zipCode: "32508", city: "Pensacola", state: "FL", branch: "Navy" },
  "60088": { name: "Naval Station Great Lakes", zipCode: "60088", city: "North Chicago", state: "IL", branch: "Navy" },
  "32228": { name: "Naval Station Mayport", zipCode: "32228", city: "Jacksonville", state: "FL", branch: "Navy" },
  "98315": { name: "Naval Base Kitsap", zipCode: "98315", city: "Silverdale", state: "WA", branch: "Navy" },
  "02841": { name: "Naval Station Newport", zipCode: "02841", city: "Newport", state: "RI", branch: "Navy" },
  "23460": { name: "NAS Oceana", zipCode: "23460", city: "Virginia Beach", state: "VA", branch: "Navy" },
  "96540": { name: "Naval Base Guam", zipCode: "96540", city: "Santa Rita", state: "GU", branch: "Navy" },
  "20762": { name: "Joint Base Andrews", zipCode: "20762", city: "Camp Springs", state: "MD", branch: "Air Force" },
  "45433": { name: "Wright-Patterson AFB", zipCode: "45433", city: "Dayton", state: "OH", branch: "Air Force" },
  "32542": { name: "Eglin AFB", zipCode: "32542", city: "Valparaiso", state: "FL", branch: "Air Force" },
  "94535": { name: "Travis AFB", zipCode: "94535", city: "Fairfield", state: "CA", branch: "Air Force" },
  "78236": { name: "Lackland AFB", zipCode: "78236", city: "San Antonio", state: "TX", branch: "Air Force" },
  "33621": { name: "MacDill AFB", zipCode: "33621", city: "Tampa", state: "FL", branch: "Air Force" },
  "99506": { name: "Joint Base Elmendorf-Richardson", zipCode: "99506", city: "Anchorage", state: "AK", branch: "Air Force" },
  "73145": { name: "Tinker AFB", zipCode: "73145", city: "Oklahoma City", state: "OK", branch: "Air Force" },
  "84056": { name: "Hill AFB", zipCode: "84056", city: "Ogden", state: "UT", branch: "Air Force" },
  "78148": { name: "Joint Base San Antonio-Randolph", zipCode: "78148", city: "Universal City", state: "TX", branch: "Air Force" },
  "89191": { name: "Nellis AFB", zipCode: "89191", city: "Las Vegas", state: "NV", branch: "Air Force" },
  "68113": { name: "Offutt AFB", zipCode: "68113", city: "Bellevue", state: "NE", branch: "Air Force" },
  "23665": { name: "Joint Base Langley-Eustis", zipCode: "23665", city: "Hampton", state: "VA", branch: "Air Force" },
  "31098": { name: "Robins AFB", zipCode: "31098", city: "Warner Robins", state: "GA", branch: "Air Force" },
  "32544": { name: "Hurlburt Field", zipCode: "32544", city: "Mary Esther", state: "FL", branch: "Air Force" },
  "80914": { name: "Peterson SFB", zipCode: "80914", city: "Colorado Springs", state: "CO", branch: "Space Force" },
  "80011": { name: "Buckley SFB", zipCode: "80011", city: "Aurora", state: "CO", branch: "Space Force" },
  "32925": { name: "Patrick SFB", zipCode: "32925", city: "Cocoa Beach", state: "FL", branch: "Space Force" },
  "93437": { name: "Vandenberg SFB", zipCode: "93437", city: "Lompoc", state: "CA", branch: "Space Force" },
  "27909": { name: "USCG Base Elizabeth City", zipCode: "27909", city: "Elizabeth City", state: "NC", branch: "Coast Guard" },
  "08204": { name: "USCG Training Center Cape May", zipCode: "08204", city: "Cape May", state: "NJ", branch: "Coast Guard" },
};

export function getInstallationName(zipCode: string): string | null {
  return INSTALLATIONS[zipCode]?.name ?? null;
}

export function getInstallationsSorted(): Installation[] {
  return Object.values(INSTALLATIONS).sort((a, b) => a.name.localeCompare(b.name));
}

export const DTOD_DISTANCES: Record<string, Record<string, number>> = {
  "28307": {
    "76544": 1216, "98433": 2841, "42223": 569, "31314": 392,
    "31905": 442, "13602": 816, "80913": 1635, "66442": 1178,
    "79916": 1812, "28547": 121, "92055": 2545, "92145": 2530,
    "22134": 310, "23511": 260, "32212": 477, "92136": 2530,
    "96860": 4870, "32508": 637, "60088": 780, "20762": 345,
    "45433": 537, "32542": 638, "94535": 2766, "78236": 1240,
    "33621": 583, "99506": 4370, "80914": 1632, "80011": 1575,
    "27909": 175, "30905": 354, "71459": 858, "36362": 530,
    "73503": 1170, "28533": 138, "23460": 272, "32228": 482,
    "23665": 287, "31098": 404, "73145": 1130,
  },
  "76544": {
    "98433": 2130, "42223": 810, "31314": 1010, "31905": 980,
    "13602": 1740, "80913": 780, "66442": 540, "79916": 570,
    "28547": 1220, "92055": 1380, "92145": 1370, "22134": 1380,
    "23511": 1350, "32212": 1070, "92136": 1370, "96860": 3780,
    "32508": 870, "60088": 1060, "20762": 1390, "45433": 1110,
    "32542": 880, "94535": 1750, "78236": 160, "33621": 1010,
    "99506": 4100, "80914": 770, "80011": 720, "30905": 970,
    "71459": 390, "36362": 820, "73503": 260, "28533": 1230,
    "85613": 860, "73145": 280, "78148": 155, "89191": 1240,
    "68113": 740, "84056": 1120,
  },
  "98433": {
    "42223": 2350, "31314": 2700, "31905": 2640, "13602": 2780,
    "80913": 1360, "66442": 1790, "79916": 1780, "92055": 1200,
    "92145": 1210, "22134": 2770, "23511": 2790, "32212": 2690,
    "92136": 1210, "96860": 2680, "32508": 2520, "60088": 2060,
    "20762": 2780, "45433": 2370, "94535": 810, "78236": 2130,
    "99506": 2360, "80914": 1350, "80011": 1310,
    "98315": 70, "84056": 830, "89191": 1060,
  },
  "42223": {
    "31314": 448, "31905": 364, "13602": 1020, "80913": 1130,
    "66442": 660, "79916": 1320, "28547": 620, "92055": 2060,
    "22134": 635, "23511": 600, "32212": 560, "92136": 2060,
    "96860": 4380, "32508": 350, "60088": 440, "20762": 650,
    "45433": 260, "32542": 370, "78236": 800, "33621": 520,
    "80914": 1120, "80011": 1065, "30905": 374, "71459": 520,
    "36362": 270, "73503": 680, "73145": 640,
  },
  "80913": {
    "31314": 1570, "31905": 1450, "13602": 2010, "66442": 530,
    "79916": 585, "92055": 930, "92145": 920, "22134": 1720,
    "23511": 1730, "32212": 1530, "92136": 920, "96860": 3440,
    "32508": 1310, "60088": 1050, "20762": 1730, "45433": 1330,
    "32542": 1330, "94535": 1210, "78236": 780, "33621": 1470,
    "99506": 3310, "80914": 8, "80011": 70, "84056": 530,
    "89191": 760, "68113": 600, "73503": 520, "73145": 570,
    "93437": 1010, "85613": 590,
  },
  "66442": {
    "31314": 1110, "31905": 1030, "13602": 1490, "79916": 880,
    "92055": 1530, "22134": 1210, "23511": 1220, "32212": 1070,
    "92136": 1530, "96860": 3900, "32508": 880, "60088": 540,
    "20762": 1230, "45433": 760, "32542": 890, "78236": 550,
    "33621": 1060, "80914": 540, "80011": 500, "73503": 340,
    "73145": 300, "68113": 200, "84056": 850,
  },
  "79916": {
    "31314": 1560, "31905": 1430, "13602": 2280, "92055": 790,
    "92145": 780, "22134": 1880, "23511": 1860, "32212": 1510,
    "92136": 780, "96860": 3850, "32508": 1200, "60088": 1460,
    "20762": 1890, "45433": 1570, "32542": 1220, "94535": 1370,
    "78236": 550, "33621": 1480, "80914": 585, "80011": 640,
    "85613": 300, "89191": 660, "73503": 300,
  },
  "92055": {
    "92145": 35, "22134": 2550, "23511": 2520, "32212": 2260,
    "92136": 30, "96860": 2600, "32508": 2130, "60088": 2100,
    "20762": 2570, "94535": 530, "78236": 1370, "33621": 2330,
    "92310": 150, "93437": 230, "89191": 280,
    "85613": 420,
  },
  "23511": {
    "32212": 610, "92136": 2540, "96860": 4820, "32508": 790,
    "60088": 870, "20762": 195, "45433": 570, "32542": 790,
    "22134": 180, "78236": 1530, "33621": 750, "23460": 18,
    "23665": 25, "28547": 250, "28533": 260, "31314": 530,
    "02841": 510, "32228": 620,
  },
  "32212": {
    "92136": 2280, "96860": 4600, "32508": 360, "60088": 990,
    "20762": 680, "45433": 780, "32542": 360, "78236": 1050,
    "33621": 220, "32228": 20, "28547": 470, "31314": 260,
    "30905": 310, "36362": 370, "31905": 340,
  },
  "22134": {
    "92136": 2550, "96860": 4800, "32508": 870, "60088": 790,
    "20762": 30, "45433": 500, "32542": 870, "78236": 1460,
    "33621": 850, "23665": 180, "23460": 195, "28547": 340,
    "31314": 590, "02841": 430,
  },
  "20762": {
    "92136": 2580, "96860": 4830, "32508": 900, "60088": 800,
    "45433": 510, "32542": 900, "78236": 1490, "33621": 880,
    "23665": 195, "23460": 210, "13602": 450, "02841": 420,
    "31314": 620, "28547": 370,
  },
  "78236": {
    "92136": 1370, "96860": 3700, "32508": 650, "60088": 1080,
    "45433": 1200, "32542": 660, "94535": 1750, "33621": 930,
    "73503": 290, "73145": 310, "78148": 18, "89191": 1220,
    "71459": 340, "85613": 850,
  },
  "94535": {
    "92136": 540, "96860": 2400, "60088": 2100, "92055": 530,
    "92145": 530, "89191": 560, "93437": 280, "92310": 380,
    "98315": 820, "84056": 680,
  },
  "33621": {
    "92136": 2340, "96860": 4540, "32508": 460, "60088": 1070,
    "45433": 880, "32542": 480, "32228": 220, "31314": 300,
    "30905": 410, "36362": 450, "31905": 340,
  },
  "60088": {
    "92136": 2100, "96860": 4260, "45433": 320, "32542": 990,
    "94535": 2100, "78236": 1080, "33621": 1070, "99506": 3370,
    "68113": 500, "80914": 1050,
  },
  "45433": {
    "92136": 2060, "96860": 4480, "32542": 780, "78236": 1200,
    "33621": 880, "60088": 320, "31314": 590, "42223": 260,
    "31905": 430, "73145": 770, "80914": 1330,
  },
  "32542": {
    "92136": 2160, "96860": 4470, "32508": 50, "33621": 480,
    "31314": 370, "36362": 200, "71459": 490,
    "32544": 10,
  },
  "32508": {
    "92136": 2160, "96860": 4500, "33621": 460, "32542": 50,
    "31314": 370, "36362": 200, "71459": 490,
  },
  "99506": {
    "96860": 2850, "99703": 360, "98433": 2360, "98315": 2350,
  },
  "85613": {
    "92055": 420, "92136": 420, "92145": 420, "89191": 460,
    "92310": 310,
  },
  "89191": {
    "92055": 280, "92136": 280, "92145": 290, "94535": 560,
    "84056": 530, "93437": 350, "92310": 160,
  },
  "73145": {
    "73503": 90, "68113": 440, "78236": 310, "66442": 300,
  },
  "84056": {
    "89191": 530, "93437": 750, "80914": 530, "80011": 530,
    "94535": 680, "68113": 860,
  },
  "68113": {
    "66442": 200, "80914": 600, "60088": 500, "73145": 440,
  },
  "96857": {
    "96860": 25, "98433": 2680, "92055": 2600, "92136": 2600,
    "94535": 2400, "99506": 2850,
  },
  "32925": {
    "33621": 150, "32212": 170, "32228": 175, "32508": 480,
    "32542": 480, "32544": 490, "28307": 620, "28547": 610,
    "23511": 800, "20762": 850, "78236": 1030, "80914": 1680,
  },
  "92140": {
    "92055": 30, "92145": 15, "92136": 10, "92310": 150,
    "94535": 530, "78236": 1370, "89191": 280, "85613": 420,
    "93437": 230,
  },
  "08204": {
    "20762": 160, "22134": 190, "23511": 340, "13602": 500,
    "28307": 530, "28547": 550, "60088": 780, "02841": 310,
    "23460": 320, "23665": 340, "45433": 600,
  },
  "00934": {
    "28307": 1660, "76544": 2100, "33621": 1140, "32212": 1080,
    "23511": 1540, "20762": 1580,
  },
  "99703": {
    "99506": 360, "98433": 2720, "96860": 3180, "96857": 3180,
  },
  "36362": {
    "31314": 290, "31905": 120, "30905": 250, "33621": 450,
    "32212": 370, "32508": 200, "32542": 200, "78236": 820,
    "28307": 530, "42223": 270,
  },
  "71459": {
    "76544": 390, "78236": 340, "33621": 690, "32508": 490,
    "42223": 520, "28307": 858, "73503": 300, "73145": 370,
  },
  "30905": {
    "31314": 170, "31905": 120, "28307": 354, "28547": 390,
    "42223": 374, "33621": 410, "32212": 310, "23511": 550,
    "20762": 630, "32508": 350,
  },
  "28533": {
    "28307": 138, "28547": 60, "23511": 260, "22134": 290,
    "20762": 320, "27909": 90, "32212": 450,
  },
  "23460": {
    "23511": 18, "23665": 30, "22134": 195, "20762": 210,
    "28307": 272, "28547": 250, "02841": 510,
  },
  "23665": {
    "23511": 25, "23460": 30, "22134": 180, "20762": 195,
    "28307": 287, "28547": 265, "31314": 580,
  },
  "32228": {
    "32212": 20, "33621": 220, "32508": 360, "31314": 260,
    "28547": 470, "32925": 175,
  },
  "02841": {
    "13602": 420, "20762": 420, "22134": 430, "23511": 510,
    "60088": 890, "08204": 310, "28307": 620,
  },
  "98315": {
    "98433": 70, "99506": 2350, "94535": 820, "92055": 1200,
    "92136": 1210,
  },
  "31098": {
    "28307": 404, "31314": 170, "31905": 100, "30905": 150,
    "33621": 290, "32212": 260, "42223": 420, "76544": 970,
  },
  "32544": {
    "32542": 10, "32508": 50, "33621": 480, "36362": 200,
    "31314": 370, "28307": 638, "76544": 880,
  },
  "78148": {
    "78236": 18, "76544": 155, "79916": 550, "73503": 290,
    "33621": 930, "80914": 770,
  },
  "93437": {
    "92055": 230, "94535": 280, "92136": 240, "89191": 350,
    "80914": 1010, "98433": 1230,
  },
  "96540": {
    "96860": 3800, "96857": 3800, "92136": 6000, "92055": 6000,
  },
  "96373": {
    "96860": 4900, "96857": 4900, "92136": 6700, "98433": 5400,
  },
};

export function getDistance(fromZip: string, toZip: string): number | null {
  if (fromZip === toZip) return 0;

  const forward = DTOD_DISTANCES[fromZip]?.[toZip];
  if (forward !== undefined) return forward;

  const reverse = DTOD_DISTANCES[toZip]?.[fromZip];
  if (reverse !== undefined) return reverse;

  return null;
}

export function calculateTravelDays(distance: number): number {
  if (distance <= 0) return 1;
  const baseDays = Math.ceil(distance / 350);
  const extraDay = distance > 400 ? 1 : 0;
  return baseDays + extraDay;
}

export function calculateMaltReimbursement(distance: number, withDependents: boolean): number {
  const rate = MALT_RATE_PER_MILE;
  const memberAmount = distance * rate;
  const dependentAmount = withDependents ? distance * rate : 0;
  return memberAmount + dependentAmount;
}
