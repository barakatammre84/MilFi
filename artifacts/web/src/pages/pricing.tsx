import { useState } from "react";
import { Link } from "wouter";
import { Show, useUser } from "@clerk/react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { useToast } from "@/hooks/use-toast";
import {
  Star, Check, Rocket, FileText, Shield, TrendingUp,
  Calculator, ArrowRight
} from "lucide-react";
const API_BASE = import.meta.env.BASE_URL.replace(/\/$/, "");

function formatPrice(cents: number): string {
  return `$${(cents / 100).toFixed(2)}`;
}

const FREE_FEATURES = [
  "Military Pay Calculator",
  "BAH Rate Lookup",
  "Personalized Dashboard",
  "Save Calculations",
];

const PRO_FEATURES = [
  "Everything in Free",
  "LES Decoder",
  "Deployment Savings Optimizer",
  "SCRA Monitor",
  "Retirement Planner",
  "Priority Support",
];

export function PricingPage() {
  const { toast } = useToast();
  const { user } = useUser();
  const [billingCycle, setBillingCycle] = useState<"monthly" | "yearly">("monthly");
  const [loading, setLoading] = useState(false);

  const handleCheckout = async () => {
    if (!user) {
      window.location.href = `${API_BASE}/sign-up`;
      return;
    }

    setLoading(true);
    try {
      const res = await fetch(`${API_BASE}/api/stripe/products-with-prices`);
      const { data: products } = await res.json();

      if (!products || products.length === 0) {
        toast({ title: "Not Available", description: "Subscription plans are being set up. Please try again shortly.", variant: "destructive" });
        return;
      }

      const product = products[0];
      const prices = product.prices || [];

      interface PriceEntry {
        id: string;
        unit_amount: number;
        currency: string;
        recurring: string | { interval: string } | null;
        active: boolean;
      }

      function getInterval(p: PriceEntry): string | undefined {
        const recurring = typeof p.recurring === 'string' ? JSON.parse(p.recurring) : p.recurring;
        return recurring?.interval;
      }

      let targetPrice: PriceEntry | undefined;
      if (billingCycle === "yearly") {
        targetPrice = prices.find((p: PriceEntry) => getInterval(p) === 'year');
      }
      if (!targetPrice) {
        targetPrice = prices.find((p: PriceEntry) => getInterval(p) === 'month');
      }

      if (!targetPrice) {
        toast({ title: "Error", description: "No pricing available. Please try again later.", variant: "destructive" });
        return;
      }

      const checkoutRes = await fetch(`${API_BASE}/api/stripe/create-checkout-session`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({
          priceId: targetPrice.id,
          email: user.primaryEmailAddress?.emailAddress,
        }),
      });

      const checkoutData = await checkoutRes.json();

      if (checkoutData.url) {
        window.location.href = checkoutData.url;
      } else {
        toast({ title: "Error", description: checkoutData.error || "Failed to start checkout.", variant: "destructive" });
      }
    } catch (err) {
      toast({ title: "Error", description: "Something went wrong. Please try again.", variant: "destructive" });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container mx-auto px-4 py-12 md:py-20 max-w-5xl">
      <div className="text-center mb-12">
        <p className="text-sm font-semibold text-primary uppercase tracking-wider mb-3">Pricing</p>
        <h1 className="text-3xl md:text-5xl font-bold mb-4">
          Upgrade to <span className="text-primary">MilFi Pro</span>
        </h1>
        <p className="text-muted-foreground text-lg max-w-2xl mx-auto">
          Advanced tools to maximize your military compensation. See exactly where your money goes and how to keep more of it.
        </p>
      </div>

      <div className="flex justify-center mb-10">
        <div className="inline-flex items-center gap-1 bg-muted/50 rounded-full p-1" role="radiogroup" aria-label="Billing cycle">
          <button
            onClick={() => setBillingCycle("monthly")}
            role="radio"
            aria-checked={billingCycle === "monthly"}
            className={`px-5 py-2 rounded-full text-sm font-medium transition-all ${
              billingCycle === "monthly"
                ? "bg-primary text-primary-foreground shadow-sm"
                : "text-muted-foreground hover:text-foreground"
            }`}
          >
            Monthly
          </button>
          <button
            onClick={() => setBillingCycle("yearly")}
            role="radio"
            aria-checked={billingCycle === "yearly"}
            className={`px-5 py-2 rounded-full text-sm font-medium transition-all ${
              billingCycle === "yearly"
                ? "bg-primary text-primary-foreground shadow-sm"
                : "text-muted-foreground hover:text-foreground"
            }`}
          >
            Yearly <span className="text-xs opacity-80">Save 17%</span>
          </button>
        </div>
      </div>

      <div className="grid md:grid-cols-2 gap-6 max-w-4xl mx-auto">
        <Card className="border-border/40 bg-card/80 backdrop-blur">
          <CardHeader className="pb-4">
            <div className="flex items-center gap-3 mb-2">
              <div className="w-10 h-10 rounded-xl bg-muted/50 flex items-center justify-center">
                <Calculator className="w-5 h-5 text-muted-foreground" />
              </div>
              <h3 className="text-xl font-bold">Free</h3>
            </div>
            <div className="flex items-baseline gap-1">
              <span className="text-4xl font-bold">$0</span>
              <span className="text-muted-foreground">/month</span>
            </div>
            <p className="text-sm text-muted-foreground mt-2">
              Essential military finance tools at no cost.
            </p>
          </CardHeader>
          <CardContent className="pt-0">
            <ul className="space-y-3">
              {FREE_FEATURES.map((feature) => (
                <li key={feature} className="flex items-center gap-3 text-sm">
                  <Check className="w-4 h-4 text-muted-foreground flex-shrink-0" />
                  {feature}
                </li>
              ))}
            </ul>
            <Show when="signed-out">
              <Link href="/sign-up">
                <Button variant="outline" className="w-full mt-6 font-semibold">
                  Get Started Free
                </Button>
              </Link>
            </Show>
            <Show when="signed-in">
              <Link href="/dashboard">
                <Button variant="outline" className="w-full mt-6 font-semibold">
                  Go to Dashboard
                </Button>
              </Link>
            </Show>
          </CardContent>
        </Card>

        <Card className="border-primary/40 bg-primary/[0.03] backdrop-blur relative">
          <div className="absolute -top-3 left-1/2 -translate-x-1/2">
            <span className="bg-primary text-primary-foreground text-[10px] font-bold px-3 py-1 rounded-full uppercase tracking-wider">
              Recommended
            </span>
          </div>
          <CardHeader className="pb-4">
            <div className="flex items-center gap-3 mb-2">
              <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center">
                <Star className="w-5 h-5 text-primary fill-primary" />
              </div>
              <h3 className="text-xl font-bold">Pro</h3>
            </div>
            <div className="flex items-baseline gap-1">
              <span className="text-4xl font-bold text-primary">
                {billingCycle === "monthly" ? "$9.99" : "$99"}
              </span>
              <span className="text-muted-foreground">
                /{billingCycle === "monthly" ? "month" : "year"}
              </span>
            </div>
            {billingCycle === "yearly" && (
              <p className="text-xs text-primary font-medium mt-1">
                That's $8.25/month - save $20.88/year
              </p>
            )}
            <p className="text-sm text-muted-foreground mt-2">
              Advanced tools for serious financial planning.
            </p>
          </CardHeader>
          <CardContent className="pt-0">
            <ul className="space-y-3">
              {PRO_FEATURES.map((feature) => (
                <li key={feature} className="flex items-center gap-3 text-sm">
                  <Check className="w-4 h-4 text-primary flex-shrink-0" />
                  <span className={feature === "Everything in Free" ? "font-medium" : ""}>
                    {feature}
                  </span>
                </li>
              ))}
            </ul>
            <Button
              onClick={handleCheckout}
              disabled={loading}
              className="w-full mt-6 font-semibold gap-2"
            >
              {loading ? "Loading..." : (
                <>
                  <Star className="w-4 h-4 fill-current" />
                  Upgrade to Pro
                </>
              )}
            </Button>
          </CardContent>
        </Card>
      </div>

      <div className="mt-16 text-center">
        <h2 className="text-2xl font-bold mb-8">Pro Features in Detail</h2>
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {[
            { icon: FileText, name: "LES Decoder", desc: "Decode your Leave and Earnings Statement line by line" },
            { icon: Rocket, name: "Deployment Optimizer", desc: "Maximize savings with TSP, CZTE, and SDP strategies" },
            { icon: Shield, name: "SCRA Monitor", desc: "Track your SCRA protections and benefits" },
            { icon: TrendingUp, name: "Retirement Planner", desc: "Compare BRS and legacy pension options" },
          ].map(({ icon: Icon, name, desc }) => (
            <Card key={name} className="border-border/40 bg-card/60 backdrop-blur group hover:border-primary/30 transition-all">
              <CardContent className="p-5 text-center">
                <div className="w-12 h-12 mx-auto mb-3 rounded-2xl bg-primary/10 flex items-center justify-center group-hover:bg-primary/15 transition-colors">
                  <Icon className="w-6 h-6 text-primary" />
                </div>
                <h3 className="font-semibold mb-1">{name}</h3>
                <p className="text-xs text-muted-foreground">{desc}</p>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </div>
  );
}
