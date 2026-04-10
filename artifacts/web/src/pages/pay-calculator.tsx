import { useState, useEffect } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Slider } from "@/components/ui/slider";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import { Calculator, Save, DollarSign, TrendingUp, Briefcase, Home, WifiOff } from "lucide-react";
import { Show } from "@clerk/react";
import {
  useCalculatePay,
  useListPayGrades,
  useListStations,
  useSaveCalculation,
  getListSavedCalculationsQueryKey,
} from "@workspace/api-client-react";
import { useOnlineStatus } from "@/hooks/use-online-status";
import { offlineCalculatePay, isOfflineError, prefetchMilitaryData, type OfflinePayResult } from "@/lib/offline-calculator";

function formatCurrency(amount: number): string {
  return new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(amount);
}

export function PayCalculatorPage() {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const isOnline = useOnlineStatus();
  const { data: payGrades } = useListPayGrades();
  const { data: stations } = useListStations();
  const calculatePay = useCalculatePay();
  const saveCalc = useSaveCalculation();

  const [payGrade, setPayGrade] = useState("");
  const [yearsOfService, setYearsOfService] = useState(4);
  const [dependencyStatus, setDependencyStatus] = useState("");
  const [zipCode, setZipCode] = useState("");
  const [offlineResult, setOfflineResult] = useState<OfflinePayResult | null>(null);
  const [isOfflineCalc, setIsOfflineCalc] = useState(false);

  useEffect(() => { prefetchMilitaryData(); }, []);

  const result = isOfflineCalc ? offlineResult : calculatePay.data;

  const handleCalculate = async () => {
    if (!payGrade || !dependencyStatus) {
      toast({ title: "Missing fields", description: "Please select pay grade and dependency status.", variant: "destructive" });
      return;
    }

    const params = {
      payGrade,
      yearsOfService,
      dependencyStatus: dependencyStatus as "single" | "married" | "with_children",
      zipCode: zipCode && zipCode !== "none" ? zipCode : undefined,
    };

    if (!isOnline) {
      const localResult = await offlineCalculatePay(params);
      if (isOfflineError(localResult)) {
        setOfflineResult(null);
        setIsOfflineCalc(false);
        toast({ title: "Offline error", description: localResult.error, variant: "destructive" });
      } else {
        setOfflineResult(localResult);
        setIsOfflineCalc(true);
        toast({ title: "Offline mode", description: "Calculated using cached data." });
      }
      return;
    }

    setIsOfflineCalc(false);
    calculatePay.mutate({ data: params });
  };

  const handleSave = () => {
    if (!result) return;
    saveCalc.mutate(
      {
        data: {
          type: "pay",
          label: `${payGrade} @ ${yearsOfService} yrs`,
          inputs: { payGrade, yearsOfService, dependencyStatus, zipCode },
          results: result,
        },
      },
      {
        onSuccess: () => {
          toast({ title: "Saved", description: "Calculation saved to your dashboard." });
          queryClient.invalidateQueries({ queryKey: getListSavedCalculationsQueryKey() });
        },
        onError: () => {
          toast({ title: "Error", description: "Could not save. Make sure you have a profile set up.", variant: "destructive" });
        },
      }
    );
  };

  const enlisted = payGrades?.filter((g) => g.category === "enlisted") ?? [];
  const officers = payGrades?.filter((g) => g.category === "officer") ?? [];
  const warrants = payGrades?.filter((g) => g.category === "warrant") ?? [];

  return (
    <div className="container mx-auto px-4 py-10 md:py-16 max-w-5xl">
      <div className="mb-10">
        <div className="inline-flex items-center gap-2 rounded-full border border-primary/30 bg-primary/10 px-3 py-1 mb-4">
          <Calculator className="w-3.5 h-3.5 text-primary" />
          <span className="text-xs font-semibold text-primary uppercase tracking-wider">Pay Calculator</span>
        </div>
        <h1 className="text-3xl md:text-4xl font-bold" data-testid="text-pay-title">Military Pay Calculator</h1>
        <p className="mt-2 text-muted-foreground text-lg">Calculate your total military compensation using 2026 DFAS pay tables.</p>
      </div>

      <div className="grid lg:grid-cols-5 gap-8">
        <div className="lg:col-span-2">
          <Card className="border-border/50" data-testid="card-pay-form">
            <CardHeader className="pb-4">
              <h2 className="font-semibold text-lg">Your Details</h2>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="space-y-2">
                <Label>Pay Grade</Label>
                <Select value={payGrade} onValueChange={setPayGrade} data-testid="select-pay-grade">
                  <SelectTrigger data-testid="select-trigger-pay-grade">
                    <SelectValue placeholder="Select pay grade" />
                  </SelectTrigger>
                  <SelectContent>
                    <div className="px-2 py-1.5 text-xs font-semibold text-muted-foreground">Enlisted</div>
                    {enlisted.map((g) => (
                      <SelectItem key={g.grade} value={g.grade} data-testid={`option-grade-${g.grade}`}>
                        {g.grade} - {g.title}
                      </SelectItem>
                    ))}
                    <div className="px-2 py-1.5 text-xs font-semibold text-muted-foreground mt-1">Officer</div>
                    {officers.map((g) => (
                      <SelectItem key={g.grade} value={g.grade} data-testid={`option-grade-${g.grade}`}>
                        {g.grade} - {g.title}
                      </SelectItem>
                    ))}
                    <div className="px-2 py-1.5 text-xs font-semibold text-muted-foreground mt-1">Warrant Officer</div>
                    {warrants.map((g) => (
                      <SelectItem key={g.grade} value={g.grade} data-testid={`option-grade-${g.grade}`}>
                        {g.grade} - {g.title}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label>Years of Service: {yearsOfService}</Label>
                <Slider
                  value={[yearsOfService]}
                  onValueChange={([v]) => setYearsOfService(v!)}
                  min={0}
                  max={30}
                  step={1}
                  data-testid="slider-years"
                />
                <div className="flex justify-between text-xs text-muted-foreground">
                  <span>0</span>
                  <span>15</span>
                  <span>30</span>
                </div>
              </div>

              <div className="space-y-2">
                <Label>Dependency Status</Label>
                <Select value={dependencyStatus} onValueChange={setDependencyStatus}>
                  <SelectTrigger data-testid="select-trigger-dependency">
                    <SelectValue placeholder="Select status" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="single">Single</SelectItem>
                    <SelectItem value="married">Married</SelectItem>
                    <SelectItem value="with_children">With Children</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label>Duty Station (optional, for BAH)</Label>
                <Select value={zipCode} onValueChange={setZipCode}>
                  <SelectTrigger data-testid="select-trigger-station">
                    <SelectValue placeholder="Select station" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="none">None</SelectItem>
                    {stations?.map((s) => (
                      <SelectItem key={s.zipCode} value={s.zipCode} data-testid={`option-station-${s.zipCode}`}>
                        {s.name} ({s.city}, {s.state})
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <Button onClick={handleCalculate} className="w-full font-semibold" disabled={calculatePay.isPending} data-testid="btn-calculate">
                {calculatePay.isPending ? "Calculating..." : isOnline ? "Calculate Pay" : "Calculate Offline"}
              </Button>
            </CardContent>
          </Card>
        </div>

        <div className="lg:col-span-3">
          {result ? (
            <div className="space-y-4" data-testid="results-container">
              {isOfflineCalc && (
                <div className="flex items-center gap-2 rounded-lg border border-amber-500/30 bg-amber-500/10 px-4 py-2 text-sm text-amber-200">
                  <WifiOff className="w-4 h-4 shrink-0" />
                  <span>Offline estimate — connect to the internet for the latest rates</span>
                </div>
              )}
              <div className="grid sm:grid-cols-2 gap-4">
                <Card className="border-border/50">
                  <CardContent className="p-5">
                    <div className="flex items-center gap-3 mb-3">
                      <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center">
                        <DollarSign className="w-5 h-5 text-primary" />
                      </div>
                      <div>
                        <p className="text-xs text-muted-foreground uppercase tracking-wider">Base Pay</p>
                        <p className="text-xl font-bold" data-testid="text-base-pay">{formatCurrency(result.basePay)}</p>
                      </div>
                    </div>
                    <p className="text-xs text-muted-foreground">Monthly taxable income</p>
                  </CardContent>
                </Card>

                <Card className="border-border/50">
                  <CardContent className="p-5">
                    <div className="flex items-center gap-3 mb-3">
                      <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center">
                        <Home className="w-5 h-5 text-primary" />
                      </div>
                      <div>
                        <p className="text-xs text-muted-foreground uppercase tracking-wider">BAH</p>
                        <p className="text-xl font-bold" data-testid="text-bah">{formatCurrency(result.bah)}</p>
                      </div>
                    </div>
                    <p className="text-xs text-muted-foreground">Tax-free housing allowance</p>
                  </CardContent>
                </Card>

                <Card className="border-border/50">
                  <CardContent className="p-5">
                    <div className="flex items-center gap-3 mb-3">
                      <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center">
                        <Briefcase className="w-5 h-5 text-primary" />
                      </div>
                      <div>
                        <p className="text-xs text-muted-foreground uppercase tracking-wider">BAS</p>
                        <p className="text-xl font-bold" data-testid="text-bas">{formatCurrency(result.bas)}</p>
                      </div>
                    </div>
                    <p className="text-xs text-muted-foreground">Tax-free food allowance</p>
                  </CardContent>
                </Card>

                <Card className="border-primary/30 bg-primary/5">
                  <CardContent className="p-5">
                    <div className="flex items-center gap-3 mb-3">
                      <div className="w-10 h-10 rounded-lg bg-primary/20 flex items-center justify-center">
                        <TrendingUp className="w-5 h-5 text-primary" />
                      </div>
                      <div>
                        <p className="text-xs text-primary uppercase tracking-wider font-semibold">Total Monthly</p>
                        <p className="text-xl font-bold text-primary" data-testid="text-total-monthly">{formatCurrency(result.totalMonthly)}</p>
                      </div>
                    </div>
                    <p className="text-xs text-muted-foreground">All compensation combined</p>
                  </CardContent>
                </Card>
              </div>

              <Card className="border-border/50" data-testid="card-summary">
                <CardContent className="p-6">
                  <div className="grid sm:grid-cols-2 gap-6">
                    <div>
                      <p className="text-sm text-muted-foreground mb-1">Annual Military Compensation</p>
                      <p className="text-2xl font-bold" data-testid="text-total-annual">{formatCurrency(result.totalAnnual)}</p>
                    </div>
                    <div>
                      <p className="text-sm text-muted-foreground mb-1">Civilian Equivalent Salary</p>
                      <p className="text-2xl font-bold text-primary" data-testid="text-civilian-equiv">{formatCurrency(result.civilianEquivalent)}</p>
                      <p className="text-xs text-muted-foreground mt-1">Adjusted for tax-free allowances at 22% bracket</p>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Show when="signed-in">
                <Button onClick={handleSave} variant="outline" className="gap-2" disabled={saveCalc.isPending} data-testid="btn-save">
                  <Save className="w-4 h-4" />
                  {saveCalc.isPending ? "Saving..." : "Save to Dashboard"}
                </Button>
              </Show>
            </div>
          ) : (
            <div className="flex items-center justify-center h-full min-h-[300px]">
              <div className="text-center text-muted-foreground">
                <Calculator className="w-16 h-16 mx-auto mb-4 opacity-30" />
                <p className="text-lg font-medium">Enter your details and click Calculate</p>
                <p className="text-sm mt-1">Results will appear here</p>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
