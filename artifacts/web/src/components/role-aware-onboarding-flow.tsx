import { useEffect, useMemo, useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  DollarSign,
  Home,
  Shield,
  Star,
  TrendingUp,
  Users,
  Heart,
  BookOpen,
  User,
  type LucideIcon,
} from "lucide-react";

import {
  ROLE_OPTIONS,
  type RoleOptionIcon,
  type UserRole,
  eyebrowForRole,
  isMilitaryRole,
  locationCopy,
  onboardingRankCopy,
  stepsForRole,
  summaryCopy,
} from "@workspace/shared";
import { useListStations } from "@workspace/api-client-react";

import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

const ROLE_ICONS: Record<RoleOptionIcon, LucideIcon> = {
  star: Star,
  heart: Heart,
  shield: Shield,
  users: Users,
  "book-open": BookOpen,
  user: User,
};

const SAMPLE_RANKS: ReadonlyArray<{ code: string; title: string }> = [
  { code: "E-4", title: "Specialist" },
  { code: "E-5", title: "Sergeant" },
  { code: "E-6", title: "Staff Sergeant" },
  { code: "E-7", title: "Sergeant First Class" },
  { code: "O-1", title: "Second Lieutenant" },
  { code: "O-2", title: "First Lieutenant" },
  { code: "O-3", title: "Captain" },
  { code: "O-4", title: "Major" },
];

const YEARS_OPTIONS: ReadonlyArray<{ label: string; value: string }> = [
  { label: "Under 2 years", value: "0" },
  { label: "2+ years", value: "2" },
  { label: "4+ years", value: "4" },
  { label: "6+ years", value: "6" },
  { label: "10+ years", value: "10" },
  { label: "16+ years", value: "16" },
  { label: "20+ years", value: "20" },
];

export interface RoleAwareOnboardingProfile {
  role: UserRole;
  rank: string;
  yearsOfService: number;
  /** Selected duty-station ZIP code (empty for non-military roles). */
  location: string;
  hasDependents: boolean;
}

export interface RoleAwareOnboardingFlowProps {
  onComplete?: (profile: RoleAwareOnboardingProfile) => void;
  onSkip?: () => void;
  isSubmitting?: boolean;
}

