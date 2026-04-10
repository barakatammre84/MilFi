import { useState, useEffect } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import { MapPin, DollarSign, Building2, Save, WifiOff } from "lucide-react";
import { Show } from "@clerk/react";
import {
  useLookupBah,
  useListPayGrades,
  useListStations,
  useSaveCalculation,
  getListSavedCalculationsQueryKey,
} from "@workspace/api-client-react";
import { useOnlineStatus } from "@/hooks/use-online-status";
import { offlineLookupBah, isOfflineError, prefetchMilitaryData, type OfflineBahResult } from "@/lib/offline-calculator";

function formatCurrency(amount: number): string {
  return new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(amount);
}

export function BahLookupPage() {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const isOnline = useOnlineStatus();
  const { data: payGrades } = useListPayGrades();
  const { data: stations } = useListStations();
  const lookupBah = useLookupBah();
  const saveCalc = useSaveCalculation();

  const [zipCode, setZipCode] = useState("");
  const [payGrade, setPayGrade] = useState("");
  const [withDependents, setWithDependents] = useState(false);
  const [offlineResult, setOfflineResult] = useState<OfflineBahResult | null>(null);
  const [isOfflineCalc, setIsOfflineCalc] = useState(false);

  useEffect(() => { prefetchMilitaryData(); }, []);

  const result = isOfflineCalc ? offlineResult : lookupBah.data;

  const handleLookup = async () => {
    if (!zipCode || !payGrade) {
      toast({ title: "Missing fields", description: "Please select a station and pay grade.", variant: "destructive" });
      return;
    }

    const params = { zipCode, payGrade, withDependents };

    if (!isOnline) {
      const localResult = await offlineLookupBah(params);
      if (isOfflineError(localResult)) {
        setOfflineResult(null);
        setIsOfflineCalc(false);
        toast({ title: "Offline error", description: localResult.error, variant: "destructive" });
      } else {
        setOfflineResult(localResult);
        setIsOfflineCalc(true);
        toast({ title: "Offline mode", description: "Looked up using cached data." });
      }
      return;
    }

    setIsOfflineCalc(false);
    lookupBah.mutate({ data: params });
  };

  const handleSave = () => {
    if (!result) return;
    saveCalc.mutate(
      {
        data: {
          type: "bah",
          label: `BAH ${result.installation} ${payGrade}`,
          inputs: { zipCode, payGrade, withDependents },
          results: result,
        },
      },
      {
        onSuccess: () => {
          toast({ title: "Saved", description: "BAH lookup saved to your dashboard." });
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
          <MapPin className="w-3.5 h-3.5 text-primary" />
          <span className="text-xs font-semibold text-primary uppercase tracking-wider">BAH Lookup</span>
        </div>
        <h1 className="text-3xl md:text-4xl font-bold" data-testid="text-bah-title">BAH Rate Lookup</h1>
        <p className="mt-2 text-muted-foreground text-lg max-w-xl">Find your Basic Allowance for Housing rate by duty station — see what you qualify for in 2026.</p>
      </div>

      <div className="grid lg:grid-cols-5 gap-8">
        <div className="lg:col-span-2">
          <Card className="border-border/40 bg-card/80 backdrop-blur" data-testid="card-bah-form">
            <CardHeader className="pb-4">
              <h2 className="font-semibold text-lg">Lookup Details</h2>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="space-y-2">
                <Label>Duty Station</Label>
                <Select value={zipCode} onValueChange={setZipCode}>
                  <SelectTrigger data-testid="select-trigger-station">
                    <SelectValue placeholder="Select a station" />
                  </SelectTrigger>
                  <SelectContent>
                    {stations?.map((s) => (
                      <SelectItem key={s.zipCode} value={s.zipCode} data-testid={`option-station-${s.zipCode}`}>
                        {s.name} - {s.city}, {s.state}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label>Pay Grade</Label>
                <Select value={payGrade} onValueChange={setPayGrade}>
                  <SelectTrigger data-testid="select-trigger-grade">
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
                <Switch checked={withDependents} onCheckedChange={setWithDependents} data-testid="switch-dependents" />
              </div>

              <Button onClick={handleLookup} className="w-full font-semibold" disabled={lookupBah.isPending} data-testid="btn-lookup">
                {lookupBah.isPending ? "Looking up..." : isOnline ? "Look Up BAH Rate" : "Look Up Offline"}
              </Button>
            </CardContent>
          </Card>
        </div>

        <div className="lg:col-span-3">
          {result ? (
            <div className="space-y-4" data-testid="bah-results">
              {isOfflineCalc && (
                <div className="flex items-center gap-2 rounded-lg border border-amber-500/30 bg-amber-500/10 px-4 py-2 text-sm text-amber-200">
                  <WifiOff className="w-4 h-4 shrink-0" />
                  <span>Offline estimate — connect to the internet for the latest rates</span>
                </div>
              )}
              <Card className="border-primary/30 bg-primary/5 backdrop-blur">
                <CardContent className="p-6">
                  <div className="mb-6">
                    <p className="text-[11px] text-primary uppercase tracking-wider font-semibold mb-1">Duty Station</p>
                    <h3 className="text-xl font-bold" data-testid="text-bah-installation">{result.installation}</h3>
                    <p className="text-sm text-muted-foreground" data-testid="text-bah-location">{result.location}</p>
                  </div>

                  <div className="grid sm:grid-cols-2 gap-6">
                    <div>
                      <p className="text-[11px] text-muted-foreground uppercase tracking-wider mb-1">Monthly BAH Rate</p>
                      <p className="text-3xl font-bold text-primary" data-testid="text-bah-monthly">{formatCurrency(result.monthlyRate)}</p>
                    </div>
                    <div>
                      <p className="text-[11px] text-muted-foreground uppercase tracking-wider mb-1">Annual BAH</p>
                      <p className="text-3xl font-bold" data-testid="text-bah-annual">{formatCurrency(result.annualRate)}</p>
                    </div>
                  </div>

                  <div className="mt-6 pt-4 border-t border-white/[0.06] grid grid-cols-3 gap-4 text-sm">
                    <div>
                      <p className="text-[11px] text-muted-foreground uppercase tracking-wider">Pay Grade</p>
                      <p className="font-semibold mt-0.5" data-testid="text-bah-grade">{result.payGrade}</p>
                    </div>
                    <div>
                      <p className="text-[11px] text-muted-foreground uppercase tracking-wider">ZIP Code</p>
                      <p className="font-semibold mt-0.5" data-testid="text-bah-zip">{result.zipCode}</p>
                    </div>
                    <div>
                      <p className="text-[11px] text-muted-foreground uppercase tracking-wider">Dependents</p>
                      <p className="font-semibold mt-0.5" data-testid="text-bah-dependents">{result.withDependents ? "Yes" : "No"}</p>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card className="border-border/40 bg-card/80 backdrop-blur">
                <CardContent className="p-5">
                  <div className="flex items-start gap-3">
                    <div className="w-9 h-9 rounded-xl bg-primary/10 flex items-center justify-center flex-shrink-0 mt-0.5">
                      <DollarSign className="w-[18px] h-[18px] text-primary" />
                    </div>
                    <div className="text-sm">
                      <p className="font-semibold">Tax-Free Benefit</p>
                      <p className="text-muted-foreground mt-1 leading-relaxed">
                        BAH is a non-taxable allowance, meaning your{" "}
                        <span className="text-foreground font-medium">{formatCurrency(result.annualRate)}</span>{" "}
                        annual BAH is worth approximately{" "}
                        <span className="text-primary font-semibold">{formatCurrency(result.annualRate / 0.78)}</span>{" "}
                        in civilian pre-tax salary (at 22% bracket).
                      </p>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Show when="signed-in">
                <Button onClick={handleSave} variant="outline" className="gap-2" disabled={saveCalc.isPending} data-testid="btn-save-bah">
                  <Save className="w-4 h-4" />
                  {saveCalc.isPending ? "Saving..." : "Save to Dashboard"}
                </Button>
              </Show>
            </div>
          ) : (
            <div className="flex items-center justify-center h-full min-h-[300px]">
              <div className="text-center">
                <div className="w-16 h-16 mx-auto mb-5 rounded-2xl bg-primary/10 flex items-center justify-center">
                  <MapPin className="w-8 h-8 text-primary/40" />
                </div>
                <p className="text-lg font-medium text-muted-foreground">Select a station and pay grade</p>
                <p className="text-sm text-muted-foreground/60 mt-1.5">Your BAH rate and tax-free equivalent will appear here</p>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
