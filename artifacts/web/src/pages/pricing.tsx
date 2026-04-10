import { useState, useEffect } from "react";
import { Link } from "wouter";
import { Show, useUser } from "@clerk/react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { useToast } from "@/hooks/use-toast";
import {
  Star, Check, Rocket, FileText, Shield, TrendingUp,
  Calculator, MapPin, ArrowRight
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

  const searchParams = new URLSearchParams(window.location.search);
  const isSuccess = searchParams.get("success") === "true";
  const isCanceled = searchParams.get("canceled") === "true";

  const handleCheckout = async () => {
    if (!user) {
      window.location.href = `${API_BASE}/sign-in`;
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

      let targetPrice;
      if (billingCycle === "yearly") {
        targetPrice = prices.find((p: any) => {
          const recurring = typeof p.recurring === 'string' ? JSON.parse(p.recurring) : p.recurring;
          return recurring?.interval === 'year';
        });
      }
      if (!targetPrice) {
        targetPrice = prices.find((p: any) => {
          const recurring = typeof p.recurring === 'string' ? JSON.parse(p.recurring) : p.recurring;
          return recurring?.interval === 'month';
        });
      }

      if (!targetPrice) {
        toast({ title: "Error", description: "No pricing available. Please try again later.", variant: "destructive" });
        return;
      }

      const checkoutRes = await fetch(`${API_BASE}/api/stripe/checkout`, {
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

  useEffect(() => {
    if (isSuccess && user) {
      fetch(`${API_BASE}/api/stripe/sync-subscription`, {
        method: 'POST',
        credentials: 'include',
      }).catch(() => {});
    }
  }, [isSuccess, user]);

  if (isSuccess) {
    return (
      <div className="container mx-auto px-4 py-20 max-w-lg text-center">
        <div className="w-20 h-20 mx-auto mb-6 rounded-full bg-green-500/10 flex items-center justify-center">
          <Check className="w-10 h-10 text-green-500" />
        </div>
        <h1 className="text-3xl font-bold mb-3">Welcome to MilFi Pro!</h1>
        <p className="text-muted-foreground text-lg mb-8">
          Your subscription is active. All Pro features are now unlocked.
        </p>
        <Link href="/dashboard">
          <Button size="lg" className="font-semibold gap-2">
            Go to Dashboard <ArrowRight className="w-4 h-4" />
          </Button>
        </Link>
      </div>
    );
  }

  if (isCanceled) {
    return (
      <div className="container mx-auto px-4 py-20 max-w-lg text-center">
        <h1 className="text-3xl font-bold mb-3">Checkout Canceled</h1>
        <p className="text-muted-foreground text-lg mb-8">
          No worries - you can upgrade to Pro anytime.
        </p>
        <Link href="/dashboard">
          <Button variant="outline" size="lg" className="font-semibold">
            Back to Dashboard
          </Button>
        </Link>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-12 md:py-20 max-w-5xl">
      <div className="text-center mb-12">
        <h1 className="text-3xl md:text-5xl font-bold mb-4">
          Upgrade to <span className="text-primary">MilFi Pro</span>
        </h1>
        <p className="text-muted-foreground text-lg max-w-2xl mx-auto">
          Unlock powerful tools built specifically for service members. Make smarter financial decisions with advanced calculators and insights.
        </p>
      </div>

      <div className="flex justify-center mb-10">
        <div className="inline-flex items-center gap-1 bg-muted/50 rounded-full p-1">
          <button
            onClick={() => setBillingCycle("monthly")}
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
        <Card className="border-border/50">
          <CardHeader className="pb-4">
            <div className="flex items-center gap-3 mb-2">
              <div className="w-10 h-10 rounded-lg bg-muted flex items-center justify-center">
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

        <Card className="border-primary/50 bg-primary/[0.02] relative">
          <div className="absolute -top-3 left-1/2 -translate-x-1/2">
            <span className="bg-primary text-primary-foreground text-xs font-bold px-3 py-1 rounded-full">
              RECOMMENDED
            </span>
          </div>
          <CardHeader className="pb-4">
            <div className="flex items-center gap-3 mb-2">
              <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center">
                <Star className="w-5 h-5 text-primary fill-primary" />
              </div>
              <h3 className="text-xl font-bold">Pro</h3>
            </div>
            <div className="flex items-baseline gap-1">
              <span className="text-4xl font-bold text-primary">
                {billingCycle === "monthly" ? "$9.99" : "$99.90"}
              </span>
              <span className="text-muted-foreground">
                /{billingCycle === "monthly" ? "month" : "year"}
              </span>
            </div>
            {billingCycle === "yearly" && (
              <p className="text-xs text-primary font-medium mt-1">
                That's $8.33/month - save $19.98/year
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
            <Card key={name} className="border-border/50">
              <CardContent className="p-5 text-center">
                <div className="w-12 h-12 mx-auto mb-3 rounded-xl bg-primary/10 flex items-center justify-center">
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