export function RoleAwareOnboardingFlow({
  onComplete,
  onSkip,
  isSubmitting = false,
}: RoleAwareOnboardingFlowProps) {
  const { data: stations } = useListStations();
  const [stepIndex, setStepIndex] = useState(0);
  const [role, setRole] = useState<UserRole>("service_member");
  const [rank, setRank] = useState("E-4");
  const [years, setYears] = useState("0");
  const [location, setLocation] = useState("");
  const [hasDep, setHasDep] = useState(false);

  // Once stations load, default to the first one so the dropdown isn't empty.
  useEffect(() => {
    if (!location && stations && stations.length > 0) {
      setLocation(stations[0]!.zipCode);
    }
  }, [location, stations]);

  const steps = useMemo(() => stepsForRole(role), [role]);
  const totalSteps = steps.length;
  const currentStep = steps[stepIndex] ?? "welcome";
  const isLastStep = stepIndex === totalSteps - 1;

  const military = isMilitaryRole(role);
  const primaryLabel = isSubmitting
    ? "Saving..."
    : isLastStep
      ? military
        ? "Open Dashboard"
        : "Open MilFi"
      : stepIndex === 0
        ? "Get Started"
        : "Continue";

  const handleNext = () => {
    if (stepIndex < totalSteps - 1) {
      setStepIndex((s) => s + 1);
    }
  };

  const handleBack = () => {
    if (stepIndex > 0) {
      setStepIndex((s) => s - 1);
    }
  };

  const handleFinish = () => {
    if (military) {
      onComplete?.({
        role,
        rank,
        yearsOfService: parseInt(years, 10) || 0,
        location,
        hasDependents: hasDep,
      });
    } else {
      onComplete?.({
        role,
        rank: "",
        yearsOfService: 0,
        location: "",
        hasDependents: false,
      });
    }
  };

  // For "STEP X OF 4" labels we count the post-role steps (rank=2, location=3,
  // summary=4) so the eyebrow matches the mobile flow exactly.
  const militaryStepNumber = (() => {
    switch (currentStep) {
      case "rank":
        return 2;
      case "location":
        return 3;
      case "summary":
        return 4;
      default:
        return null;
    }
  })();

  return (
    <div
      className="container mx-auto px-4 py-10 md:py-16 max-w-2xl"
      data-testid="role-aware-onboarding-flow"
    >
      <div className="flex items-center justify-between mb-6">
        {stepIndex > 0 ? (
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={handleBack}
            aria-label="Back"
            data-testid="onboarding-back"
          >
            <ArrowLeft className="w-4 h-4" />
          </Button>
        ) : (
          <span aria-hidden className="w-9 h-9" />
        )}

        <div
          className="flex items-center gap-1.5"
          role="progressbar"
          aria-valuemin={1}
          aria-valuemax={totalSteps}
          aria-valuenow={stepIndex + 1}
          data-testid="onboarding-progress"
        >
          {Array.from({ length: totalSteps }).map((_, i) => (
            <span
              key={i}
              className={`h-1.5 rounded-full transition-all ${
                i === stepIndex
                  ? "w-6 bg-primary"
                  : i < stepIndex
                    ? "w-1.5 bg-primary/60"
                    : "w-1.5 bg-muted"
              }`}
            />
          ))}
        </div>

        {!isLastStep && onSkip ? (
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={onSkip}
            data-testid="onboarding-skip"
          >
            Skip
          </Button>
        ) : (
          <span aria-hidden className="w-9 h-9" />
        )}
      </div>

      {currentStep === "welcome" && <WelcomeStep />}

      {currentStep === "role" && <RoleStep role={role} onRole={setRole} />}

      {currentStep === "rank" && militaryStepNumber !== null && (
        <RankStep
          role={role}
          rank={rank}
          years={years}
          onRank={setRank}
          onYears={setYears}
          stepNumber={militaryStepNumber}
        />
      )}

      {currentStep === "location" && militaryStepNumber !== null && (
        <LocationStep
          role={role}
          location={location}
          hasDep={hasDep}
          stations={stations ?? []}
          onLocation={setLocation}
          onDep={setHasDep}
          stepNumber={militaryStepNumber}
        />
      )}

      {currentStep === "summary" && militaryStepNumber !== null && (
        <SummaryStep role={role} rank={rank} stepNumber={militaryStepNumber} />
      )}

      {currentStep === "family-summary" && <FamilySummaryStep />}

      <div className="mt-8">
        <Button
          type="button"
          onClick={isLastStep ? handleFinish : handleNext}
          className="w-full font-semibold gap-2"
          size="lg"
          disabled={isSubmitting}
          data-testid="onboarding-primary"
        >
          {primaryLabel}
          <ArrowRight className="w-4 h-4" />
        </Button>
      </div>
    </div>
  );
}

