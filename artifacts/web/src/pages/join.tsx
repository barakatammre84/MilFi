import { useState, useEffect } from "react";
import { useLocation, Link } from "wouter";
import { Show, useUser } from "@clerk/react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { useToast } from "@/hooks/use-toast";
import { Star, Users, AlertCircle, CheckCircle2, Crown } from "lucide-react";

const API_BASE = import.meta.env.BASE_URL.replace(/\/$/, "");

export function JoinPage() {
  return (
    <>
      <Show when="signed-out">
        <JoinLanding />
      </Show>
      <Show when="signed-in">
        <JoinRedeem />
      </Show>
    </>
  );
}

function JoinLanding() {
  const [, setLocation] = useLocation();
  const params = new URLSearchParams(window.location.search);
  const code = params.get("code") || "";
  const [inviteCode, setInviteCode] = useState(code);
  const [validating, setValidating] = useState(false);
  const [valid, setValid] = useState<boolean | null>(null);
  const [errorMsg, setErrorMsg] = useState("");

  useEffect(() => {
    if (code) {
      validateCode(code);
    }
  }, []);

  const validateCode = async (c: string) => {
    setValidating(true);
    try {
      const res = await fetch(`${API_BASE}/api/household/invite/validate?code=${encodeURIComponent(c)}`);
      const data = await res.json();
      if (data.valid) {
        setValid(true);
      } else {
        setValid(false);
        setErrorMsg(data.error || "Invalid invite code");
      }
    } catch {
      setValid(false);
      setErrorMsg("Could not validate invite code");
    } finally {
      setValidating(false);
    }
  };

  const basePath = import.meta.env.BASE_URL.replace(/\/$/, "");

  return (
    <div className="container mx-auto px-4 py-16 max-w-lg">
      <div className="text-center mb-8">
        <div className="w-16 h-16 mx-auto mb-4 rounded-xl bg-primary/10 flex items-center justify-center">
          <Users className="w-8 h-8 text-primary" />
        </div>
        <h1 className="text-2xl font-bold">Join a MilFi Household</h1>
        <p className="mt-2 text-muted-foreground">
          You've been invited to join a military household on MilFi.
        </p>
      </div>

      <Card className="border-border/50">
        <CardContent className="p-6 space-y-6">
          {valid === true && (
            <div className="flex items-center gap-3 p-4 bg-green-500/10 border border-green-500/20 rounded-lg">
              <CheckCircle2 className="w-5 h-5 text-green-500 flex-shrink-0" />
              <div>
                <p className="font-medium text-sm">Valid invite code</p>
                <p className="text-xs text-muted-foreground">Sign up to join this household</p>
              </div>
            </div>
          )}

          {valid === false && (
            <div className="flex items-center gap-3 p-4 bg-destructive/10 border border-destructive/20 rounded-lg">
              <AlertCircle className="w-5 h-5 text-destructive flex-shrink-0" />
              <div>
                <p className="font-medium text-sm">{errorMsg}</p>
              </div>
            </div>
          )}

          {!code && (
            <div className="space-y-3">
              <label className="text-sm font-medium">Enter invite code from your partner</label>
              <Input
                placeholder="e.g. A3F9B2"
                value={inviteCode}
                onChange={(e) => setInviteCode(e.target.value.toUpperCase())}
                className="text-center text-lg tracking-widest font-mono"
                maxLength={6}
              />
              <Button
                onClick={() => validateCode(inviteCode)}
                disabled={!inviteCode || validating}
                className="w-full"
              >
                {validating ? "Validating..." : "Validate Code"}
              </Button>
            </div>
          )}

          <Link href={`/sign-up?invite=${inviteCode || code}`}>
            <Button className="w-full font-semibold gap-2" size="lg">
              <Star className="w-4 h-4 fill-current" />
              Sign Up to Join Household
            </Button>
          </Link>

          <p className="text-xs text-center text-muted-foreground">
            Don't have a code? <Link href="/sign-up" className="text-primary hover:underline">Sign up without one</Link>
          </p>
        </CardContent>
      </Card>
    </div>
  );
}

