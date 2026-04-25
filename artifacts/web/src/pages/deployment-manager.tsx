import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { useToast } from "@/hooks/use-toast";
import { useGetUserProfile } from "@workspace/api-client-react";
import { asUserRole, isServiceMemberRole } from "@workspace/shared";
import {
  Shield, Calendar, DollarSign, Target, AlertTriangle,
  ExternalLink, CheckSquare, Square, ChevronRight,
} from "lucide-react";

const API_BASE = import.meta.env.BASE_URL.replace(/\/$/, "");

function formatCurrency(amount: number): string {
  return new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(amount);
}

const BUDGET_CATEGORIES = [
  "Housing", "Food", "Childcare", "Transportation",
  "Utilities", "Entertainment", "Emergency", "Savings",
] as const;

interface DeploymentData {
  deployment: {
    id: number;
    deploymentStart: string;
    deploymentEndEstimated: string | null;
    locationType: string;
    monthlyBudget: string | null;
    savingsGoal: string | null;
    spouseFinanceManager: boolean;
  } | null;
  active: boolean;
}

export function DeploymentManagerPage() {
  const { data: profile } = useGetUserProfile();
  const { toast } = useToast();
  const [deploymentData, setDeploymentData] = useState<DeploymentData | null>(null);
  const [loading, setLoading] = useState(true);

  const isSM = isServiceMemberRole(asUserRole(profile?.userRole));

  useEffect(() => {
    fetchDeployment();
  }, []);

  const fetchDeployment = async () => {
    try {
      const res = await fetch(`${API_BASE}/api/deployment`, { credentials: "include" });
      const data = await res.json();
      setDeploymentData(data);
    } catch {
      toast({ title: "Error", description: "Could not load deployment data", variant: "destructive" });
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="container mx-auto px-4 py-16 text-center">
        <div className="animate-pulse space-y-4">
          <div className="h-8 bg-muted rounded w-1/3 mx-auto" />
          <div className="h-4 bg-muted rounded w-1/2 mx-auto" />
        </div>
      </div>
    );
  }

  if (!deploymentData?.active && isSM) {
    return <ActivateDeploymentForm onActivated={fetchDeployment} />;
  }

  if (!deploymentData?.active) {
    return (
      <div className="container mx-auto px-4 py-16 max-w-lg text-center">
        <Shield className="w-12 h-12 mx-auto mb-4 text-muted-foreground" />
        <h1 className="text-2xl font-bold mb-2">Deployment Mode</h1>
        <p className="text-muted-foreground">
          Deployment mode is not active for your household. Your service member can activate it from their dashboard.
        </p>
      </div>
    );
  }

  return <DeploymentDashboard deployment={deploymentData.deployment!} isSM={isSM} />;
}

