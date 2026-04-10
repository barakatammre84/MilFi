import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import {
  Calculator, MapPin, Rocket, Star, ChevronRight, Shield, FileText,
  TrendingUp, ArrowRight, CheckCircle2, Users, Zap, Lock,
} from "lucide-react";

const features = [
  {
    icon: Calculator,
    title: "Pay Calculator",
    description: "See your total military compensation — base pay, BAH, BAS, and civilian equivalent — in seconds.",
    href: "/pay-calculator",
    benefit: "Know your real worth",
  },
  {
    icon: MapPin,
    title: "BAH Lookup",
    description: "Look up housing allowance rates for 50+ duty stations by pay grade and dependency status.",
    href: "/bah-lookup",
    benefit: "Plan your next PCS",
  },
  {
    icon: Rocket,
    title: "Deployment Optimizer",
    description: "Maximize savings with TSP during CZTE, SDP calculations, and Roth projections tailored to your deployment.",
    href: "/sign-up",
    pro: true,
    benefit: "Save more deployed",
  },
];

const steps = [
  {
    number: "01",
    title: "Create your profile",
    description: "Enter your pay grade, years of service, and duty station. Takes about 30 seconds.",
  },
  {
    number: "02",
    title: "See your full picture",
    description: "Get a personalized dashboard with your total compensation, BAH rates, and savings opportunities.",
  },
  {
    number: "03",
    title: "Make smarter decisions",
    description: "Use our calculators and tools to plan PCS moves, optimize deployments, and decode your LES.",
  },
];

const testimonials = [
  {
    quote: "I had no idea my total compensation was that high until MilFi broke it down. The civilian equivalent number alone justified my decision to stay in.",
    role: "E-6, Army",
    context: "12 years of service",
  },
  {
    quote: "My spouse and I finally understand our finances together. The household dashboard shows exactly how much house we can qualify for with VA.",
    role: "O-3, Navy",
    context: "Spouse uses MilFi too",
  },
  {
    quote: "Saved over $800 during deployment by following the TSP and SDP optimizer. That tool alone paid for Pro for the next 6 years.",
    role: "E-5, Marines",
    context: "First deployment",
  },
];

const stats = [
  { value: "50+", label: "Military Installations" },
  { value: "24", label: "Pay Grades Covered" },
  { value: "2026", label: "DFAS Pay Tables" },
  { value: "100%", label: "Free Core Tools" },
];

