import { useState, useMemo, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { ProFeatureGate } from "@/components/pro-feature-gate";
import { useListPayGrades } from "@workspace/api-client-react";
import { ProSubnav } from "@/components/pro-subnav";
import {
  Truck, DollarSign, Home, MapPin, Package, Calendar, Building2,
  AlertTriangle, ExternalLink,
} from "lucide-react";
import {
  getDistance,
  calculateTravelDays,
  getInstallationsSorted,
  MALT_RATE_PER_MILE,
} from "@/lib/dtod-data";

function formatCurrency(amount: number): string {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
  }).format(amount);
}

const WEIGHT_ALLOWANCES: Record<string, number> = {
  "E-1": 5000, "E-2": 5000, "E-3": 5000, "E-4": 7000,
  "E-5": 7000, "E-6": 8000, "E-7": 11000, "E-8": 12000,
  "E-9": 13000,
  "O-1": 10000, "O-2": 12500, "O-3": 13000, "O-4": 14000,
  "O-5": 16000, "O-6": 18000, "O-7": 18000, "O-8": 18000,
  "O-9": 18000, "O-10": 18000,
  "W-1": 10000, "W-2": 12500, "W-3": 13000, "W-4": 14000,
  "W-5": 16000,
};

const DLA_RATES: Record<string, { withDep: number; withoutDep: number }> = {
  "E-1": { withDep: 2532.76, withoutDep: 1951.20 },
  "E-2": { withDep: 2532.76, withoutDep: 1951.20 },
  "E-3": { withDep: 2532.76, withoutDep: 1951.20 },
  "E-4": { withDep: 2532.76, withoutDep: 1951.20 },
  "E-5": { withDep: 2836.14, withoutDep: 2200.50 },
  "E-6": { withDep: 2836.14, withoutDep: 2200.50 },
  "E-7": { withDep: 2905.56, withoutDep: 2273.40 },
  "E-8": { withDep: 2905.56, withoutDep: 2273.40 },
  "E-9": { withDep: 3077.52, withoutDep: 2424.72 },
  "O-1": { withDep: 3077.52, withoutDep: 2424.72 },
  "O-2": { withDep: 3077.52, withoutDep: 2424.72 },
  "O-3": { withDep: 3345.78, withoutDep: 2688.30 },
  "O-4": { withDep: 3345.78, withoutDep: 2688.30 },
  "O-5": { withDep: 3548.40, withoutDep: 2874.78 },
  "O-6": { withDep: 3548.40, withoutDep: 2874.78 },
  "O-7": { withDep: 3738.48, withoutDep: 3049.20 },
  "O-8": { withDep: 3738.48, withoutDep: 3049.20 },
  "O-9": { withDep: 3738.48, withoutDep: 3049.20 },
  "O-10": { withDep: 3738.48, withoutDep: 3049.20 },
  "W-1": { withDep: 3077.52, withoutDep: 2424.72 },
  "W-2": { withDep: 3077.52, withoutDep: 2424.72 },
  "W-3": { withDep: 3345.78, withoutDep: 2688.30 },
  "W-4": { withDep: 3345.78, withoutDep: 2688.30 },
  "W-5": { withDep: 3548.40, withoutDep: 2874.78 },
};

const PER_DIEM_CONUS = 164;
const TLE_RATE_PER_DAY = 290;
const PPM_RATE_PER_LB_PER_MILE = 0.00045;

interface PCSResults {
  dla: number;
  tle: number;
  maltReimbursement: number;
  perDiem: number;
  perDiemDays: number;
  ppmReimbursement: number;
  weightAllowance: number;
  estimatedWeight: number;
  totalEstimate: number;
  travelDays: number;
}

function calculatePCS(
  payGrade: string,
  withDependents: boolean,
  estimatedWeight: number,
  estimatedMiles: number,
  tleDays: number,
  travelDays: number,
): PCSResults {
  const dlaEntry = DLA_RATES[payGrade] ?? { withDep: 2500, withoutDep: 1900 };
  const dla = withDependents ? dlaEntry.withDep : dlaEntry.withoutDep;

  const tle = TLE_RATE_PER_DAY * Math.min(tleDays, 10);

  const perDiemDays = travelDays;
  const perDiem = PER_DIEM_CONUS * perDiemDays;

  const maltReimbursement = estimatedMiles * MALT_RATE_PER_MILE * (withDependents ? 2 : 1);

  const weightAllowance = WEIGHT_ALLOWANCES[payGrade] ?? 7000;
  const weight = Math.min(estimatedWeight, weightAllowance);
  const ppmReimbursement = weight * estimatedMiles * PPM_RATE_PER_LB_PER_MILE * 0.95;

  const totalEstimate = dla + tle + perDiem + maltReimbursement + ppmReimbursement;

  return {
    dla: Math.round(dla * 100) / 100,
    tle: Math.round(tle * 100) / 100,
    maltReimbursement: Math.round(maltReimbursement * 100) / 100,
    perDiem: Math.round(perDiem * 100) / 100,
    perDiemDays,
    ppmReimbursement: Math.round(ppmReimbursement * 100) / 100,
    weightAllowance,
    estimatedWeight: weight,
    totalEstimate: Math.round(totalEstimate * 100) / 100,
    travelDays,
  };
}