function ActivateDeploymentForm({ onActivated }: { onActivated: () => void }) {
  const { toast } = useToast();
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [locationType, setLocationType] = useState("conus");
  const [spouseAccess, setSpouseAccess] = useState(true);
  const [budget, setBudget] = useState("");
  const [savingsGoal, setSavingsGoal] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async () => {
    if (!startDate) {
      toast({ title: "Required", description: "Deployment start date is required.", variant: "destructive" });
      return;
    }
    setSubmitting(true);
    try {
      const res = await fetch(`${API_BASE}/api/deployment`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({
          deploymentStart: startDate,
          deploymentEndEstimated: endDate || null,
          locationType,
          spouseFinanceManager: spouseAccess,
          monthlyBudget: budget ? parseFloat(budget) : null,
          savingsGoal: savingsGoal ? parseFloat(savingsGoal) : null,
        }),
      });
      const data = await res.json();
      if (data.id) {
        toast({ title: "Activated", description: "Deployment mode is now active." });
        onActivated();
      } else {
        toast({ title: "Error", description: data.error || "Could not activate deployment", variant: "destructive" });
      }
    } catch {
      toast({ title: "Error", description: "Something went wrong", variant: "destructive" });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="container mx-auto px-4 py-10 md:py-16 max-w-xl">
      <div className="text-center mb-8">
        <Shield className="w-12 h-12 mx-auto mb-4 text-primary" />
        <h1 className="text-2xl font-bold">Activate Deployment Mode</h1>
        <p className="mt-2 text-muted-foreground">Set up your household financial plan for deployment.</p>
      </div>

      <Card className="border-border/50 mb-6">
        <CardContent className="p-6 space-y-5">
          <div className="space-y-2">
            <Label>Deployment Start Date *</Label>
            <Input type="date" value={startDate} onChange={(e) => setStartDate(e.target.value)} />
          </div>

          <div className="space-y-2">
            <Label>Estimated Return Date</Label>
            <Input type="date" value={endDate} onChange={(e) => setEndDate(e.target.value)} />
          </div>

          <div className="space-y-2">
            <Label>Deployment Type</Label>
            <Select value={locationType} onValueChange={setLocationType}>
              <SelectTrigger><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="conus">CONUS Training</SelectItem>
                <SelectItem value="oconus">OCONUS</SelectItem>
                <SelectItem value="combat_zone">Combat Zone</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label>Monthly Household Budget</Label>
            <Input type="number" placeholder="3000" value={budget} onChange={(e) => setBudget(e.target.value)} />
          </div>

          <div className="space-y-2">
            <Label>Savings Goal</Label>
            <Input type="number" placeholder="10000" value={savingsGoal} onChange={(e) => setSavingsGoal(e.target.value)} />
          </div>

          <div className="flex items-center justify-between">
            <Label>Give spouse deployment manager access</Label>
            <Switch checked={spouseAccess} onCheckedChange={setSpouseAccess} />
          </div>

          <Button onClick={handleSubmit} disabled={submitting} className="w-full font-semibold">
            {submitting ? "Activating..." : "Activate Deployment Mode"}
          </Button>
        </CardContent>
      </Card>

      <Card className="border-amber-500/30 bg-amber-500/5">
        <CardContent className="p-4">
          <div className="flex gap-3">
            <AlertTriangle className="w-5 h-5 text-amber-500 flex-shrink-0 mt-0.5" />
            <div className="text-xs text-muted-foreground">
              <p className="font-medium text-foreground mb-1">Important Disclaimer</p>
              <p>
                MilFi's deployment checklist is a financial planning guide only.
                Consult your unit's JAG office for legal documents (POA, wills).
                Always verify allotment and TSP changes with your finance office.
              </p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

function DeploymentDashboard({ deployment, isSM }: { deployment: DeploymentData["deployment"] & {}; isSM: boolean }) {
  const [budgetSpending, setBudgetSpending] = useState<Record<string, number>>(
    Object.fromEntries(BUDGET_CATEGORIES.map(c => [c, 0]))
  );
  const [spouseChecklist, setSpouseChecklist] = useState<Record<string, boolean>>({
    reviewBudget: false,
    scraRequests: false,
    confirmTsp: false,
    trackSavings: false,
  });

  const monthlyBudget = parseFloat(deployment.monthlyBudget || "0");
  const totalSpent = Object.values(budgetSpending).reduce((a, b) => a + b, 0);
  const startDate = new Date(deployment.deploymentStart);
  const now = new Date();
  const monthsDeployed = Math.max(1, Math.ceil((now.getTime() - startDate.getTime()) / (30 * 24 * 60 * 60 * 1000)));

  return (
    <div className="container mx-auto px-4 py-10 md:py-16 max-w-5xl">
      <div className="flex items-center gap-3 mb-2">
        <div className="px-3 py-1 rounded-full bg-primary/10 text-primary text-xs font-semibold flex items-center gap-1">
          <Shield className="w-3 h-3" /> Deployment Mode Active
        </div>
      </div>
      <p className="text-sm text-muted-foreground mb-8">
        Activated on {startDate.toLocaleDateString()}.
        {deployment.deploymentEndEstimated
          ? ` Estimated return: ${new Date(deployment.deploymentEndEstimated).toLocaleDateString()}`
          : " Return date not set."}
      </p>

      <div className="grid lg:grid-cols-2 gap-8 mb-8">
        <Card className="border-border/50">
          <CardHeader className="pb-3">
            <h3 className="font-semibold flex items-center gap-2">
              <Calendar className="w-4 h-4 text-primary" />
              Pre-Deployment (Informational)
            </h3>
            <p className="text-xs text-muted-foreground">Before deployment, your service member should:</p>
          </CardHeader>
          <CardContent className="pt-0 space-y-3">
            {[
              { text: "Update SGLI beneficiary at milConnect", link: "https://milconnect.dmdc.osd.mil" },
              { text: "Establish Power of Attorney (contact unit JAG)", link: null },
              { text: "Set up auto-pay for recurring bills", link: null },
              { text: "Update TSP contribution % for combat zone", link: "https://www.tsp.gov" },
              { text: "Submit SDP enrollment if deploying to combat zone", link: null },
            ].map((item) => (
              <div key={item.text} className="flex items-start gap-3 text-sm">
                <ChevronRight className="w-4 h-4 text-muted-foreground flex-shrink-0 mt-0.5" />
                <span>
                  {item.text}
                  {item.link && (
                    <a href={item.link} target="_blank" rel="noopener noreferrer" className="text-primary hover:underline ml-1 inline-flex items-center gap-0.5">
                      <ExternalLink className="w-3 h-3" />
                    </a>
                  )}
                </span>
              </div>
            ))}
          </CardContent>
        </Card>

        <Card className="border-border/50">
          <CardHeader className="pb-3">
            <h3 className="font-semibold flex items-center gap-2">
              <CheckSquare className="w-4 h-4 text-primary" />
              During Deployment (Spouse Tasks)
            </h3>
            <p className="text-xs text-muted-foreground">Your tasks during deployment:</p>
          </CardHeader>
          <CardContent className="pt-0 space-y-3">
            {[
              { key: "reviewBudget", text: "Review monthly budget vs actual spending" },
              { key: "scraRequests", text: "Submit SCRA rate reduction requests to creditors" },
              { key: "confirmTsp", text: "Confirm TSP contributions showing correctly on LES" },
              { key: "trackSavings", text: "Track deployment savings progress" },
            ].map((item) => (
              <button
                key={item.key}
                onClick={() => setSpouseChecklist(prev => ({ ...prev, [item.key]: !prev[item.key] }))}
                className="flex items-start gap-3 text-sm w-full text-left hover:bg-muted/30 rounded p-1 -m-1"
                role="checkbox"
                aria-checked={!!spouseChecklist[item.key]}
                aria-label={item.text}
              >
                {spouseChecklist[item.key]
                  ? <CheckSquare className="w-4 h-4 text-primary flex-shrink-0 mt-0.5" />
                  : <Square className="w-4 h-4 text-muted-foreground flex-shrink-0 mt-0.5" />
                }
                <span className={spouseChecklist[item.key] ? "line-through text-muted-foreground" : ""}>
                  {item.text}
                </span>
              </button>
            ))}
          </CardContent>
        </Card>
      </div>

      <Card className="border-border/50 mb-8">
        <CardHeader className="pb-3">
          <h3 className="font-semibold flex items-center gap-2">
            <Calendar className="w-4 h-4 text-muted-foreground" />
            Post-Deployment (Reminders)
          </h3>
          <p className="text-xs text-muted-foreground">When your service member returns, remember to:</p>
        </CardHeader>
        <CardContent className="pt-0 space-y-3">
          {[
            "Stop SDP contributions within 90 days",
            "Review and adjust allotments in MyPay",
            "Update SGLI beneficiary if life changes occurred",
          ].map((item) => (
            <div key={item} className="flex items-start gap-3 text-sm">
              <ChevronRight className="w-4 h-4 text-muted-foreground flex-shrink-0 mt-0.5" />
              <span>{item}</span>
            </div>
          ))}
        </CardContent>
      </Card>

      {monthlyBudget > 0 && (
        <Card className="border-border/50">
          <CardHeader className="pb-3">
            <h3 className="font-semibold flex items-center gap-2">
              <DollarSign className="w-4 h-4 text-primary" />
              Deployment Budget Tracker
            </h3>
            <p className="text-xs text-muted-foreground">Month {monthsDeployed} of deployment</p>
          </CardHeader>
          <CardContent className="pt-0 space-y-4">
            {BUDGET_CATEGORIES.map((category) => {
              const spent = budgetSpending[category] || 0;
              const categoryBudget = monthlyBudget / BUDGET_CATEGORIES.length;
              const pct = categoryBudget > 0 ? (spent / categoryBudget) * 100 : 0;
              const color = pct > 100 ? "bg-red-500" : pct > 80 ? "bg-[#c9a84c]" : "bg-green-500";

              return (
                <div key={category} className="space-y-1">
                  <div className="flex items-center justify-between text-sm">
                    <span>{category}</span>
                    <Input
                      type="number"
                      value={spent || ""}
                      onChange={(e) => setBudgetSpending(prev => ({ ...prev, [category]: parseFloat(e.target.value) || 0 }))}
                      className="w-24 h-7 text-right text-xs"
                      placeholder="$0"
                    />
                  </div>
                  <div className="h-2 bg-muted rounded-full overflow-hidden">
                    <div className={`h-full ${color} rounded-full transition-all`} style={{ width: `${Math.min(pct, 100)}%` }} />
                  </div>
                </div>
              );
            })}

            <Card className="border-border/50 mt-4">
              <CardContent className="p-4 text-center">
                <p className="text-sm text-muted-foreground">Total Spent</p>
                <p className="text-2xl font-bold">{formatCurrency(totalSpent)} <span className="text-sm font-normal text-muted-foreground">of {formatCurrency(monthlyBudget)}</span></p>
                <p className={`text-sm font-medium mt-1 ${totalSpent > monthlyBudget ? "text-red-500" : "text-green-500"}`}>
                  {totalSpent > monthlyBudget ? "Over" : "Under"} by {formatCurrency(Math.abs(monthlyBudget - totalSpent))}
                </p>
              </CardContent>
            </Card>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