export function LandingPage() {
  return (
    <div className="flex flex-col">
      <section className="relative overflow-hidden py-24 md:py-36">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-primary/8 via-transparent to-transparent" />
        <div className="absolute top-20 left-1/2 -translate-x-1/2 w-[800px] h-[800px] bg-primary/3 rounded-full blur-3xl" />
        <div className="container mx-auto px-4 text-center relative z-10">
          <div className="inline-flex items-center gap-2 rounded-full border border-primary/30 bg-primary/10 px-4 py-1.5 mb-8" data-testid="badge-hero">
            <Star className="w-3.5 h-3.5 text-primary fill-primary" />
            <span className="text-xs font-semibold text-primary uppercase tracking-wider">Built for Those Who Serve</span>
          </div>

          <h1 className="text-4xl md:text-6xl lg:text-7xl font-bold tracking-tight leading-[1.1] max-w-4xl mx-auto" data-testid="text-hero-title">
            Military Finance,{" "}
            <span className="text-primary">Simplified.</span>
          </h1>

          <p className="mt-6 text-lg md:text-xl text-muted-foreground max-w-2xl mx-auto leading-relaxed" data-testid="text-hero-subtitle">
            The only financial app built for service members, veterans, and military families. Know your true compensation. Plan smarter moves.
          </p>

          <div className="mt-10 flex flex-col sm:flex-row gap-4 justify-center">
            <Link href="/sign-up">
              <Button size="lg" className="text-base font-semibold px-8 gap-2 group h-12" data-testid="btn-hero-signup">
                Get Started Free
                <ArrowRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" />
              </Button>
            </Link>
            <Link href="/pay-calculator">
              <Button variant="outline" size="lg" className="text-base font-semibold px-8 h-12" data-testid="btn-hero-calculator">
                Try Pay Calculator
              </Button>
            </Link>
          </div>

          <p className="mt-4 text-xs text-muted-foreground">
            No credit card required. Free forever for core tools.
          </p>
        </div>
      </section>

      <section className="py-10 border-y border-border/30 bg-card/30">
        <div className="container mx-auto px-4">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
            {stats.map((stat, i) => (
              <div key={i} className="text-center" data-testid={`stat-${i}`}>
                <div className="text-3xl md:text-4xl font-bold text-primary">{stat.value}</div>
                <div className="text-xs text-muted-foreground mt-1.5 uppercase tracking-wide">{stat.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="py-20 md:py-28">
        <div className="container mx-auto px-4 max-w-6xl">
          <div className="text-center mb-16">
            <p className="text-sm font-semibold text-primary uppercase tracking-wider mb-3">How It Works</p>
            <h2 className="text-3xl md:text-4xl font-bold" data-testid="text-steps-title">Up and running in minutes</h2>
            <p className="mt-4 text-muted-foreground text-lg max-w-2xl mx-auto">
              No complicated setup. No financial jargon. Just clear answers about your military compensation.
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-8 max-w-4xl mx-auto">
            {steps.map((step) => (
              <div key={step.number} className="text-center md:text-left">
                <div className="inline-flex items-center justify-center w-12 h-12 rounded-2xl bg-primary/10 text-primary font-bold text-lg mb-4">
                  {step.number}
                </div>
                <h3 className="font-semibold text-lg mb-2">{step.title}</h3>
                <p className="text-sm text-muted-foreground leading-relaxed">{step.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="py-20 md:py-28 relative">
        <div className="absolute inset-0 bg-gradient-to-b from-transparent via-card/30 to-transparent" />
        <div className="container mx-auto px-4 max-w-6xl relative z-10">
          <div className="text-center mb-16">
            <p className="text-sm font-semibold text-primary uppercase tracking-wider mb-3">Tools</p>
            <h2 className="text-3xl md:text-4xl font-bold" data-testid="text-features-title">Your Financial Command Center</h2>
            <p className="mt-4 text-muted-foreground text-lg max-w-2xl mx-auto">
              Everything you need to understand and maximize your military compensation.
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-6 max-w-5xl mx-auto">
            {features.map((feature) => (
              <Link href={feature.href} key={feature.title}>
                <Card className="h-full border-border/40 bg-card/80 backdrop-blur hover:border-primary/30 transition-all duration-300 cursor-pointer group relative overflow-hidden" data-testid={`card-feature-${feature.title.toLowerCase().replace(/\s+/g, "-")}`}>
                  {feature.pro && (
                    <div className="absolute top-4 right-4 text-[10px] font-bold text-primary bg-primary/10 px-2.5 py-1 rounded-full border border-primary/20 uppercase tracking-wider">
                      Pro
                    </div>
                  )}
                  <CardContent className="p-6 flex flex-col gap-4 h-full">
                    <div className="w-12 h-12 rounded-2xl bg-primary/10 flex items-center justify-center group-hover:bg-primary/15 transition-colors">
                      <feature.icon className="w-6 h-6 text-primary" />
                    </div>
                    <div className="flex-1">
                      <p className="text-[11px] font-semibold text-primary uppercase tracking-wider mb-1.5">{feature.benefit}</p>
                      <h3 className="font-semibold text-lg">{feature.title}</h3>
                      <p className="mt-2 text-sm text-muted-foreground leading-relaxed">{feature.description}</p>
                    </div>
                    <div className="flex items-center text-sm text-primary font-medium pt-2">
                      {feature.pro ? "Unlock with Pro" : "Try it free"}
                      <ChevronRight className="w-4 h-4 ml-1 group-hover:translate-x-1 transition-transform" />
                    </div>
                  </CardContent>
                </Card>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section className="py-20 md:py-28">
        <div className="container mx-auto px-4 max-w-6xl">
          <div className="text-center mb-16">
            <p className="text-sm font-semibold text-primary uppercase tracking-wider mb-3">Testimonials</p>
            <h2 className="text-3xl md:text-4xl font-bold">Trusted by military families</h2>
          </div>

          <div className="grid md:grid-cols-3 gap-6 max-w-5xl mx-auto">
            {testimonials.map((t, i) => (
              <Card key={i} className="border-border/40 bg-card/80 backdrop-blur">
                <CardContent className="p-6">
                  <div className="flex gap-1 mb-4">
                    {[1, 2, 3, 4, 5].map((s) => (
                      <Star key={s} className="w-4 h-4 text-primary fill-primary" />
                    ))}
                  </div>
                  <p className="text-sm leading-relaxed mb-4">"{t.quote}"</p>
                  <div className="border-t border-border/30 pt-3">
                    <p className="text-sm font-semibold">{t.role}</p>
                    <p className="text-xs text-muted-foreground">{t.context}</p>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      <section className="py-20 md:py-28 relative">
        <div className="absolute inset-0 bg-gradient-to-b from-transparent via-primary/3 to-transparent" />
        <div className="container mx-auto px-4 max-w-6xl relative z-10">
          <div className="text-center mb-12">
            <p className="text-sm font-semibold text-primary uppercase tracking-wider mb-3">Go Pro</p>
            <h2 className="text-3xl md:text-4xl font-bold" data-testid="text-pro-title">Unlock MilFi Pro</h2>
            <p className="mt-4 text-muted-foreground text-lg max-w-2xl mx-auto">
              Advanced tools to maximize your military financial advantage.
            </p>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5 max-w-4xl mx-auto">
            {[
              { icon: Rocket, title: "Deployment Optimizer", desc: "TSP, CZTE, SDP strategies" },
              { icon: FileText, title: "LES Decoder", desc: "Plain-English LES breakdown" },
              { icon: Shield, title: "SCRA Monitor", desc: "Track your SCRA protections" },
              { icon: TrendingUp, title: "Retirement Planner", desc: "BRS vs legacy comparison" },
            ].map((item) => (
              <Card key={item.title} className="border-border/40 bg-card/60 backdrop-blur group hover:border-primary/30 transition-all" data-testid={`card-pro-${item.title.toLowerCase().replace(/\s+/g, "-")}`}>
                <CardContent className="p-5 text-center">
                  <div className="w-11 h-11 mx-auto rounded-2xl bg-primary/10 flex items-center justify-center mb-3 group-hover:bg-primary/15 transition-colors">
                    <item.icon className="w-5 h-5 text-primary" />
                  </div>
                  <h3 className="font-semibold text-sm">{item.title}</h3>
                  <p className="text-xs text-muted-foreground mt-1">{item.desc}</p>
                </CardContent>
              </Card>
            ))}
          </div>

          <div className="text-center mt-10">
            <Link href="/pricing">
              <Button size="lg" className="font-semibold gap-2 h-12 px-8" data-testid="btn-pro-signup">
                <Star className="w-4 h-4 fill-current" />
                Upgrade to MilFi Pro - $9.99/month
              </Button>
            </Link>
            <p className="text-xs text-muted-foreground mt-3">
              Or $99/year (save 17%). Cancel anytime.
            </p>
          </div>
        </div>
      </section>

      <section className="py-20 md:py-28">
        <div className="container mx-auto px-4 max-w-3xl text-center">
          <div className="w-16 h-16 mx-auto rounded-2xl bg-primary/10 flex items-center justify-center mb-6">
            <Shield className="w-8 h-8 text-primary" />
          </div>
          <h2 className="text-3xl md:text-4xl font-bold mb-4">Your data stays yours</h2>
          <p className="text-muted-foreground text-lg leading-relaxed mb-8">
            MilFi never sells your data, never shares with lenders, and never sends spam. We're built by military families, for military families. Your financial information is encrypted and stored securely.
          </p>
          <div className="flex flex-wrap gap-6 justify-center text-sm text-muted-foreground">
            <span className="flex items-center gap-1.5"><Lock className="w-4 h-4 text-primary" /> Bank-level encryption</span>
            <span className="flex items-center gap-1.5"><Shield className="w-4 h-4 text-primary" /> No data selling</span>
            <span className="flex items-center gap-1.5"><Users className="w-4 h-4 text-primary" /> Built by mil families</span>
          </div>
        </div>
      </section>

      <section className="py-16 md:py-20 border-t border-border/30">
        <div className="container mx-auto px-4 text-center max-w-2xl">
          <h2 className="text-2xl md:text-3xl font-bold mb-4">Ready to take control?</h2>
          <p className="text-muted-foreground mb-8">
            Join thousands of military families who use MilFi to understand their benefits, plan their finances, and make smarter moves.
          </p>
          <Link href="/sign-up">
            <Button size="lg" className="font-semibold gap-2 h-12 px-8">
              Get Started Free <ArrowRight className="w-4 h-4" />
            </Button>
          </Link>
        </div>
      </section>
    </div>
  );
}