function ManualDistanceEntry({
  manualMiles,
  setManualMiles,
}: {
  manualMiles: string;
  setManualMiles: (v: string) => void;
}) {
  return (
    <Card className="border-amber-500/30 bg-amber-500/5">
      <CardContent className="p-4 space-y-3">
        <div className="flex items-start gap-2">
          <AlertTriangle className="w-4 h-4 text-amber-500 mt-0.5 shrink-0" />
          <div className="space-y-1">
            <p className="text-sm font-medium text-amber-700 dark:text-amber-400">
              Distance not found in DTOD table
            </p>
            <p className="text-xs text-muted-foreground">
              Enter the official DTOD distance from your travel orders. Check
              Block 13 of DD Form 1351-2 or look up the mileage at:
            </p>
            <a
              href="https://dtod.sddc.army.mil"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 text-xs text-primary hover:underline"
            >
              dtod.sddc.army.mil
              <ExternalLink className="w-3 h-3" />
            </a>
            <p className="text-xs text-muted-foreground mt-1 font-medium">
              Do not use Google Maps distances -- DTOD mileage is the only
              official distance for PCS reimbursement.
            </p>
          </div>
        </div>
        <div className="space-y-1.5">
          <Label className="text-xs">Official DTOD Distance (miles)</Label>
          <Input
            type="number"
            value={manualMiles}
            onChange={(e) => setManualMiles(e.target.value)}
            placeholder="Enter miles from travel orders"
            min="0"
          />
        </div>
      </CardContent>
    </Card>
  );
}

const CUSTOM_ZIP_VALUE = "__custom_zip__";

