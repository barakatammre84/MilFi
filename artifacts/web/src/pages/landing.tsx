import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import {
  Calculator, MapPin, Rocket, Star, ChevronRight, Shield, FileText,
  TrendingUp, ArrowRight, CheckCircle2, Users, Zap, Lock,
  PieChart, ClipboardList, Truck, Search, Smartphone, X,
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
    icon: PieChart,
    title: "DTI Calculator",
    description: "Calculate your debt-to-income ratio and see how lenders view your VA loan eligibility.",
    href: "/dashboard/dti",
    benefit: "Check loan readiness",
  },
  {
    icon: ClipboardList,
    title: "Allotment Auditor",
    description: "Review and optimize your allotments to make sure every dollar is working for you.",
    href: "/sign-up",
    pro: true,
    benefit: "Optimize allotments",
  },
  {
    icon: Rocket,
    title: "Deployment Optimizer",
    description: "Maximize savings with TSP during CZTE, SDP calculations, and Roth projections tailored to your deployment.",
    href: "/sign-up",
    pro: true,
    benefit: "Save more deployed",
  },
  {
    icon: FileText,
    title: "LES Decoder",
    description: "Decode your Leave and Earnings Statement line by line in plain English — no more guessing.",
    href: "/sign-up",
    pro: true,
    benefit: "Understand your LES",
  },
  {
    icon: Shield,
    title: "SCRA Monitor",
    description: "Track your Servicemembers Civil Relief Act protections and ensure creditors comply.",
    href: "/sign-up",
    pro: true,
    benefit: "Protect your rights",
  },
  {
    icon: Truck,
    title: "PCS Calculator",
    description: "Estimate your PCS move costs, DLA, TLE, and out-of-pocket expenses before you transfer.",
    href: "/sign-up",
    pro: true,
    benefit: "Plan your move",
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

const stats = [
  { value: "50+", label: "Military Installations" },
  { value: "24", label: "Pay Grades Covered" },
  { value: "2026", label: "DFAS Pay Tables" },
  { value: "100%", label: "Free Core Tools" },
];

const comparisonFeatures = [
  { name: "Military Pay Calculator", free: true, pro: true },
  { name: "BAH Rate Lookup", free: true, pro: true },
  { name: "DTI Calculator", free: true, pro: true },
  { name: "Personalized Dashboard", free: true, pro: true },
  { name: "Save Calculations", free: true, pro: true },
  { name: "Allotment Auditor", free: false, pro: true },
  { name: "Deployment Optimizer", free: false, pro: true },
  { name: "LES Decoder", free: false, pro: true },
  { name: "SCRA Monitor", free: false, pro: true },
  { name: "PCS Calculator", free: false, pro: true },
  { name: "Retirement Planner", free: false, pro: true },
  { name: "Priority Support", free: false, pro: true },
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

          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5 max-w-6xl mx-auto">
            {features.map((feature) => (
              <Link href={feature.href} key={feature.title}>
                <Card className="h-full border-border/40 bg-card/80 backdrop-blur hover:border-primary/30 transition-all duration-300 cursor-pointer group relative overflow-hidden" data-testid={`card-feature-${feature.title.toLowerCase().replace(/\s+/g, "-")}`}>
                  {feature.pro && (
                    <div className="absolute top-3 right-3 text-[10px] font-bold text-primary bg-primary/10 px-2 py-0.5 rounded-full border border-primary/20 uppercase tracking-wider">
                      Pro
                    </div>
                  )}
                  <CardContent className="p-5 flex flex-col gap-3 h-full">
                    <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center group-hover:bg-primary/15 transition-colors">
                      <feature.icon className="w-5 h-5 text-primary" />
                    </div>
                    <div className="flex-1">
                      <p className="text-[10px] font-semibold text-primary uppercase tracking-wider mb-1">{feature.benefit}</p>
                      <h3 className="font-semibold text-base">{feature.title}</h3>
                      <p className="mt-1.5 text-xs text-muted-foreground leading-relaxed">{feature.description}</p>
                    </div>
                    <div className="flex items-center text-xs text-primary font-medium pt-1">
                      {feature.pro ? "Unlock with Pro" : "Try it free"}
                      <ChevronRight className="w-3.5 h-3.5 ml-1 group-hover:translate-x-1 transition-transform" />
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
          <div className="text-center mb-12">
            <p className="text-sm font-semibold text-primary uppercase tracking-wider mb-3">See It In Action</p>
            <h2 className="text-3xl md:text-4xl font-bold">Your personalized dashboard</h2>
            <p className="mt-4 text-muted-foreground text-lg max-w-2xl mx-auto">
              Get a clear view of your total military compensation, savings opportunities, and financial tools — all in one place.
            </p>
          </div>

          <div className="max-w-4xl mx-auto">
            <div className="rounded-xl border border-border/60 bg-card/90 backdrop-blur shadow-2xl overflow-hidden">
              <div className="flex items-center gap-2 px-4 py-3 border-b border-border/40 bg-muted/30">
                <div className="flex gap-1.5">
                  <div className="w-3 h-3 rounded-full bg-red-400/60" />
                  <div className="w-3 h-3 rounded-full bg-yellow-400/60" />
                  <div className="w-3 h-3 rounded-full bg-green-400/60" />
                </div>
                <div className="flex-1 flex justify-center">
                  <div className="px-4 py-1 rounded-md bg-muted/50 text-xs text-muted-foreground">milfi.app/dashboard</div>
                </div>
              </div>

              <div className="p-6 md:p-8 space-y-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-xs text-muted-foreground">Welcome back</p>
                    <h3 className="text-lg font-bold">SSG Martinez, E-6</h3>
                  </div>
                  <div className="text-right">
                    <p className="text-xs text-muted-foreground">Fort Liberty, NC</p>
                    <p className="text-xs text-muted-foreground">12 years of service</p>
                  </div>
                </div>

                <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                  {[
                    { label: "Base Pay", value: "$4,018", color: "text-foreground" },
                    { label: "BAH", value: "$1,566", color: "text-foreground" },
                    { label: "BAS", value: "$452", color: "text-foreground" },
                    { label: "Total Monthly", value: "$6,036", color: "text-primary font-bold" },
                  ].map((item) => (
                    <div key={item.label} className="rounded-lg border border-border/40 bg-muted/20 p-3 text-center">
                      <p className="text-[10px] text-muted-foreground uppercase tracking-wide">{item.label}</p>
                      <p className={`text-lg font-semibold mt-0.5 ${item.color}`}>{item.value}</p>
                    </div>
                  ))}
                </div>

                <div className="grid md:grid-cols-2 gap-3">
                  <div className="rounded-lg border border-border/40 bg-muted/20 p-4">
                    <div className="flex items-center gap-2 mb-3">
                      <TrendingUp className="w-4 h-4 text-primary" />
                      <p className="text-sm font-semibold">Civilian Equivalent</p>
                    </div>
                    <p className="text-2xl font-bold text-primary">$94,200</p>
                    <p className="text-xs text-muted-foreground mt-1">Including tax advantages & benefits</p>
                  </div>
                  <div className="rounded-lg border border-border/40 bg-muted/20 p-4">
                    <div className="flex items-center gap-2 mb-3">
                      <Zap className="w-4 h-4 text-primary" />
                      <p className="text-sm font-semibold">Savings Opportunity</p>
                    </div>
                    <p className="text-2xl font-bold text-green-500">+$340/mo</p>
                    <p className="text-xs text-muted-foreground mt-1">Optimize TSP & allotments</p>
                  </div>
                </div>
              </div>
            </div>

            <p className="text-center text-xs text-muted-foreground mt-4">
              Example dashboard with sample data. Your dashboard is personalized to your rank, station, and service history.
            </p>
          </div>
        </div>
      </section>

      <section className="py-20 md:py-28 relative">
        <div className="absolute inset-0 bg-gradient-to-b from-transparent via-card/20 to-transparent" />
        <div className="container mx-auto px-4 max-w-6xl relative z-10">
          <div className="text-center mb-16">
            <p className="text-sm font-semibold text-primary uppercase tracking-wider mb-3">Our Story</p>
            <h2 className="text-3xl md:text-4xl font-bold">Built by military families</h2>
            <p className="mt-4 text-muted-foreground text-lg max-w-2xl mx-auto">
              We know the challenges firsthand — because we've lived them.
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-6 max-w-5xl mx-auto">
            <Card className="border-border/40 bg-card/80 backdrop-blur">
              <CardContent className="p-6">
                <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center mb-4">
                  <Search className="w-5 h-5 text-primary" />
                </div>
                <h3 className="font-semibold text-base mb-2">The problem we saw</h3>
                <p className="text-sm text-muted-foreground leading-relaxed">
                  Too many service members don't understand their total compensation. BAH, BAS, CZTE, TSP matching — it's complex. We saw E-5s leaving the service not knowing they were earning the equivalent of $75K+ in the civilian world.
                </p>
              </CardContent>
            </Card>

            <Card className="border-border/40 bg-card/80 backdrop-blur">
              <CardContent className="p-6">
                <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center mb-4">
                  <Users className="w-5 h-5 text-primary" />
                </div>
                <h3 className="font-semibold text-base mb-2">Who we are</h3>
                <p className="text-sm text-muted-foreground leading-relaxed">
                  MilFi was built by a team of military spouses, veterans, and active-duty service members who spent too many hours decoding LES statements and googling BAH rates. We built the tool we wished existed at every duty station.
                </p>
              </CardContent>
            </Card>

            <Card className="border-border/40 bg-card/80 backdrop-blur">
              <CardContent className="p-6">
                <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center mb-4">
                  <Shield className="w-5 h-5 text-primary" />
                </div>
                <h3 className="font-semibold text-base mb-2">Our promise</h3>
                <p className="text-sm text-muted-foreground leading-relaxed">
                  We'll never sell your data, push predatory products, or spam your inbox. MilFi's core tools will always be free. We exist to help military families make smarter financial decisions — nothing more, nothing less.
                </p>
              </CardContent>
            </Card>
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

          <div className="mt-16 max-w-3xl mx-auto">
            <h3 className="text-xl font-bold text-center mb-6">Compare Plans</h3>
            <div className="rounded-xl border border-border/60 overflow-hidden">
              <div className="grid grid-cols-3 bg-muted/30 border-b border-border/40">
                <div className="p-4 text-sm font-semibold">Feature</div>
                <div className="p-4 text-sm font-semibold text-center">Free</div>
                <div className="p-4 text-sm font-semibold text-center text-primary">Pro</div>
              </div>
              {comparisonFeatures.map((row, i) => (
                <div key={row.name} className={`grid grid-cols-3 ${i < comparisonFeatures.length - 1 ? "border-b border-border/30" : ""} ${i % 2 === 0 ? "bg-card/40" : "bg-card/20"}`}>
                  <div className="p-3 text-sm">{row.name}</div>
                  <div className="p-3 flex justify-center">
                    {row.free ? (
                      <CheckCircle2 className="w-4 h-4 text-green-500" />
                    ) : (
                      <X className="w-4 h-4 text-muted-foreground/40" />
                    )}
                  </div>
                  <div className="p-3 flex justify-center">
                    <CheckCircle2 className="w-4 h-4 text-primary" />
                  </div>
                </div>
              ))}
            </div>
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

          <div className="mt-10 pt-8 border-t border-border/30">
            <div className="inline-flex items-center gap-3 rounded-full border border-border/40 bg-card/60 backdrop-blur px-6 py-3">
              <Smartphone className="w-5 h-5 text-primary" />
              <div className="text-left">
                <p className="text-sm font-semibold">Mobile app coming soon</p>
                <p className="text-xs text-muted-foreground">MilFi on iOS & Android — stay tuned</p>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
