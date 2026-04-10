import { useState } from "react";
import { useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import {
  Users, ChevronRight, ChevronLeft, Home, Package,
  Rocket, DollarSign, BarChart3, CheckCircle2, AlertCircle,
} from "lucide-react";

const API_BASE = import.meta.env.BASE_URL.replace(/\/$/, "");

const PARTNER_STATUS_OPTIONS = [
  { value: "active_duty", label: "Active duty" },
  { value: "guard_reserve", label: "Guard or Reserve" },
  { value: "transitioning", label: "Transitioning out" },
  { value: "veteran", label: "Veteran" },
  { value: "dual_military", label: "I'm also in the military (dual military)" },
];

const EMPLOYMENT_OPTIONS = [
  { value: "full_time", label: "Working full-time", showIncome: true },
  { value: "part_time", label: "Working part-time", showIncome: true },
  { value: "self_employed", label: "Self-employed", showIncome: true },
  { value: "job_hunting", label: "Job hunting after PCS", showIncome: false },
  { value: "stay_at_home", label: "Stay-at-home parent", showIncome: false },
  { value: "in_school", label: "In school or retraining", showIncome: false },
];

const CONCERN_OPTIONS = [
  { value: "home_purchase", label: "We're buying a home", icon: Home, route: "/dashboard/household" },
  { value: "pcs", label: "We have a PCS coming up", icon: Package, route: "/dashboard/pcs" },
  { value: "deployment", label: "My partner is deploying", icon: Rocket, route: "/dashboard/deployment-manager" },
  { value: "benefits", label: "Understanding our military benefits", icon: DollarSign, route: "/dashboard/spouse" },
  { value: "budgeting", label: "General budgeting and planning", icon: BarChart3, route: "/dashboard/household" },
];

export function SpouseOnboardingPage() {
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const [step, setStep] = useState(1);

  const params = new URLSearchParams(window.location.search);
  const prefilledCode = params.get("invite") || "";

  const [inviteCode, setInviteCode] = useState(prefilledCode);
  const [codeValid, setCodeValid] = useState<boolean | null>(null);
  const [partnerStatus, setPartnerStatus] = useState("");
  const [employmentStatus, setEmploymentStatus] = useState("");
  const [monthlyIncome, setMonthlyIncome] = useState("");
  const [monthsUnemployed, setMonthsUnemployed] = useState("");
  const [primaryConcern, setPrimaryConcern] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const validateCode = async () => {
    if (!inviteCode) {
      setCodeValid(null);
      return;
    }
    try {
      const res = await fetch(`${API_BASE}/api/household/invite/validate?code=${encodeURIComponent(inviteCode)}`);
      const data = await res.json();
      setCodeValid(data.valid);
    } catch {
      setCodeValid(false);
    }
  };

  const handleFinish = async () => {
    setSubmitting(true);
    try {
      if (inviteCode && codeValid) {
        const joinRes = await fetch(`${API_BASE}/api/household/join`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          credentials: "include",
          body: JSON.stringify({ inviteToken: inviteCode }),
        });
        if (!joinRes.ok) {
          const joinData = await joinRes.json().catch(() => ({}));
          toast({ title: "Could not join household", description: joinData.error || "The invite code may have expired. You can link later from your dashboard.", variant: "destructive" });
        }
      }

      const showIncome = EMPLOYMENT_OPTIONS.find(e => e.value === employmentStatus)?.showIncome;

      const profileRes = await fetch(`${API_BASE}/api/spouse/profile`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({
          employmentStatus,
          monthlyIncome: showIncome ? parseFloat(monthlyIncome) || 0 : 0,
          incomeIsTaxable: true,
          monthsUnemployedAfterLastPcs: employmentStatus === "job_hunting" ? parseInt(monthsUnemployed) || 0 : null,
          primaryConcern,
        }),
      });

      if (!profileRes.ok) {
        const profileData = await profileRes.json().catch(() => ({}));
        toast({ title: "Error", description: profileData.error || "Could not save your profile. Please try again.", variant: "destructive" });
        return;
      }

      const route = CONCERN_OPTIONS.find(c => c.value === primaryConcern)?.route || "/dashboard";
      toast({ title: "Welcome to MilFi!", description: "Your spouse profile has been created." });
      setLocation(route);
    } catch {
      toast({ title: "Error", description: "Something went wrong. Please try again.", variant: "destructive" });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="container mx-auto px-4 py-10 md:py-16 max-w-lg">
      <div className="flex items-center justify-center gap-2 mb-8">
        {[1, 2, 3, 4].map(s => (
          <div
            key={s}
            className={`w-2.5 h-2.5 rounded-full transition-colors ${
              s === step ? "bg-primary" : s < step ? "bg-primary/50" : "bg-muted"
            }`}
          />
        ))}
      </div>

      {step === 1 && (
        <div>
          <div className="text-center mb-8">
            <Users className="w-12 h-12 mx-auto mb-4 text-primary" />
            <h1 className="text-2xl font-bold">Do you have an invite code?</h1>
            <p className="mt-2 text-muted-foreground">Enter the code from your partner to link your households.</p>
          </div>

          <Card className="border-border/50 mb-6">
            <CardContent className="p-6 space-y-4">
              <div className="space-y-2">
                <Label>Invite Code</Label>
                <Input
                  placeholder="e.g. A3F9B2"
                  value={inviteCode}
                  onChange={(e) => {
                    setInviteCode(e.target.value.toUpperCase());
                    setCodeValid(null);
                  }}
                  onBlur={validateCode}
                  className="text-center text-lg tracking-widest font-mono"
                  maxLength={6}
                />
              </div>

              {codeValid === true && (
                <div className="flex items-center gap-2 p-3 bg-green-500/10 border border-green-500/20 rounded-lg">
                  <CheckCircle2 className="w-4 h-4 text-green-500" />
                  <p className="text-sm">Valid code! You'll be linked after completing setup.</p>
                </div>
              )}
              {codeValid === false && (
                <div className="flex items-center gap-2 p-3 bg-destructive/10 border border-destructive/20 rounded-lg">
                  <AlertCircle className="w-4 h-4 text-destructive" />
                  <p className="text-sm">Invalid or expired code. You can continue without one.</p>
                </div>
              )}
            </CardContent>
          </Card>

          <div className="flex gap-3">
            <Button onClick={() => setStep(2)} className="flex-1 font-semibold gap-2">
              Continue <ChevronRight className="w-4 h-4" />
            </Button>
          </div>
          <button onClick={() => { setInviteCode(""); setStep(2); }} className="w-full text-center text-sm text-muted-foreground mt-4 hover:underline">
            Don't have a code? Continue without one
          </button>
        </div>
      )}

      {step === 2 && (
        <div>
          <div className="text-center mb-8">
            <h1 className="text-2xl font-bold">Your partner's status</h1>
          </div>

          <Card className="border-border/50 mb-6">
            <CardContent className="p-6 space-y-3" role="radiogroup" aria-label="Partner status">
              {PARTNER_STATUS_OPTIONS.map(opt => (
                <button
                  key={opt.value}
                  onClick={() => {
                    setPartnerStatus(opt.value);
                    if (opt.value === "dual_military") {
                      setLocation("/dashboard");
                    }
                  }}
                  role="radio"
                  aria-checked={partnerStatus === opt.value}
                  className={`w-full text-left p-4 rounded-lg border transition-colors ${
                    partnerStatus === opt.value ? "border-primary bg-primary/5" : "border-border/50 hover:border-primary/30"
                  }`}
                >
                  <span className="text-sm font-medium">{opt.label}</span>
                </button>
              ))}
            </CardContent>
          </Card>

          <div className="flex gap-3">
            <Button onClick={() => setStep(1)} variant="outline" className="gap-2">
              <ChevronLeft className="w-4 h-4" /> Back
            </Button>
            <Button onClick={() => setStep(3)} disabled={!partnerStatus} className="flex-1 font-semibold gap-2">
              Continue <ChevronRight className="w-4 h-4" />
            </Button>
          </div>
        </div>
      )}

      {step === 3 && (
        <div>
          <div className="text-center mb-8">
            <h1 className="text-2xl font-bold">Your work situation</h1>
          </div>

          <Card className="border-border/50 mb-6">
            <CardContent className="p-6 space-y-3" role="radiogroup" aria-label="Employment status">
              {EMPLOYMENT_OPTIONS.map(opt => (
                <button
                  key={opt.value}
                  onClick={() => setEmploymentStatus(opt.value)}
                  role="radio"
                  aria-checked={employmentStatus === opt.value}
                  className={`w-full text-left p-4 rounded-lg border transition-colors ${
                    employmentStatus === opt.value ? "border-primary bg-primary/5" : "border-border/50 hover:border-primary/30"
                  }`}
                >
                  <span className="text-sm font-medium">{opt.label}</span>
                </button>
              ))}

              {EMPLOYMENT_OPTIONS.find(e => e.value === employmentStatus)?.showIncome && (
                <div className="pt-4 space-y-2">
                  <Label>Your monthly take-home income (after taxes)</Label>
                  <Input
                    type="number"
                    placeholder="3000"
                    value={monthlyIncome}
                    onChange={(e) => setMonthlyIncome(e.target.value)}
                  />
                  <p className="text-xs text-muted-foreground">
                    This helps calculate your household DTI for VA loan qualification.
                  </p>
                  <p className="text-xs text-muted-foreground">
                    Your income data never leaves MilFi. We do not share it with lenders.
                  </p>
                </div>
              )}

              {employmentStatus === "job_hunting" && (
                <div className="pt-4 space-y-2">
                  <Label>How many months have you been looking?</Label>
                  <Input
                    type="number"
                    placeholder="5"
                    value={monthsUnemployed}
                    onChange={(e) => setMonthsUnemployed(e.target.value)}
                  />
                </div>
              )}
            </CardContent>
          </Card>

          <div className="flex gap-3">
            <Button onClick={() => setStep(2)} variant="outline" className="gap-2">
              <ChevronLeft className="w-4 h-4" /> Back
            </Button>
            <Button onClick={() => setStep(4)} disabled={!employmentStatus} className="flex-1 font-semibold gap-2">
              Continue <ChevronRight className="w-4 h-4" />
            </Button>
          </div>
        </div>
      )}

      {step === 4 && (
        <div>
          <div className="text-center mb-8">
            <h1 className="text-2xl font-bold">What's your biggest financial focus?</h1>
            <p className="mt-2 text-muted-foreground">This determines your first dashboard view.</p>
          </div>

          <Card className="border-border/50 mb-6">
            <CardContent className="p-6 space-y-3" role="radiogroup" aria-label="Financial focus">
              {CONCERN_OPTIONS.map(opt => {
                const Icon = opt.icon;
                return (
                  <button
                    key={opt.value}
                    onClick={() => setPrimaryConcern(opt.value)}
                    role="radio"
                    aria-checked={primaryConcern === opt.value}
                    className={`w-full text-left p-4 rounded-lg border transition-colors flex items-center gap-3 ${
                      primaryConcern === opt.value ? "border-primary bg-primary/5" : "border-border/50 hover:border-primary/30"
                    }`}
                  >
                    <Icon className="w-5 h-5 text-primary flex-shrink-0" />
                    <span className="text-sm font-medium">{opt.label}</span>
                  </button>
                );
              })}
            </CardContent>
          </Card>

          <div className="flex gap-3">
            <Button onClick={() => setStep(3)} variant="outline" className="gap-2">
              <ChevronLeft className="w-4 h-4" /> Back
            </Button>
            <Button onClick={handleFinish} disabled={!primaryConcern || submitting} className="flex-1 font-semibold">
              {submitting ? "Setting up..." : "Get Started"}
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