function PCSCalculatorContent() {
  const { data: payGrades } = useListPayGrades();

  const [origin, setOrigin] = useState("");
  const [destination, setDestination] = useState("");
  const [originCustomZip, setOriginCustomZip] = useState("");
  const [destCustomZip, setDestCustomZip] = useState("");
  const [payGrade, setPayGrade] = useState("");
  const [withDependents, setWithDependents] = useState(false);
  const [estimatedWeight, setEstimatedWeight] = useState("5000");
  const [manualMiles, setManualMiles] = useState("");
  const [tleDays, setTleDays] = useState("5");
  const [calculated, setCalculated] = useState(false);

  const sortedInstallations = useMemo(() => getInstallationsSorted(), []);

  const effectiveOrigin = origin === CUSTOM_ZIP_VALUE ? originCustomZip : origin;
  const effectiveDest = destination === CUSTOM_ZIP_VALUE ? destCustomZip : destination;

  const hasValidOrigin = origin === CUSTOM_ZIP_VALUE ? /^\d{5}$/.test(originCustomZip) : effectiveOrigin.length > 0;
  const hasValidDest = destination === CUSTOM_ZIP_VALUE ? /^\d{5}$/.test(destCustomZip) : effectiveDest.length > 0;
  const bothSelected = hasValidOrigin && hasValidDest && effectiveOrigin !== effectiveDest;

  const dtodDistance = useMemo(() => {
    if (!bothSelected) return null;
    return getDistance(effectiveOrigin, effectiveDest);
  }, [effectiveOrigin, effectiveDest, bothSelected]);

  const distanceNotFound = bothSelected && dtodDistance === null;

  const effectiveDistance = useMemo(() => {
    if (dtodDistance !== null) return dtodDistance;
    const manual = parseInt(manualMiles);
    if (!isNaN(manual) && manual > 0) return manual;
    return 0;
  }, [dtodDistance, manualMiles]);

  const travelDays = useMemo(() => {
    return calculateTravelDays(effectiveDistance);
  }, [effectiveDistance]);

  useEffect(() => {
    setCalculated(false);
  }, [effectiveOrigin, effectiveDest, payGrade, withDependents, estimatedWeight, manualMiles, tleDays]);

  const results = useMemo(() => {
    if (!calculated || !payGrade || effectiveDistance <= 0) return null;
    return calculatePCS(
      payGrade,
      withDependents,
      parseInt(estimatedWeight) || 5000,
      effectiveDistance,
      parseInt(tleDays) || 5,
      travelDays,
    );
  }, [calculated, payGrade, withDependents, estimatedWeight, effectiveDistance, tleDays, travelDays]);

  const enlisted = payGrades?.filter((g) => g.category === "enlisted") ?? [];
  const officers = payGrades?.filter((g) => g.category === "officer") ?? [];
  const warrants = payGrades?.filter((g) => g.category === "warrant") ?? [];

  const canCalculate = payGrade && bothSelected && effectiveDistance > 0;

  return (
    <>
    <ProSubnav />
    <div className="container mx-auto px-4 py-10 md:py-16 max-w-5xl">
      <div className="mb-10">
        <div className="inline-flex items-center gap-2 rounded-full border border-primary/30 bg-primary/10 px-3 py-1 mb-4">
          <Truck className="w-3.5 h-3.5 text-primary" />
          <span className="text-xs font-semibold text-primary uppercase tracking-wider">
            PCS Calculator
          </span>
        </div>
        <h1 className="text-3xl md:text-4xl font-bold">PCS Move Calculator</h1>
        <p className="mt-2 text-muted-foreground text-lg">
          Estimate your PCS entitlements including DLA, TLE, per diem, MALT,
          and DITY/PPM reimbursement.
        </p>
      </div>

      <div className="grid lg:grid-cols-5 gap-8">
        <div className="lg:col-span-2 space-y-4">
          <Card className="border-border/50">
            <CardHeader className="pb-4">
              <h2 className="font-semibold text-lg">Move Details</h2>
            </CardHeader>
            <CardContent className="space-y-5">
              <div className="space-y-2">
                <Label>From Base</Label>
                <Select value={origin} onValueChange={setOrigin}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select origin base" />
                  </SelectTrigger>
                  <SelectContent>
                    {sortedInstallations.map((s) => (
                      <SelectItem key={`o-${s.zipCode}`} value={s.zipCode}>
                        {s.name} - {s.city}, {s.state}
                      </SelectItem>
                    ))}
                    <div className="px-2 py-1.5 text-xs font-semibold text-muted-foreground mt-1 border-t">Other</div>
                    <SelectItem value={CUSTOM_ZIP_VALUE}>Other (enter ZIP code)</SelectItem>
                  </SelectContent>
                </Select>
                {origin === CUSTOM_ZIP_VALUE && (
                  <Input
                    type="text"
                    value={originCustomZip}
                    onChange={(e) => setOriginCustomZip(e.target.value.replace(/\D/g, "").slice(0, 5))}
                    placeholder="Enter origin ZIP code"
                    maxLength={5}
                  />
                )}
              </div>

              <div className="space-y-2">
                <Label>To Base</Label>
                <Select value={destination} onValueChange={setDestination}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select destination base" />
                  </SelectTrigger>
                  <SelectContent>
                    {sortedInstallations.map((s) => (
                      <SelectItem key={`d-${s.zipCode}`} value={s.zipCode}>
                        {s.name} - {s.city}, {s.state}
                      </SelectItem>
                    ))}
                    <div className="px-2 py-1.5 text-xs font-semibold text-muted-foreground mt-1 border-t">Other</div>
                    <SelectItem value={CUSTOM_ZIP_VALUE}>Other (enter ZIP code)</SelectItem>
                  </SelectContent>
                </Select>
                {destination === CUSTOM_ZIP_VALUE && (
                  <Input
                    type="text"
                    value={destCustomZip}
                    onChange={(e) => setDestCustomZip(e.target.value.replace(/\D/g, "").slice(0, 5))}
                    placeholder="Enter destination ZIP code"
                    maxLength={5}
                  />
                )}
              </div>

              {dtodDistance !== null && bothSelected && (
                <div className="flex items-center gap-2 rounded-md bg-primary/5 border border-primary/20 px-3 py-2">
                  <MapPin className="w-4 h-4 text-primary shrink-0" />
                  <span className="text-sm">
                    DTOD Distance: <span className="font-semibold">{dtodDistance.toLocaleString()} miles</span>
                  </span>
                </div>
              )}

              {distanceNotFound && (
                <ManualDistanceEntry
                  manualMiles={manualMiles}
                  setManualMiles={setManualMiles}
                />
              )}

              <div className="space-y-2">
                <Label>Pay Grade</Label>
                <Select value={payGrade} onValueChange={setPayGrade}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select pay grade" />
                  </SelectTrigger>
                  <SelectContent>
                    <div className="px-2 py-1.5 text-xs font-semibold text-muted-foreground">Enlisted</div>
                    {enlisted.map((g) => (
                      <SelectItem key={g.grade} value={g.grade}>{g.grade} - {g.title}</SelectItem>
                    ))}
                    <div className="px-2 py-1.5 text-xs font-semibold text-muted-foreground mt-1">Officer</div>
                    {officers.map((g) => (
                      <SelectItem key={g.grade} value={g.grade}>{g.grade} - {g.title}</SelectItem>
                    ))}
                    <div className="px-2 py-1.5 text-xs font-semibold text-muted-foreground mt-1">Warrant Officer</div>
                    {warrants.map((g) => (
                      <SelectItem key={g.grade} value={g.grade}>{g.grade} - {g.title}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="flex items-center justify-between">
                <Label>With Dependents</Label>
                <Switch checked={withDependents} onCheckedChange={setWithDependents} />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-2">
                  <Label>Est. Weight (lbs)</Label>
                  <Input
                    type="number"
                    value={estimatedWeight}
                    onChange={(e) => setEstimatedWeight(e.target.value)}
                    placeholder="5000"
                  />
                </div>
                <div className="space-y-2">
                  <Label>TLE Days (max 10)</Label>
                  <Input
                    type="number"
                    value={tleDays}
                    onChange={(e) => setTleDays(e.target.value)}
                    min="0"
                    max="10"
                  />
                </div>
              </div>

              {effectiveDistance > 0 && (
                <div className="text-xs text-muted-foreground bg-muted/50 rounded-md px-3 py-2">
                  Authorized travel days: <span className="font-semibold">{travelDays}</span>
                  {" "}({Math.ceil(effectiveDistance / 350)} base + {effectiveDistance > 400 ? "1 extra" : "0 extra"})
                  {" | "}MALT rate: ${MALT_RATE_PER_MILE}/mile (2026)
                </div>
              )}

              <Button
                onClick={() => setCalculated(true)}
                className="w-full font-semibold"
                disabled={!canCalculate}
              >
                Calculate PCS Entitlements
              </Button>
            </CardContent>
          </Card>
        </div>

        <div className="lg:col-span-3">
          {results ? (
            <div className="space-y-4">
              <Card className="border-primary/30 bg-primary/5">
                <CardContent className="p-6">
                  <div className="flex items-center gap-3 mb-2">
                    <div className="w-12 h-12 rounded-lg bg-primary/20 flex items-center justify-center">
                      <DollarSign className="w-6 h-6 text-primary" />
                    </div>
                    <div>
                      <p className="text-xs text-primary uppercase tracking-wider font-semibold">
                        Estimated Total Entitlements
                      </p>
                      <p className="text-3xl font-bold text-primary">
                        {formatCurrency(results.totalEstimate)}
                      </p>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <div className="grid sm:grid-cols-2 gap-4">
                <Card className="border-border/50">
                  <CardContent className="p-5">
                    <div className="flex items-center gap-3 mb-3">
                      <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center">
                        <Home className="w-5 h-5 text-primary" />
                      </div>
                      <div>
                        <p className="text-xs text-muted-foreground uppercase tracking-wider">
                          DLA
                        </p>
                        <p className="text-xl font-bold">
                          {formatCurrency(results.dla)}
                        </p>
                      </div>
                    </div>
                    <p className="text-xs text-muted-foreground">
                      Dislocation Allowance - partially offsets moving expenses
                    </p>
                  </CardContent>
                </Card>

                <Card className="border-border/50">
                  <CardContent className="p-5">
                    <div className="flex items-center gap-3 mb-3">
                      <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center">
                        <Building2 className="w-5 h-5 text-primary" />
                      </div>
                      <div>
                        <p className="text-xs text-muted-foreground uppercase tracking-wider">
                          TLE
                        </p>
                        <p className="text-xl font-bold">
                          {formatCurrency(results.tle)}
                        </p>
                      </div>
                    </div>
                    <p className="text-xs text-muted-foreground">
                      Temporary Lodging Expense ({parseInt(tleDays)} days at{" "}
                      {formatCurrency(TLE_RATE_PER_DAY)}/day)
                    </p>
                  </CardContent>
                </Card>

                <Card className="border-border/50">
                  <CardContent className="p-5">
                    <div className="flex items-center gap-3 mb-3">
                      <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center">
                        <MapPin className="w-5 h-5 text-primary" />
                      </div>
                      <div>
                        <p className="text-xs text-muted-foreground uppercase tracking-wider">
                          MALT
                        </p>
                        <p className="text-xl font-bold">
                          {formatCurrency(results.maltReimbursement)}
                        </p>
                      </div>
                    </div>
                    <p className="text-xs text-muted-foreground">
                      Monetary Allowance in Lieu of Transportation
                      ({effectiveDistance.toLocaleString()} mi x ${MALT_RATE_PER_MILE}/mi
                      {withDependents ? " x 2 members" : ""})
                    </p>
                  </CardContent>
                </Card>

                <Card className="border-border/50">
                  <CardContent className="p-5">
                    <div className="flex items-center gap-3 mb-3">
                      <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center">
                        <Calendar className="w-5 h-5 text-primary" />
                      </div>
                      <div>
                        <p className="text-xs text-muted-foreground uppercase tracking-wider">
                          Per Diem
                        </p>
                        <p className="text-xl font-bold">
                          {formatCurrency(results.perDiem)}
                        </p>
                      </div>
                    </div>
                    <p className="text-xs text-muted-foreground">
                      {results.perDiemDays} travel days at{" "}
                      {formatCurrency(PER_DIEM_CONUS)}/day (CONUS rate)
                    </p>
                  </CardContent>
                </Card>

                <Card className="border-border/50 sm:col-span-2">
                  <CardContent className="p-5">
                    <div className="flex items-center gap-3 mb-3">
                      <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center">
                        <Package className="w-5 h-5 text-primary" />
                      </div>
                      <div>
                        <p className="text-xs text-muted-foreground uppercase tracking-wider">
                          DITY/PPM
                        </p>
                        <p className="text-xl font-bold">
                          {formatCurrency(results.ppmReimbursement)}
                        </p>
                      </div>
                    </div>
                    <p className="text-xs text-muted-foreground">
                      Self-move reimbursement at 95% of government cost
                      ({results.estimatedWeight.toLocaleString()} lbs)
                    </p>
                  </CardContent>
                </Card>
              </div>

              <Card className="border-border/50">
                <CardContent className="p-5">
                  <h3 className="font-semibold mb-3">Weight Allowance</h3>
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-sm text-muted-foreground">
                      Your allowance ({payGrade})
                    </span>
                    <span className="font-semibold">
                      {results.weightAllowance.toLocaleString()} lbs
                    </span>
                  </div>
                  <div className="w-full bg-muted rounded-full h-2.5">
                    <div
                      className="bg-primary h-2.5 rounded-full transition-all"
                      style={{
                        width: `${Math.min(100, (results.estimatedWeight / results.weightAllowance) * 100)}%`,
                      }}
                    />
                  </div>
                  <div className="flex justify-between text-xs text-muted-foreground mt-1">
                    <span>
                      Estimated: {results.estimatedWeight.toLocaleString()} lbs
                    </span>
                    <span>
                      {results.estimatedWeight >= results.weightAllowance
                        ? "At/over allowance"
                        : `${(results.weightAllowance - results.estimatedWeight).toLocaleString()} lbs remaining`}
                    </span>
                  </div>
                </CardContent>
              </Card>

              <Card className="border-border/50">
                <CardContent className="p-5">
                  <h3 className="font-semibold mb-2">PCS Tips</h3>
                  <ul className="space-y-1.5 text-sm text-muted-foreground">
                    <li>
                      DITY/PPM moves often let you pocket the difference
                      between government cost and your actual expenses.
                    </li>
                    <li>
                      Weigh your vehicle before and after loading to get
                      an accurate weight for reimbursement.
                    </li>
                    <li>
                      Keep all receipts -- fuel, tolls, lodging, and
                      meals are potentially reimbursable.
                    </li>
                    <li>
                      File your travel voucher within 5 days of arriving
                      at your new duty station.
                    </li>
                    <li>
                      Always use official DTOD distances from travel orders,
                      not Google Maps or other mapping tools.
                    </li>
                  </ul>
                </CardContent>
              </Card>
            </div>
          ) : (
            <div className="flex items-center justify-center h-full min-h-[300px]">
              <div className="text-center text-muted-foreground">
                <Truck className="w-16 h-16 mx-auto mb-4 opacity-30" />
                <p className="text-lg font-medium">Enter your move details</p>
                <p className="text-sm mt-1">
                  PCS entitlement estimates will appear here
                </p>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
    </>
  );
}

export function PCSCalculatorPage() {
  return (
    <ProFeatureGate featureName="PCS Calculator">
      <PCSCalculatorContent />
    </ProFeatureGate>
  );
}