function JoinRedeem() {
  const { user } = useUser();
  const { toast } = useToast();
  const [, setLocation] = useLocation();
  const params = new URLSearchParams(window.location.search);
  const code = params.get("code") || "";
  const [inviteCode, setInviteCode] = useState(code);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);

  const handleJoin = async () => {
    if (!inviteCode) return;
    setLoading(true);
    setError("");
    try {
      const res = await fetch(`${API_BASE}/api/household/join`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ inviteToken: inviteCode }),
      });
      const data = await res.json();
      if (data.success) {
        setSuccess(true);
        try {
          await fetch(`${API_BASE}/api/analytics/event`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            credentials: "include",
            body: JSON.stringify({ eventType: "household_joined", eventData: { source: "join_page" } }),
          });
        } catch {}
      } else {
        setError(data.error || "Failed to join household");
      }
    } catch {
      setError("Something went wrong");
    } finally {
      setLoading(false);
    }
  };

  if (success) {
    return (
      <div className="container mx-auto px-4 py-16 max-w-lg">
        <div className="text-center mb-6">
          <div className="w-16 h-16 mx-auto mb-4 rounded-xl bg-green-500/10 flex items-center justify-center">
            <CheckCircle2 className="w-8 h-8 text-green-500" />
          </div>
          <h1 className="text-2xl font-bold mb-2">Welcome to the household!</h1>
          <p className="text-muted-foreground mb-6">You're now linked with your partner on MilFi.</p>
        </div>

        <JoinFamilyProUpsell />

        <Button onClick={() => setLocation("/dashboard")} className="w-full mt-6 font-semibold">
          Go to Dashboard
        </Button>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-16 max-w-lg">
      <div className="text-center mb-8">
        <div className="w-16 h-16 mx-auto mb-4 rounded-xl bg-primary/10 flex items-center justify-center">
          <Users className="w-8 h-8 text-primary" />
        </div>
        <h1 className="text-2xl font-bold">Join Household</h1>
        <p className="mt-2 text-muted-foreground">
          Enter your invite code to link with your partner's household.
        </p>
      </div>

      <Card className="border-border/50">
        <CardContent className="p-6 space-y-5">
          {error && (
            <div className="flex items-center gap-3 p-4 bg-destructive/10 border border-destructive/20 rounded-lg">
              <AlertCircle className="w-5 h-5 text-destructive flex-shrink-0" />
              <p className="text-sm">{error}</p>
            </div>
          )}

          <div className="space-y-3">
            <label className="text-sm font-medium">Invite Code</label>
            <Input
              placeholder="e.g. A3F9B2"
              value={inviteCode}
              onChange={(e) => setInviteCode(e.target.value.toUpperCase())}
              className="text-center text-lg tracking-widest font-mono"
              maxLength={6}
            />
          </div>

          <Button onClick={handleJoin} disabled={!inviteCode || loading} className="w-full font-semibold">
            {loading ? "Joining..." : "Join Household"}
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}

function JoinFamilyProUpsell() {
  const [billingCycle, setBillingCycle] = useState<"monthly" | "yearly">("monthly");
  const [loading, setLoading] = useState(false);
  const { toast } = useToast();

  useEffect(() => {
    fetch(`${API_BASE}/api/analytics/event`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      credentials: "include",
      body: JSON.stringify({ eventType: "family_pro_impression", eventData: { context: "spouse_join" } }),
    }).catch(() => {});
  }, []);

  const handleUpgrade = async () => {
    setLoading(true);
    try {
      await fetch(`${API_BASE}/api/analytics/event`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ eventType: "family_pro_click", eventData: { context: "spouse_join", billingCycle } }),
      });

      const res = await fetch(`${API_BASE}/api/stripe/products-with-prices`);
      const { data: products } = await res.json();

      const familyProduct = products?.find((p: { name: string }) =>
        p.name.toLowerCase().includes("family")
      );
      const product = familyProduct || products?.[0];

      if (!product) {
        toast({ title: "Coming Soon", description: "Family Pro is being set up. Check back shortly." });
        return;
      }

      interface PriceEntry {
        id: string;
        unit_amount: number;
        recurring: string | { interval: string } | null;
        active: boolean;
      }

      function getInterval(p: PriceEntry): string | undefined {
        const recurring = typeof p.recurring === "string" ? JSON.parse(p.recurring) : p.recurring;
        return recurring?.interval;
      }

      const prices = product.prices || [];
      let targetPrice: PriceEntry | undefined;
      if (billingCycle === "yearly") {
        targetPrice = prices.find((p: PriceEntry) => getInterval(p) === "year");
      }
      if (!targetPrice) {
        targetPrice = prices.find((p: PriceEntry) => getInterval(p) === "month");
      }

      if (!targetPrice) {
        toast({ title: "Coming Soon", description: "Family Pro pricing is being configured." });
        return;
      }

      const checkoutRes = await fetch(`${API_BASE}/api/stripe/create-checkout-session`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ priceId: targetPrice.id }),
      });

      const checkoutData = await checkoutRes.json();
      if (checkoutData.url) {
        window.location.href = checkoutData.url;
      } else {
        toast({ title: "Error", description: "Could not start checkout.", variant: "destructive" });
      }
    } catch {
      toast({ title: "Error", description: "Something went wrong.", variant: "destructive" });
    } finally {
      setLoading(false);
    }
  };

  return (
    <Card className="border-[#c9a84c]/30 bg-[#c9a84c]/5">
      <CardContent className="p-5">
        <div className="flex items-center gap-2 mb-2">
          <Crown className="w-5 h-5 text-[#c9a84c]" />
          <h3 className="font-semibold">Get the most out of MilFi together</h3>
        </div>
        <p className="text-sm text-muted-foreground mb-4">
          Upgrade to Family Pro for household-level financial tools for both you and your partner.
        </p>
        <ul className="text-xs text-muted-foreground space-y-1.5 mb-4">
          <li className="flex items-center gap-1.5">
            <CheckCircle2 className="w-3 h-3 text-[#c9a84c]" /> Combined household DTI tracking
          </li>
          <li className="flex items-center gap-1.5">
            <CheckCircle2 className="w-3 h-3 text-[#c9a84c]" /> Deployment finance manager
          </li>
          <li className="flex items-center gap-1.5">
            <CheckCircle2 className="w-3 h-3 text-[#c9a84c]" /> Spouse career income planner
          </li>
          <li className="flex items-center gap-1.5">
            <CheckCircle2 className="w-3 h-3 text-[#c9a84c]" /> All Pro features for both accounts
          </li>
        </ul>
        <div className="flex items-center gap-2 mb-3" role="radiogroup" aria-label="Billing cycle">
          <button
            onClick={() => setBillingCycle("monthly")}
            role="radio"
            aria-checked={billingCycle === "monthly"}
            className={`text-xs px-3 py-1 rounded-full transition-colors ${
              billingCycle === "monthly"
                ? "bg-[#c9a84c] text-[#0a1628] font-semibold"
                : "text-muted-foreground border border-border/50"
            }`}
          >
            $14.99/mo
          </button>
          <button
            onClick={() => setBillingCycle("yearly")}
            role="radio"
            aria-checked={billingCycle === "yearly"}
            className={`text-xs px-3 py-1 rounded-full transition-colors ${
              billingCycle === "yearly"
                ? "bg-[#c9a84c] text-[#0a1628] font-semibold"
                : "text-muted-foreground border border-border/50"
            }`}
          >
            $119.99/yr (save 33%)
          </button>
        </div>
        <Button
          onClick={handleUpgrade}
          disabled={loading}
          size="sm"
          className="w-full font-semibold gap-2 bg-[#c9a84c] hover:bg-[#b8973f] text-[#0a1628]"
        >
          <Star className="w-3.5 h-3.5 fill-current" />
          {loading ? "Loading..." : "Upgrade to Family Pro"}
        </Button>
      </CardContent>
    </Card>
  );
}
