import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { useToast } from "@/hooks/use-toast";
import { Show } from "@clerk/react";
import {
  Calculator,
  DollarSign,
  Plus,
  Trash2,
  AlertTriangle,
  CheckCircle2,
  XCircle,
  Info,
  Save,
  Home,
} from "lucide-react";
import {
  useCalculateDti,
  useSaveDtiSnapshot,
  useListDtiSnapshots,
  useGetUserProfile,
  getListDtiSnapshotsQueryKey,
} from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";

function formatCurrency(amount: number): string {
  return new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(amount);
}

function formatPercent(pct: number): string {
  return `${pct.toFixed(1)}%`;
}

interface DebtEntry {
  name: string;
  monthlyPayment: string;
  balance: string;
}

const REGIONS = [
  { value: "northeast", label: "Northeast" },
  { value: "midwest", label: "Midwest" },
  { value: "south", label: "South" },
  { value: "west", label: "West" },
];

export function DtiCalculatorPage() {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const { data: profile } = useGetUserProfile();
  const calculateDti = useCalculateDti();
  const saveDtiSnapshot = useSaveDtiSnapshot();
  const { data: snapshots } = useListDtiSnapshots();

  const [basePay, setBasePay] = useState("");
  const [bah, setBah] = useState("");
  const [bas, setBas] = useState("");
  const [vaDisability, setVaDisability] = useState("");
  const [otherIncome, setOtherIncome] = useState("");

  const [basGrossUpFull, setBasGrossUpFull] = useState(true);
  const [vaDisability3Year, setVaDisability3Year] = useState(false);

  const [debts, setDebts] = useState<DebtEntry[]>([]);
  const [proposedMortgage, setProposedMortgage] = useState("");

  const [squareFootage, setSquareFootage] = useState("");
  const [region, setRegion] = useState("");
  const [familySize, setFamilySize] = useState("1");

  const [federalTax, setFederalTax] = useState("");
  const [stateTax, setStateTax] = useState("");
  const [ficaTax, setFicaTax] = useState("");
  const [childcareCosts, setChildcareCosts] = useState("");
  const [jobRelatedExpenses, setJobRelatedExpenses] = useState("");

  const result = calculateDti.data;

  const addDebt = () => {
    setDebts([...debts, { name: "", monthlyPayment: "", balance: "" }]);
  };

  const removeDebt = (index: number) => {
    setDebts(debts.filter((_, i) => i !== index));
  };

  const updateDebt = (index: number, field: keyof DebtEntry, value: string) => {
    const updated = [...debts];
    updated[index] = { ...updated[index], [field]: value };
    setDebts(updated);
  };

  const handleCalculate = () => {
    if (!region) {
      toast({ title: "Missing fields", description: "Please select a region.", variant: "destructive" });
      return;
    }

    const incomeData = {
      basePay: parseFloat(basePay) || 0,
      bah: parseFloat(bah) || 0,
      bas: parseFloat(bas) || 0,
      vaDisability: parseFloat(vaDisability) || 0,
      otherIncome: parseFloat(otherIncome) || 0,
    };

    const debtData = debts.map((d) => ({
      name: d.name || "Unnamed",
      monthlyPayment: parseFloat(d.monthlyPayment) || 0,
      balance: parseFloat(d.balance) || undefined,
    }));

    calculateDti.mutate({
      data: {
        income: incomeData,
        debts: debtData,
        proposedMortgage: parseFloat(proposedMortgage) || 0,
        basGrossUpFactor: basGrossUpFull ? 1.25 : 1.0,
        vaDisability3YearConfirmed: vaDisability3Year,
        squareFootage: parseFloat(squareFootage) || undefined,
        region: region as "northeast" | "midwest" | "south" | "west",
        familySize: parseInt(familySize) || 1,
        federalTax: parseFloat(federalTax) || undefined,
        stateTax: parseFloat(stateTax) || undefined,
        ficaTax: parseFloat(ficaTax) || undefined,
        childcareCosts: parseFloat(childcareCosts) || undefined,
        jobRelatedExpenses: parseFloat(jobRelatedExpenses) || undefined,
      },
    });
  };

  const handleSave = () => {
    if (!result) return;

    const inputs = {
      basePay, bah, bas, vaDisability, otherIncome,
      basGrossUpFull, vaDisability3Year,
      debts, proposedMortgage,
      squareFootage, region, familySize,
      federalTax, stateTax, ficaTax, childcareCosts, jobRelatedExpenses,
    };

    saveDtiSnapshot.mutate(
      { data: { inputs, results: result } },
      {
        onSuccess: () => {
          queryClient.invalidateQueries({ queryKey: getListDtiSnapshotsQueryKey() });
          toast({ title: "Saved", description: "DTI snapshot saved for future comparison." });
        },
        onError: (error: unknown) => {
          const message = error instanceof Error ? error.message : "Could not save snapshot. Make sure you're signed in with a profile set up.";
          toast({ title: "Save Failed", description: message, variant: "destructive" });
        },
      }
    );
  };

  return (
    <div className="container mx-auto px-4 py-10 md:py-16 max-w-4xl">
      <div className="mb-8">
        <div className="flex items-center gap-3 mb-2">
          <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center">
            <Calculator className="w-5 h-5 text-primary" />
          </div>
          <h1 className="text-3xl md:text-4xl font-bold">DTI Calculator</h1>
        </div>
        <p className="text-muted-foreground text-lg">
          Military-specific Debt-to-Income ratio and VA residual income calculator.
        </p>
      </div>

      <div className="space-y-6">
        <Card className="border-border/50">
          <CardHeader className="pb-3">
            <h2 className="text-xl font-bold flex items-center gap-2">
              <DollarSign className="w-5 h-5 text-primary" />
              Monthly Income
            </h2>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid sm:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Base Pay</Label>
                <Input
                  type="number"
                  placeholder="0.00"
                  value={basePay}
                  onChange={(e) => setBasePay(e.target.value)}
                  data-testid="input-base-pay"
                />
              </div>
              <div className="space-y-2">
                <Label>BAH (tax-free)</Label>
                <Input
                  type="number"
                  placeholder="0.00"
                  value={bah}
                  onChange={(e) => setBah(e.target.value)}
                  data-testid="input-bah"
                />
              </div>
              <div className="space-y-2">
                <div className="flex items-center gap-2">
                  <Label>BAS (tax-free)</Label>
                  <Tooltip>
                    <TooltipTrigger asChild>
                      <Info className="w-3.5 h-3.5 text-muted-foreground cursor-help" />
                    </TooltipTrigger>
                    <TooltipContent className="max-w-xs">
                      <p>BAS is tax-free income. Most lenders gross it up by 1.25x, but some accept face value. Toggle below to change.</p>
                    </TooltipContent>
                  </Tooltip>
                </div>
                <Input
                  type="number"
                  placeholder="0.00"
                  value={bas}
                  onChange={(e) => setBas(e.target.value)}
                  data-testid="input-bas"
                />
              </div>
              <div className="space-y-2">
                <Label>Other Income</Label>
                <Input
                  type="number"
                  placeholder="0.00"
                  value={otherIncome}
                  onChange={(e) => setOtherIncome(e.target.value)}
                  data-testid="input-other-income"
                />
              </div>
            </div>

            <div className="flex items-center justify-between rounded-lg border border-border/50 p-3">
              <div className="flex items-center gap-2">
                <Label htmlFor="bas-grossup" className="cursor-pointer">BAS Gross-Up (1.25x)</Label>
                <Tooltip>
                  <TooltipTrigger asChild>
                    <Info className="w-3.5 h-3.5 text-muted-foreground cursor-help" />
                  </TooltipTrigger>
                  <TooltipContent className="max-w-xs">
                    <p>Lenders vary on BAS treatment. The default 1.25x gross-up reflects tax-free benefit. Toggle off to use face value (1.0x) if your lender requires it.</p>
                  </TooltipContent>
                </Tooltip>
              </div>
              <Switch
                id="bas-grossup"
                checked={basGrossUpFull}
                onCheckedChange={setBasGrossUpFull}
                data-testid="switch-bas-grossup"
              />
            </div>

            <div className="rounded-lg border border-border/50 p-4 space-y-3">
              <div className="space-y-2">
                <Label>VA Disability Income (monthly)</Label>
                <Input
                  type="number"
                  placeholder="0.00"
                  value={vaDisability}
                  onChange={(e) => setVaDisability(e.target.value)}
                  data-testid="input-va-disability"
                />
              </div>
              <div className="flex items-start gap-3 rounded-md bg-muted/50 p-3">
                <Switch
                  id="va-3year"
                  checked={vaDisability3Year}
                  onCheckedChange={setVaDisability3Year}
                  className="mt-0.5"
                  data-testid="switch-va-3year"
                />
                <div>
                  <Label htmlFor="va-3year" className="cursor-pointer text-sm font-medium">
                    VA disability income will continue for 3+ years
                  </Label>
                  <p className="text-xs text-muted-foreground mt-1">
                    Per Fannie Mae B3-3.1-09, VA disability income can only be grossed up (1.25x) if the borrower confirms it is expected to continue for at least 3 years. Without this confirmation, it will not be counted.
                  </p>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="border-border/50">
          <CardHeader className="pb-3">
            <div className="flex items-center justify-between">
              <h2 className="text-xl font-bold flex items-center gap-2">
                <Home className="w-5 h-5 text-primary" />
                Debts & Mortgage
              </h2>
              <Button variant="outline" size="sm" onClick={addDebt} className="gap-1" data-testid="btn-add-debt">
                <Plus className="w-4 h-4" /> Add Debt
              </Button>
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label>Proposed Monthly Mortgage (PITI)</Label>
              <Input
                type="number"
                placeholder="0.00"
                value={proposedMortgage}
                onChange={(e) => setProposedMortgage(e.target.value)}
                data-testid="input-mortgage"
              />
            </div>

            {debts.length === 0 && (
              <div className="text-center py-4 text-muted-foreground text-sm">
                No debts added. Click "Add Debt" to include monthly obligations.
              </div>
            )}

            {debts.map((debt, i) => (
              <div key={i} className="flex items-end gap-2 rounded-lg border border-border/50 p-3">
                <div className="flex-1 space-y-2">
                  <Label>Name</Label>
                  <Input
                    placeholder="e.g. Car loan"
                    value={debt.name}
                    onChange={(e) => updateDebt(i, "name", e.target.value)}
                  />
                </div>
                <div className="w-32 space-y-2">
                  <Label>Monthly</Label>
                  <Input
                    type="number"
                    placeholder="0.00"
                    value={debt.monthlyPayment}
                    onChange={(e) => updateDebt(i, "monthlyPayment", e.target.value)}
                  />
                </div>
                <div className="w-32 space-y-2">
                  <Label>Balance</Label>
                  <Input
                    type="number"
                    placeholder="Optional"
                    value={debt.balance}
                    onChange={(e) => updateDebt(i, "balance", e.target.value)}
                  />
                </div>
                <Button variant="ghost" size="icon" onClick={() => removeDebt(i)} className="flex-shrink-0" aria-label="Remove debt entry">
                  <Trash2 className="w-4 h-4 text-muted-foreground hover:text-destructive" />
                </Button>
              </div>
            ))}
          </CardContent>
        </Card>

        <Card className="border-border/50">
          <CardHeader className="pb-3">
            <h2 className="text-xl font-bold flex items-center gap-2">
              <Calculator className="w-5 h-5 text-primary" />
              VA Residual Income Details
            </h2>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid sm:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Region</Label>
                <Select value={region} onValueChange={setRegion}>
                  <SelectTrigger data-testid="select-region">
                    <SelectValue placeholder="Select region" />
                  </SelectTrigger>
                  <SelectContent>
                    {REGIONS.map((r) => (
                      <SelectItem key={r.value} value={r.value}>{r.label}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>Family Size</Label>
                <Input
                  type="number"
                  min={1}
                  max={10}
                  value={familySize}
                  onChange={(e) => setFamilySize(e.target.value)}
                  data-testid="input-family-size"
                />
              </div>
              <div className="space-y-2">
                <Label>Home Square Footage</Label>
                <Input
                  type="number"
                  placeholder="e.g. 2000"
                  value={squareFootage}
                  onChange={(e) => setSquareFootage(e.target.value)}
                  data-testid="input-sqft"
                />
                <p className="text-xs text-muted-foreground">Used for VA maintenance/utility deduction ($0.14/sqft)</p>
              </div>
            </div>

            <div className="border-t border-border/50 pt-4">
              <h3 className="font-semibold text-sm mb-3">Tax & Expense Estimates</h3>
              <div className="grid sm:grid-cols-3 gap-4">
                <div className="space-y-2">
                  <Label>Federal Tax</Label>
                  <Input
                    type="number"
                    placeholder="0.00"
                    value={federalTax}
                    onChange={(e) => setFederalTax(e.target.value)}
                  />
                </div>
                <div className="space-y-2">
                  <Label>State Tax</Label>
                  <Input
                    type="number"
                    placeholder="0.00"
                    value={stateTax}
                    onChange={(e) => setStateTax(e.target.value)}
                  />
                </div>
                <div className="space-y-2">
                  <Label>FICA Tax</Label>
                  <Input
                    type="number"
                    placeholder="0.00"
                    value={ficaTax}
                    onChange={(e) => setFicaTax(e.target.value)}
                  />
                </div>
              </div>
            </div>

            <div className="grid sm:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Childcare Costs</Label>
                <Input
                  type="number"
                  placeholder="0.00"
                  value={childcareCosts}
                  onChange={(e) => setChildcareCosts(e.target.value)}
                />
              </div>
              <div className="space-y-2">
                <Label>Job-Related Expenses</Label>
                <Input
                  type="number"
                  placeholder="0.00"
                  value={jobRelatedExpenses}
                  onChange={(e) => setJobRelatedExpenses(e.target.value)}
                />
              </div>
            </div>
          </CardContent>
        </Card>

        <Button
          onClick={handleCalculate}
          className="w-full font-semibold gap-2"
          size="lg"
          disabled={calculateDti.isPending}
          data-testid="btn-calculate-dti"
        >
          <Calculator className="w-5 h-5" />
          {calculateDti.isPending ? "Calculating..." : "Calculate DTI & Residual Income"}
        </Button>

        {result && (
          <>
            <Card className="border-primary/30 bg-primary/5">
              <CardHeader className="pb-3">
                <h2 className="text-xl font-bold">DTI Results</h2>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="grid sm:grid-cols-2 gap-4">
                  <div className="rounded-lg bg-background p-4 border border-border/50">
                    <p className="text-xs text-muted-foreground mb-1">Conventional DTI</p>
                    <p className={`text-2xl font-bold ${result.conventionalDti <= 43 ? "text-green-600" : result.conventionalDti <= 50 ? "text-yellow-600" : "text-red-600"}`}>
                      {formatPercent(result.conventionalDti)}
                    </p>
                    <p className="text-xs text-muted-foreground mt-1">
                      Income: {formatCurrency(result.qualifyingIncome)}/mo
                    </p>
                  </div>
                  <div className="rounded-lg bg-background p-4 border border-border/50">
                    <p className="text-xs text-muted-foreground mb-1">VA-Adjusted DTI</p>
                    <p className={`text-2xl font-bold ${result.vaAdjustedDti <= 41 ? "text-green-600" : result.vaAdjustedDti <= 50 ? "text-yellow-600" : "text-red-600"}`}>
                      {formatPercent(result.vaAdjustedDti)}
                    </p>
                    <p className="text-xs text-muted-foreground mt-1">
                      Income: {formatCurrency(result.vaQualifyingIncome)}/mo
                    </p>
                  </div>
                </div>

                <div className="rounded-lg bg-background p-4 border border-border/50">
                  <p className="text-xs text-muted-foreground mb-1">Total Monthly Debts</p>
                  <p className="text-xl font-bold">{formatCurrency(result.totalMonthlyDebts)}</p>
                </div>

                <div className={`rounded-lg p-4 border ${result.residualIncomePass ? "border-green-300 bg-green-50 dark:bg-green-950/30" : "border-red-300 bg-red-50 dark:bg-red-950/30"}`}>
                  <div className="flex items-center gap-2 mb-2">
                    {result.residualIncomePass ? (
                      <CheckCircle2 className="w-5 h-5 text-green-600" />
                    ) : (
                      <XCircle className="w-5 h-5 text-red-600" />
                    )}
                    <h3 className="font-semibold">VA Residual Income</h3>
                  </div>
                  <div className="grid sm:grid-cols-3 gap-3 text-sm">
                    <div>
                      <p className="text-muted-foreground">Your Residual</p>
                      <p className="font-bold text-lg">{formatCurrency(result.residualIncome)}</p>
                    </div>
                    <div>
                      <p className="text-muted-foreground">Required</p>
                      <p className="font-bold text-lg">{formatCurrency(result.residualIncomeRequired)}</p>
                    </div>
                    <div>
                      <p className="text-muted-foreground">Maint/Utility</p>
                      <p className="font-bold text-lg">{formatCurrency(result.maintenanceUtility)}</p>
                    </div>
                  </div>
                  <p className="text-xs text-muted-foreground mt-2">
                    {result.residualIncomePass
                      ? "Your residual income meets the VA regional threshold."
                      : "Your residual income is below the VA regional threshold. Consider reducing debts or increasing income."}
                  </p>
                </div>

                <div className="rounded-lg bg-background p-4 border border-border/50">
                  <h3 className="font-semibold text-sm mb-3">Income Breakdown</h3>
                  <div className="grid sm:grid-cols-2 gap-2 text-sm">
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Base Pay</span>
                      <span>{formatCurrency(result.incomeBreakdown.basePay)}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">BAH (grossed up)</span>
                      <span>{formatCurrency(result.incomeBreakdown.bahGrossedUp)}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">BAS (grossed up)</span>
                      <span>{formatCurrency(result.incomeBreakdown.basGrossedUp)}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">VA Disability (grossed up)</span>
                      <span>{formatCurrency(result.incomeBreakdown.vaDisabilityGrossedUp)}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Other Income</span>
                      <span>{formatCurrency(result.incomeBreakdown.otherIncome)}</span>
                    </div>
                  </div>
                </div>

                <Show when="signed-in">
                  <Button
                    variant="outline"
                    className="w-full gap-2"
                    onClick={handleSave}
                    disabled={saveDtiSnapshot.isPending}
                    data-testid="btn-save-dti"
                  >
                    <Save className="w-4 h-4" />
                    {saveDtiSnapshot.isPending ? "Saving..." : "Save DTI Snapshot"}
                  </Button>
                </Show>
              </CardContent>
            </Card>

            <Card className="border-yellow-300/50 bg-yellow-50/50 dark:bg-yellow-950/10">
              <CardContent className="p-4">
                <div className="flex items-start gap-3">
                  <AlertTriangle className="w-5 h-5 text-yellow-600 flex-shrink-0 mt-0.5" />
                  <div className="text-sm">
                    <p className="font-semibold text-yellow-800 dark:text-yellow-200">Educational Estimate Only</p>
                    <p className="text-yellow-700 dark:text-yellow-300 mt-1">
                      This calculator provides estimates for educational purposes only. We are not a lender and these results do not constitute a pre-qualification or pre-approval. DTI requirements and residual income thresholds may vary by lender. Always verify your qualification status with a VA-approved loan officer.
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </>
        )}

        {snapshots && snapshots.length > 0 && (
          <Card className="border-border/50">
            <CardHeader className="pb-3">
              <h2 className="text-xl font-bold">Saved Snapshots</h2>
            </CardHeader>
            <CardContent>
              <div className="space-y-2">
                {snapshots.map((snap) => {
                  const snapResults = snap.results as Record<string, unknown>;
                  return (
                    <div key={snap.id} className="flex items-center justify-between rounded-lg border border-border/50 p-3">
                      <div>
                        <p className="text-sm font-medium">
                          Conv: {formatPercent((snapResults.conventionalDti as number) ?? 0)} | VA: {formatPercent((snapResults.vaAdjustedDti as number) ?? 0)}
                        </p>
                        <p className="text-xs text-muted-foreground">
                          {new Date(snap.createdAt).toLocaleDateString()}
                        </p>
                      </div>
                      <div className="flex items-center gap-1">
                        {(snapResults.residualIncomePass as boolean) ? (
                          <CheckCircle2 className="w-4 h-4 text-green-600" />
                        ) : (
                          <XCircle className="w-4 h-4 text-red-600" />
                        )}
                        <span className="text-xs text-muted-foreground">Residual</span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}
