import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Calculator, MapPin, Rocket, Star, ChevronRight, Shield, FileText, TrendingUp } from "lucide-react";

const features = [
  {
    icon: Calculator,
    title: "Pay Calculator",
    description: "Calculate your total military compensation including base pay, BAH, BAS, and tax-free civilian equivalent.",
    href: "/pay-calculator",
  },
  {
    icon: MapPin,
    title: "BAH Lookup",
    description: "Look up Basic Allowance for Housing rates by duty station ZIP code, pay grade, and dependency status.",
    href: "/bah-lookup",
  },
  {
    icon: Rocket,
    title: "Deployment Optimizer",
    description: "Maximize deployment savings with TSP contributions during CZTE, SDP calculations, and Roth TSP projections.",
    href: "/sign-up",
    pro: true,
  },
];

const stats = [
  { value: "30+", label: "Military Installations" },
  { value: "24", label: "Pay Grades Covered" },
  { value: "2026", label: "DFAS Pay Tables" },
  { value: "100%", label: "Free Core Tools" },
];

export function LandingPage() {
  return (
    <div className="flex flex-col">
      <section className="relative overflow-hidden py-20 md:py-32">
        <div className="absolute inset-0 bg-gradient-to-b from-primary/5 via-transparent to-transparent" />
        <div className="container mx-auto px-4 text-center relative z-10">
          <div className="inline-flex items-center gap-2 rounded-full border border-primary/30 bg-primary/10 px-4 py-1.5 mb-8" data-testid="badge-hero">
            <Star className="w-3.5 h-3.5 text-primary fill-primary" />
            <span className="text-xs font-semibold text-primary uppercase tracking-wider">Built for Those Who Serve</span>
          </div>

          <h1 className="text-4xl md:text-6xl lg:text-7xl font-bold tracking-tight leading-tight max-w-4xl mx-auto" data-testid="text-hero-title">
            Military Finance,{" "}
            <span className="text-primary">Simplified.</span>
          </h1>

          <p className="mt-6 text-lg md:text-xl text-muted-foreground max-w-2xl mx-auto leading-relaxed" data-testid="text-hero-subtitle">
            The only financial app built for service members, veterans, and military families.
          </p>

          <div className="mt-10 flex flex-col sm:flex-row gap-4 justify-center">
            <Link href="/sign-up">
              <Button size="lg" className="text-base font-semibold px-8 gap-2 group" data-testid="btn-hero-signup">
                Get Started Free
                <ChevronRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" />
              </Button>
            </Link>
            <Link href="/pay-calculator">
              <Button variant="outline" size="lg" className="text-base font-semibold px-8" data-testid="btn-hero-calculator">
                Try Pay Calculator
              </Button>
            </Link>
          </div>
        </div>
      </section>

      <section className="py-12 border-y border-border/50">
        <div className="container mx-auto px-4">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
            {stats.map((stat, i) => (
              <div key={i} className="text-center" data-testid={`stat-${i}`}>
                <div className="text-2xl md:text-3xl font-bold text-primary">{stat.value}</div>
                <div className="text-sm text-muted-foreground mt-1">{stat.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="py-20 md:py-28">
        <div className="container mx-auto px-4">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold" data-testid="text-features-title">Your Financial Command Center</h2>
            <p className="mt-4 text-muted-foreground text-lg max-w-2xl mx-auto">
              Everything you need to understand and maximize your military compensation.
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-6 max-w-5xl mx-auto">
            {features.map((feature) => (
              <Link href={feature.href} key={feature.title}>
                <Card className="h-full border-border/50 bg-card hover:bg-secondary/50 transition-all duration-300 cursor-pointer group relative overflow-hidden" data-testid={`card-feature-${feature.title.toLowerCase().replace(/\s+/g, "-")}`}>
                  {feature.pro && (
                    <div className="absolute top-3 right-3 text-xs font-semibold text-primary bg-primary/10 px-2 py-0.5 rounded-full border border-primary/20">
                      PRO
                    </div>
                  )}
                  <CardContent className="p-6 flex flex-col gap-4">
                    <div className="w-12 h-12 rounded-lg bg-primary/10 flex items-center justify-center group-hover:bg-primary/20 transition-colors">
                      <feature.icon className="w-6 h-6 text-primary" />
                    </div>
                    <div>
                      <h3 className="font-semibold text-lg">{feature.title}</h3>
                      <p className="mt-2 text-sm text-muted-foreground leading-relaxed">{feature.description}</p>
                    </div>
                    <div className="flex items-center text-sm text-primary font-medium mt-auto pt-2">
                      {feature.pro ? "Unlock with Pro" : "Use now"}
                      <ChevronRight className="w-4 h-4 ml-1 group-hover:translate-x-0.5 transition-transform" />
                    </div>
                  </CardContent>
                </Card>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section className="py-20 md:py-28 bg-card/50">
        <div className="container mx-auto px-4">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold" data-testid="text-pro-title">Unlock MilFi Pro</h2>
            <p className="mt-4 text-muted-foreground text-lg max-w-2xl mx-auto">
              Advanced tools to maximize your military financial advantage.
            </p>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6 max-w-5xl mx-auto">
            {[
              { icon: Rocket, title: "Deployment Optimizer", desc: "TSP, CZTE, SDP strategies" },
              { icon: FileText, title: "LES Decoder", desc: "Plain-English LES breakdown" },
              { icon: Shield, title: "SCRA Monitor", desc: "Track your SCRA protections" },
              { icon: TrendingUp, title: "Retirement Planner", desc: "BRS vs legacy comparison" },
            ].map((item) => (
              <Card key={item.title} className="border-border/50 bg-card/50 backdrop-blur" data-testid={`card-pro-${item.title.toLowerCase().replace(/\s+/g, "-")}`}>
                <CardContent className="p-5 text-center">
                  <div className="w-10 h-10 mx-auto rounded-lg bg-primary/10 flex items-center justify-center mb-3">
                    <item.icon className="w-5 h-5 text-primary" />
                  </div>
                  <h3 className="font-semibold text-sm">{item.title}</h3>
                  <p className="text-xs text-muted-foreground mt-1">{item.desc}</p>
                </CardContent>
              </Card>
            ))}
          </div>

          <div className="text-center mt-12">
            <Link href="/sign-up">
              <Button size="lg" className="font-semibold gap-2" data-testid="btn-pro-signup">
                <Star className="w-4 h-4 fill-current" />
                Upgrade to MilFi Pro - $9.99/month
              </Button>
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