function WelcomeStep() {
  const features: ReadonlyArray<{ icon: LucideIcon; title: string; body: string }> = [
    {
      icon: DollarSign,
      title: "Pay Calculator",
      body: "Know your true monthly compensation in seconds.",
    },
    {
      icon: Home,
      title: "BAH Lookup",
      body: "Find housing rates for every duty station.",
    },
    {
      icon: Shield,
      title: "SCRA Protection",
      body: "Stay on top of legal protections you've earned.",
    },
    {
      icon: TrendingUp,
      title: "Deployment Savings",
      body: "Maximize CZTE, SDP, and TSP while deployed.",
    },
  ];

  return (
    <div data-testid="step-welcome">
      <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full border border-primary/30 bg-primary/10 mb-6">
        <Star className="w-3.5 h-3.5 text-primary" />
        <span className="text-xs font-semibold tracking-widest text-primary">
          BUILT FOR THOSE WHO SERVE
        </span>
      </div>
      <h1 className="text-3xl md:text-4xl font-bold mb-3">
        Welcome to <span className="text-primary">MilFi</span>
      </h1>
      <p className="text-muted-foreground text-lg mb-8">
        Military finance, simplified — for service members, spouses, veterans,
        and the families who back them up.
      </p>
      <div className="space-y-3">
        {features.map((f) => (
          <Card key={f.title} className="border-border/50">
            <CardContent className="p-4 flex items-start gap-3">
              <div className="w-9 h-9 rounded-lg bg-primary/10 flex items-center justify-center flex-shrink-0">
                <f.icon className="w-4 h-4 text-primary" />
              </div>
              <div>
                <p className="font-semibold">{f.title}</p>
                <p className="text-sm text-muted-foreground">{f.body}</p>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}

function RoleStep({
  role,
  onRole,
}: {
  role: UserRole;
  onRole: (r: UserRole) => void;
}) {
  return (
    <div data-testid="step-role">
      <p className="text-xs font-semibold tracking-widest text-muted-foreground mb-2">
        FIRST, A QUICK QUESTION
      </p>
      <h1 className="text-2xl md:text-3xl font-bold mb-2">
        Who's using MilFi?
      </h1>
      <p className="text-muted-foreground mb-6">
        We'll tailor the next steps and the tools you see based on your role.
      </p>

      <div
        className="grid gap-3"
        role="radiogroup"
        aria-label="Who's using MilFi?"
      >
        {ROLE_OPTIONS.map((opt) => {
          const Icon = ROLE_ICONS[opt.icon];
          const selected = role === opt.value;
          return (
            <button
              key={opt.value}
              type="button"
              role="radio"
              aria-checked={selected}
              onClick={() => onRole(opt.value)}
              data-testid={`role-option-${opt.value}`}
              className={`w-full text-left p-4 rounded-lg border transition-colors flex items-center gap-3 ${
                selected
                  ? "border-primary bg-primary/5"
                  : "border-border/50 hover:border-primary/30"
              }`}
            >
              <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center flex-shrink-0">
                <Icon className="w-5 h-5 text-primary" />
              </div>
              <div>
                <p className="font-semibold">{opt.label}</p>
                <p className="text-sm text-muted-foreground">{opt.sublabel}</p>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}

function StepEyebrow({
  role,
  stepNumber,
}: {
  role: UserRole;
  stepNumber: number;
}) {
  return (
    <div className="flex items-center gap-3 mb-4">
      <span className="text-xs font-semibold tracking-widest text-primary">
        {eyebrowForRole(role)}
      </span>
      <span className="text-xs font-semibold tracking-widest text-muted-foreground">
        STEP {stepNumber} OF 4
      </span>
    </div>
  );
}

function RankStep({
  role,
  rank,
  years,
  onRank,
  onYears,
  stepNumber,
}: {
  role: UserRole;
  rank: string;
  years: string;
  onRank: (r: string) => void;
  onYears: (y: string) => void;
  stepNumber: number;
}) {
  const copy = onboardingRankCopy(role);
  return (
    <div data-testid="step-rank">
      <StepEyebrow role={role} stepNumber={stepNumber} />
      <h1 className="text-2xl md:text-3xl font-bold mb-2">{copy.title}</h1>
      <p className="text-muted-foreground mb-6">{copy.body}</p>

      <Card className="border-border/50">
        <CardContent className="p-6 space-y-4">
          <div className="space-y-2">
            <Label htmlFor="onboarding-rank">{copy.rankLabel}</Label>
            <Select value={rank} onValueChange={onRank}>
              <SelectTrigger id="onboarding-rank" data-testid="rank-select">
                <SelectValue placeholder="Select rank" />
              </SelectTrigger>
              <SelectContent>
                {SAMPLE_RANKS.map((r) => (
                  <SelectItem key={r.code} value={r.code}>
                    {r.code} - {r.title}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label htmlFor="onboarding-years">{copy.yearsLabel}</Label>
            <Select value={years} onValueChange={onYears}>
              <SelectTrigger id="onboarding-years" data-testid="years-select">
                <SelectValue placeholder="Select years" />
              </SelectTrigger>
              <SelectContent>
                {YEARS_OPTIONS.map((y) => (
                  <SelectItem key={y.value} value={y.value}>
                    {y.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

type LocationStation = {
  name: string;
  zipCode: string;
  city: string;
  state: string;
};

function LocationStep({
  role,
  location,
  hasDep,
  stations,
  onLocation,
  onDep,
  stepNumber,
}: {
  role: UserRole;
  location: string;
  hasDep: boolean;
  stations: ReadonlyArray<LocationStation>;
  onLocation: (l: string) => void;
  onDep: (d: boolean) => void;
  stepNumber: number;
}) {
  const copy = locationCopy(role);
  return (
    <div data-testid="step-location">
      <StepEyebrow role={role} stepNumber={stepNumber} />
      <h1 className="text-2xl md:text-3xl font-bold mb-2">{copy.title}</h1>
      <p className="text-muted-foreground mb-6">{copy.body}</p>

      <Card className="border-border/50">
        <CardContent className="p-6 space-y-4">
          <div className="space-y-2">
            <Label htmlFor="onboarding-location">{copy.locationLabel}</Label>
            <Select value={location} onValueChange={onLocation}>
              <SelectTrigger
                id="onboarding-location"
                data-testid="location-select"
              >
                <SelectValue placeholder="Select duty station" />
              </SelectTrigger>
              <SelectContent>
                {stations.map((s) => (
                  <SelectItem key={s.zipCode} value={s.zipCode}>
                    {s.name} - {s.city}, {s.state}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="flex items-center gap-3 pt-2">
            <input
              type="checkbox"
              id="onboarding-deps"
              checked={hasDep}
              onChange={(e) => onDep(e.target.checked)}
              data-testid="dependents-checkbox"
              className="h-4 w-4"
            />
            <Label htmlFor="onboarding-deps">I have dependents</Label>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

function SummaryStep({
  role,
  rank,
  stepNumber,
}: {
  role: UserRole;
  rank: string;
  stepNumber: number;
}) {
  const copy = summaryCopy(role, rank);
  return (
    <div data-testid="step-summary">
      <StepEyebrow role={role} stepNumber={stepNumber} />
      <h1 className="text-2xl md:text-3xl font-bold mb-2">{copy.title}</h1>
      <p className="text-muted-foreground mb-6">{copy.body}</p>

      <Card className="border-border/50">
        <CardContent className="p-6">
          <p className="text-xs font-semibold tracking-widest text-muted-foreground mb-2">
            {copy.totalLabel}
          </p>
          <p className="text-3xl font-bold">$5,260</p>
          <p className="text-sm text-muted-foreground mt-1">
            Estimated based on your selections.
          </p>
        </CardContent>
      </Card>
    </div>
  );
}

function FamilySummaryStep() {
  const items = [
    "Budget & expense tracking",
    "Shared family calendar",
    "Deployment & PCS support",
    "Benefit explainers in plain English",
  ];
  return (
    <div data-testid="step-family-summary">
      <p className="text-xs font-semibold tracking-widest text-primary mb-2">
        YOU'RE ALL SET
      </p>
      <h1 className="text-2xl md:text-3xl font-bold mb-2">
        Welcome to the team.
      </h1>
      <p className="text-muted-foreground mb-6">
        MilFi keeps the whole family on the same page when it comes to military
        life.
      </p>
      <Card className="border-border/50">
        <CardContent className="p-6">
          <ul className="space-y-2">
            {items.map((it) => (
              <li key={it} className="flex items-center gap-2 text-sm">
                <span className="w-1.5 h-1.5 rounded-full bg-primary" />
                {it}
              </li>
            ))}
          </ul>
        </CardContent>
      </Card>
    </div>
  );
}
