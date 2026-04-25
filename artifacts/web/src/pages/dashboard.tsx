import { useState } from "react";
import { Link, useLocation } from "wouter";
import { useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Slider } from "@/components/ui/slider";
import { useToast } from "@/hooks/use-toast";
import { useUser } from "@clerk/react";
import {
  DollarSign, Shield, FileText, TrendingUp, Rocket, Star,
  Trash2, Lock, User, Calculator, MapPin, Crown, Settings,
  Users, Briefcase, Home, ClipboardList,
} from "lucide-react";
import { ConnectedAccounts } from "@/components/connected-accounts";
import { Skeleton } from "@/components/ui/skeleton";
import { Empty, EmptyHeader, EmptyMedia, EmptyTitle, EmptyDescription } from "@/components/ui/empty";
import {
  useGetDashboardSummary,
  getGetDashboardSummaryQueryKey,
  useGetUserProfile,
  getGetUserProfileQueryKey,
  useUpsertUserProfile,
  useDeleteCalculation,
  useListStations,
  useListPayGrades,
  getListSavedCalculationsQueryKey,
} from "@workspace/api-client-react";
import { asUserRole, isSpouseRole, type UserRole } from "@workspace/shared";

function formatCurrency(amount: number): string {
  return new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(amount);
}

const ICON_MAP: Record<string, React.ComponentType<{ className?: string }>> = {
  Rocket,
  FileText,
  Shield,
  TrendingUp,
};

const PRO_FEATURE_ROUTES: Record<string, string> = {
  "deployment-optimizer": "/dashboard/deployment",
  "les-decoder": "/dashboard/les",
  "scra-monitor": "/dashboard/scra",
  "pcs-calculator": "/dashboard/pcs",
};

export function DashboardPage() {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const { user } = useUser();
  const { data: profile, isLoading: profileLoading, error: profileError } = useGetUserProfile();
  const { data: dashboard, isLoading: dashLoading } = useGetDashboardSummary({
    query: {
      enabled: !!profile,
      queryKey: getGetDashboardSummaryQueryKey(),
    },
  });

  const hasProfile = !!profile && !profileError;

  if (profileLoading) {
    return (
      <div className="container mx-auto px-4 py-16 max-w-6xl">
        <div className="space-y-4 mb-8">
          <Skeleton className="h-10 w-72" />
          <Skeleton className="h-5 w-96" />
        </div>
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {[1, 2, 3, 4].map((i) => (
            <Card key={i} className="border-border/50">
              <CardContent className="p-5">
                <div className="flex items-center gap-3">
                  <Skeleton className="w-10 h-10 rounded-lg" />
                  <div className="space-y-2 flex-1">
                    <Skeleton className="h-3 w-16" />
                    <Skeleton className="h-5 w-24" />
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    );
  }

  if (!hasProfile) {
    return <RoleSelector />;
  }

  const isSpouse = isSpouseRole(asUserRole(profile?.userRole));
  const hasMilitaryProfile = !!profile?.payGrade && !!profile?.branch;

  if (!isSpouse && !hasMilitaryProfile) {
    return <ProfileSetupForm />;
  }

  return (
    <div className="container mx-auto px-4 py-10 md:py-16 max-w-6xl">
      <div className="mb-8">
        <h1 className="text-3xl md:text-4xl font-bold" data-testid="text-dashboard-title">
          Welcome back{user?.firstName ? `, ${user.firstName}` : ""}
        </h1>
        <p className="mt-2 text-muted-foreground text-lg">Your personalized military finance dashboard.</p>
      </div>

      {dashLoading ? (
        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          {[1, 2, 3, 4].map((i) => (
            <Card key={i} className="border-border/50">
              <CardContent className="p-5">
                <div className="flex items-center gap-3">
                  <Skeleton className="w-10 h-10 rounded-lg" />
                  <div className="space-y-2 flex-1">
                    <Skeleton className="h-3 w-16" />
                    <Skeleton className="h-5 w-24" />
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      ) : dashboard ? (
        <>
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
            <Card className="border-border/50" data-testid="card-base-pay">
              <CardContent className="p-5">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center">
                    <DollarSign className="w-5 h-5 text-primary" />
                  </div>
                  <div>
                    <p className="text-xs text-muted-foreground">Base Pay</p>
                    <p className="text-lg font-bold">{formatCurrency(dashboard.currentPay.basePay)}</p>
                  </div>
                </div>
              </CardContent>
            </Card>
            <Card className="border-border/50" data-testid="card-bah">
              <CardContent className="p-5">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center">
                    <MapPin className="w-5 h-5 text-primary" />
                  </div>
                  <div>
                    <p className="text-xs text-muted-foreground">BAH</p>
                    <p className="text-lg font-bold">{formatCurrency(dashboard.currentPay.bah)}</p>
                  </div>
                </div>
              </CardContent>
            </Card>
            <Card className="border-primary/30 bg-primary/5" data-testid="card-total">
              <CardContent className="p-5">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-lg bg-primary/20 flex items-center justify-center">
                    <TrendingUp className="w-5 h-5 text-primary" />
                  </div>
                  <div>
                    <p className="text-xs text-primary font-semibold">Total Monthly</p>
                    <p className="text-lg font-bold text-primary">{formatCurrency(dashboard.currentPay.totalMonthly)}</p>
                  </div>
                </div>
              </CardContent>
            </Card>
            <Card className="border-border/50" data-testid="card-civilian">
              <CardContent className="p-5">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center">
                    <Calculator className="w-5 h-5 text-primary" />
                  </div>
                  <div>
                    <p className="text-xs text-muted-foreground">Civilian Equiv.</p>
                    <p className="text-lg font-bold">{formatCurrency(dashboard.currentPay.civilianEquivalent)}</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          <div className="grid lg:grid-cols-3 gap-8">
            <div className="lg:col-span-2 space-y-6">
              <div>
                <h2 className="text-xl font-bold mb-4">Your Profile</h2>
                <Card className="border-border/50" data-testid="card-profile">
                  <CardContent className="p-6">
                    <div className="grid sm:grid-cols-2 gap-4 text-sm">
                      <div>
                        <p className="text-muted-foreground">Pay Grade</p>
                        <p className="font-semibold">{dashboard.profile.payGrade}</p>
                      </div>
                      <div>
                        <p className="text-muted-foreground">Branch</p>
                        <p className="font-semibold capitalize">{dashboard.profile.branch}</p>
                      </div>
                      <div>
                        <p className="text-muted-foreground">Years of Service</p>
                        <p className="font-semibold">{dashboard.profile.yearsOfService}</p>
                      </div>
                      <div>
                        <p className="text-muted-foreground">Status</p>
                        <p className="font-semibold capitalize">{dashboard.profile.dependencyStatus.replace("_", " ")}</p>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </div>

              <div>
                <h2 className="text-xl font-bold mb-4">Saved Calculations</h2>
                {dashboard.recentCalculations.length === 0 ? (
                  <Empty className="border border-border/50 rounded-lg">
                    <EmptyHeader>
                      <EmptyMedia variant="icon">
                        <Calculator className="w-5 h-5" />
                      </EmptyMedia>
                      <EmptyTitle>No saved calculations</EmptyTitle>
                      <EmptyDescription>
                        Use the Pay Calculator or BAH Lookup to save results here.
                      </EmptyDescription>
                    </EmptyHeader>
                  </Empty>
                ) : (
                  <div className="space-y-3">
                    {dashboard.recentCalculations.map((calc) => (
                      <SavedCalculationCard key={calc.id} calc={calc} />
                    ))}
                  </div>
                )}
              </div>

              <ConnectedAccounts />
            </div>

            <div>
              <h2 className="text-xl font-bold mb-4">Pro Features</h2>
              <div className="space-y-3">
                {dashboard.proFeatures.map((feature) => {
                  const Icon = ICON_MAP[feature.icon] ?? Star;
                  const route = PRO_FEATURE_ROUTES[feature.id];
                  const card = (
                    <Card key={feature.id} className="border-border/50 relative overflow-hidden hover:border-primary/40 transition-colors" data-testid={`card-pro-${feature.id}`}>
                      {feature.locked && (
                        <div className="absolute inset-0 bg-background/60 backdrop-blur-sm z-10 flex items-center justify-center">
                          <Lock className="w-5 h-5 text-muted-foreground" />
                        </div>
                      )}
                      <CardContent className="p-4">
                        <div className="flex items-start gap-3">
                          <div className="w-9 h-9 rounded-lg bg-primary/10 flex items-center justify-center flex-shrink-0">
                            <Icon className="w-4 h-4 text-primary" />
                          </div>
                          <div>
                            <h3 className="font-semibold text-sm">{feature.name}</h3>
                            <p className="text-xs text-muted-foreground mt-0.5">{feature.description}</p>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  );
                  return route ? (
                    <Link key={feature.id} href={route}>{card}</Link>
                  ) : card;
                })}

                {dashboard.proFeatures.some(f => f.locked) ? (
                  <Link href="/pricing">
                    <Button className="w-full font-semibold gap-2 mt-4" data-testid="btn-upgrade">
                      <Star className="w-4 h-4 fill-current" />
                      Upgrade to MilFi Pro - $9.99/month
                    </Button>
                  </Link>
                ) : (
                  <ManageSubscriptionButton />
                )}
              </div>
            </div>
          </div>
          <div className="mt-8 grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
            <Link href="/dashboard/allotments">
              <Card className="border-border/50 hover:border-primary/40 transition-colors cursor-pointer h-full" data-testid="card-allotment-auditor">
                <CardContent className="p-5">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center">
                      <ClipboardList className="w-5 h-5 text-primary" />
                    </div>
                    <div>
                      <h3 className="font-semibold text-sm">Allotment Auditor</h3>
                      <p className="text-xs text-muted-foreground">Audit LES allotments for issues</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </Link>
            <Link href="/dashboard/dti">
              <Card className="border-border/50 hover:border-primary/40 transition-colors cursor-pointer h-full" data-testid="card-dti-calculator">
                <CardContent className="p-5">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center">
                      <Calculator className="w-5 h-5 text-primary" />
                    </div>
                    <div>
                      <h3 className="font-semibold text-sm">DTI Calculator</h3>
                      <p className="text-xs text-muted-foreground">Debt-to-income & VA residual income</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </Link>
            <Link href="/dashboard/household">
              <Card className="border-border/50 hover:border-primary/40 transition-colors cursor-pointer h-full">
                <CardContent className="p-5">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center">
                      <Users className="w-5 h-5 text-primary" />
                    </div>
                    <div>
                      <h3 className="font-semibold text-sm">Household</h3>
                      <p className="text-xs text-muted-foreground">Manage your household finances</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </Link>
            {isSpouseRole(asUserRole(profile?.userRole)) && (
              <Link href="/dashboard/spouse">
                <Card className="border-border/50 hover:border-primary/40 transition-colors cursor-pointer h-full">
                  <CardContent className="p-5">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center">
                        <Briefcase className="w-5 h-5 text-primary" />
                      </div>
                      <div>
                        <h3 className="font-semibold text-sm">Spouse Tools</h3>
                        <p className="text-xs text-muted-foreground">Career planner, MSRRA, licenses</p>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </Link>
            )}
            {profile?.householdId && (
              <Link href="/dashboard/deployment-manager">
                <Card className="border-border/50 hover:border-primary/40 transition-colors cursor-pointer h-full">
                  <CardContent className="p-5">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center">
                        <Shield className="w-5 h-5 text-primary" />
                      </div>
                      <div>
                        <h3 className="font-semibold text-sm">Deployment Manager</h3>
                        <p className="text-xs text-muted-foreground">Deployment financial planning</p>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </Link>
            )}
          </div>

          <SharePrompt profile={profile} />
        </>
      ) : null}

      {isSpouse && !dashboard && (
        <div className="mt-8 grid sm:grid-cols-2 gap-4">
          <Link href="/dashboard/household">
            <Card className="border-primary/30 bg-primary/5 hover:border-primary/40 transition-colors cursor-pointer">
              <CardContent className="p-6 text-center">
                <Users className="w-10 h-10 mx-auto mb-3 text-primary" />
                <h3 className="font-semibold">Household Dashboard</h3>
                <p className="text-xs text-muted-foreground mt-1">View combined finances and connect with your partner</p>
              </CardContent>
            </Card>
          </Link>
          <Link href="/dashboard/spouse">
            <Card className="border-border/50 hover:border-primary/40 transition-colors cursor-pointer">
              <CardContent className="p-6 text-center">
                <Briefcase className="w-10 h-10 mx-auto mb-3 text-primary" />
                <h3 className="font-semibold">Spouse Tools</h3>
                <p className="text-xs text-muted-foreground mt-1">Career planner, MSRRA tax info, license tracker</p>
              </CardContent>
            </Card>
          </Link>
        </div>
      )}
    </div>
  );
}

function SavedCalculationCard({ calc }: { calc: { id: number; type: string; label: string } }) {
  const queryClient = useQueryClient();
  const { toast } = useToast();
  const deleteCalc = useDeleteCalculation();

  const handleDelete = () => {
    deleteCalc.mutate(
      { id: calc.id },
      {
        onSuccess: () => {
          queryClient.invalidateQueries({ queryKey: getGetDashboardSummaryQueryKey() });
          queryClient.invalidateQueries({ queryKey: getListSavedCalculationsQueryKey() });
          toast({ title: "Deleted", description: "Calculation removed." });
        },
      }
    );
  };

  return (
    <Card className="border-border/50" data-testid={`card-calc-${calc.id}`}>
      <CardContent className="p-4 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded bg-primary/10 flex items-center justify-center">
            {calc.type === "pay" ? (
              <DollarSign className="w-4 h-4 text-primary" />
            ) : (
              <MapPin className="w-4 h-4 text-primary" />
            )}
          </div>
          <div>
            <p className="font-medium text-sm">{calc.label}</p>
            <p className="text-xs text-muted-foreground capitalize">{calc.type} calculation</p>
          </div>
        </div>
        <Button variant="ghost" size="sm" onClick={handleDelete} disabled={deleteCalc.isPending} data-testid={`btn-delete-${calc.id}`} aria-label={`Delete ${calc.label} calculation`}>
          <Trash2 className="w-4 h-4 text-muted-foreground hover:text-destructive" />
        </Button>
      </CardContent>
    </Card>
  );
}

function ManageSubscriptionButton() {
  const [loading, setLoading] = useState(false);
  const { toast } = useToast();
  const basePath = import.meta.env.BASE_URL.replace(/\/$/, "");

  const handleManage = async () => {
    setLoading(true);
    try {
      const res = await fetch(`${basePath}/api/stripe/portal`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
      });
      const data = await res.json();
      if (data.url) {
        window.location.href = data.url;
      } else {
        toast({ title: "Error", description: "Could not open billing portal.", variant: "destructive" });
      }
    } catch {
      toast({ title: "Error", description: "Could not open billing portal. Please check your connection and try again.", variant: "destructive" });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="mt-4 space-y-2">
      <div className="flex items-center gap-2 justify-center text-sm text-primary font-medium">
        <Crown className="w-4 h-4" />
        MilFi Pro Active
      </div>
      <Button variant="outline" onClick={handleManage} disabled={loading} className="w-full gap-2 text-sm">
        <Settings className="w-4 h-4" />
        {loading ? "Loading..." : "Manage Subscription"}
      </Button>
    </div>
  );
}

function ProfileSetupForm() {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const upsertProfile = useUpsertUserProfile();
  const { data: stations } = useListStations();
  const { data: payGrades } = useListPayGrades();

  const [branch, setBranch] = useState("");
  const [payGrade, setPayGrade] = useState("");
  const [yearsOfService, setYearsOfService] = useState(4);
  const [dependencyStatus, setDependencyStatus] = useState("");
  const [zipCode, setZipCode] = useState("");

  const handleSubmit = () => {
    if (!branch || !payGrade || !dependencyStatus || !zipCode) {
      toast({ title: "Missing fields", description: "Please fill in all fields.", variant: "destructive" });
      return;
    }
    upsertProfile.mutate(
      {
        data: {
          branch,
          payGrade,
          yearsOfService,
          dependencyStatus: dependencyStatus as "single" | "married" | "with_children",
          zipCode,
        },
      },
      {
        onSuccess: () => {
          queryClient.invalidateQueries({ queryKey: getGetUserProfileQueryKey() });
          queryClient.invalidateQueries({ queryKey: getGetDashboardSummaryQueryKey() });
          toast({ title: "Profile Created", description: "Welcome to MilFi!" });
        },
        onError: (error: unknown) => {
          const message = error instanceof Error ? error.message : "Could not create profile. Please check your connection and try again.";
          toast({ title: "Profile Creation Failed", description: message, variant: "destructive" });
        },
      }
    );
  };

  const enlisted = payGrades?.filter((g) => g.category === "enlisted") ?? [];
  const officers = payGrades?.filter((g) => g.category === "officer") ?? [];
  const warrants = payGrades?.filter((g) => g.category === "warrant") ?? [];

  return (
    <div className="container mx-auto px-4 py-16 max-w-lg">
      <div className="text-center mb-8">
        <div className="w-16 h-16 mx-auto mb-4 rounded-xl bg-primary/10 flex items-center justify-center">
          <User className="w-8 h-8 text-primary" />
        </div>
        <h1 className="text-2xl font-bold" data-testid="text-setup-title">Set Up Your Profile</h1>
        <p className="mt-2 text-muted-foreground">Tell us about your service to personalize your dashboard.</p>
      </div>

      <Card className="border-border/50" data-testid="card-profile-setup">
        <CardContent className="p-6 space-y-5">
          <div className="space-y-2">
            <Label>Branch</Label>
            <Select value={branch} onValueChange={setBranch}>
              <SelectTrigger data-testid="select-trigger-branch">
                <SelectValue placeholder="Select branch" />
              </SelectTrigger>
              <SelectContent>
                {["Army", "Navy", "Air Force", "Marines", "Space Force", "Coast Guard"].map((b) => (
                  <SelectItem key={b} value={b}>{b}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label>Pay Grade</Label>
            <Select value={payGrade} onValueChange={setPayGrade}>
              <SelectTrigger data-testid="select-trigger-grade">
                <SelectValue placeholder="Select pay grade" />
              </SelectTrigger>
              <SelectContent>
                <div className="px-2 py-1.5 text-xs font-semibold text-muted-foreground">Enlisted</div>
                {enlisted.map((g) => (
                  <SelectItem key={g.grade} value={g.grade}>{g.grade} - {g.title}</SelectItem>
                ))}
                <div className="px-2 py-1.5 text-xs font-semibold text-muted-foreground mt-1">Officer</div>
                {officers.map((g) => (
                  <SelectItem key={g.grade} value={g.grade}>{g.grade} - {g.title}</SelectItem>
                ))}
                <div className="px-2 py-1.5 text-xs font-semibold text-muted-foreground mt-1">Warrant Officer</div>
                {warrants.map((g) => (
                  <SelectItem key={g.grade} value={g.grade}>{g.grade} - {g.title}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label>Years of Service: {yearsOfService}</Label>
            <Slider value={[yearsOfService]} onValueChange={([v]) => setYearsOfService(v!)} min={0} max={30} step={1} data-testid="slider-years" />
          </div>

          <div className="space-y-2">
            <Label>Dependency Status</Label>
            <Select value={dependencyStatus} onValueChange={setDependencyStatus}>
              <SelectTrigger data-testid="select-trigger-dependency">
                <SelectValue placeholder="Select status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="single">Single</SelectItem>
                <SelectItem value="married">Married</SelectItem>
                <SelectItem value="with_children">With Children</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label>Duty Station</Label>
            <Select value={zipCode} onValueChange={setZipCode}>
              <SelectTrigger data-testid="select-trigger-station">
                <SelectValue placeholder="Select station" />
              </SelectTrigger>
              <SelectContent>
                {stations?.map((s) => (
                  <SelectItem key={s.zipCode} value={s.zipCode}>{s.name} - {s.city}, {s.state}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <Button onClick={handleSubmit} className="w-full font-semibold" disabled={upsertProfile.isPending} data-testid="btn-create-profile">
            {upsertProfile.isPending ? "Creating..." : "Create Profile"}
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}

function RoleSelector() {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const upsertProfile = useUpsertUserProfile();
  const [, setLocation] = useLocation();

  const handleSelect = (role: Extract<UserRole, "service_member" | "spouse">) => {
    upsertProfile.mutate(
      { data: { userRole: role } },
      {
        onSuccess: () => {
          queryClient.invalidateQueries({ queryKey: getGetUserProfileQueryKey() });
          if (role === "spouse") {
            setLocation("/dashboard/spouse-onboarding");
          }
        },
        onError: (error: unknown) => {
          const message = error instanceof Error ? error.message : "Could not set your role. Please check your connection and try again.";
          toast({ title: "Role Selection Failed", description: message, variant: "destructive" });
        },
      }
    );
  };

  return (
    <div className="container mx-auto px-4 py-16 max-w-2xl">
      <div className="text-center mb-10">
        <div className="w-16 h-16 mx-auto mb-4 rounded-xl bg-primary/10 flex items-center justify-center">
          <Star className="w-8 h-8 text-primary fill-primary" />
        </div>
        <h1 className="text-3xl font-bold">Welcome to MilFi</h1>
        <p className="mt-2 text-muted-foreground text-lg">Tell us about yourself to get started.</p>
      </div>

      <div className="grid sm:grid-cols-2 gap-6">
        <button onClick={() => handleSelect("service_member")} disabled={upsertProfile.isPending} className="text-left" aria-label="Continue as Service Member">
          <Card className="border-border/50 hover:border-primary/40 transition-all h-full cursor-pointer group">
            <CardContent className="p-8 text-center">
              <div className="w-16 h-16 mx-auto mb-4 rounded-xl bg-[#c9a84c]/10 flex items-center justify-center">
                <Shield className="w-8 h-8 text-[#c9a84c]" />
              </div>
              <h2 className="text-xl font-bold mb-2">I'm a Service Member</h2>
              <p className="text-sm text-muted-foreground">Active duty, Guard, Reserve, or Veteran</p>
              <Button className="w-full mt-6 font-semibold group-hover:bg-primary/90">Continue as Service Member</Button>
            </CardContent>
          </Card>
        </button>

        <button onClick={() => handleSelect("spouse")} disabled={upsertProfile.isPending} className="text-left" aria-label="Continue as Military Spouse">
          <Card className="border-border/50 hover:border-primary/40 transition-all h-full cursor-pointer group">
            <CardContent className="p-8 text-center">
              <div className="w-16 h-16 mx-auto mb-4 rounded-xl bg-[#c9a84c]/10 flex items-center justify-center">
                <Home className="w-8 h-8 text-[#c9a84c]" />
              </div>
              <h2 className="text-xl font-bold mb-2">I'm a Military Spouse</h2>
              <p className="text-sm text-muted-foreground">I manage finances for a military household</p>
              <Button className="w-full mt-6 font-semibold group-hover:bg-primary/90">Continue as Military Spouse</Button>
            </CardContent>
          </Card>
        </button>
      </div>

      <p className="text-xs text-center text-muted-foreground mt-6">
        Not sure? You can change this later in Settings.
      </p>
    </div>
  );
}

function SharePrompt({ profile }: { profile: { userRole?: string; sharePromptDismissed?: string | null } | undefined }) {
  const [dismissed, setDismissed] = useState(false);
  const { toast } = useToast();
  const basePath = import.meta.env.BASE_URL.replace(/\/$/, "");

  const isSpouse = isSpouseRole(asUserRole(profile?.userRole));
  if (!isSpouse || profile?.sharePromptDismissed || dismissed) return null;

  const handleDismiss = async () => {
    setDismissed(true);
    try {
      await fetch(`${basePath}/api/user/dismiss-share-prompt`, {
        method: "POST",
        credentials: "include",
      });
    } catch {}
  };

  const fbText = "Just started using MilFi to manage our military finances \u2014 it calculated exactly what our PCS is going to cost us and showed our VA loan eligibility. Free to try: milfi.app";
  const smsText = "Have you tried MilFi? It's a financial app built for military families \u2014 tracks our benefits, VA loan eligibility, and PCS costs. milfi.app";

  const handleCopyFb = () => {
    navigator.clipboard.writeText(fbText);
    toast({ title: "Copied!", description: "Facebook post copied to clipboard." });
    trackShare("facebook");
    handleDismiss();
  };

  const handleSms = () => {
    window.open(`sms:?body=${encodeURIComponent(smsText)}`);
    trackShare("sms");
    handleDismiss();
  };

  const trackShare = async (channel: string) => {
    try {
      await fetch(`${basePath}/api/analytics/event`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({
          eventType: "spouse_share",
          eventData: { channel, user_role: profile?.userRole },
        }),
      });
    } catch {}
  };

  return (
    <Card className="mt-8 border-primary/30 bg-primary/5">
      <CardContent className="p-6">
        <div className="text-center">
          <h3 className="font-semibold mb-1">Know another military spouse who could use this?</h3>
          <p className="text-sm text-muted-foreground mb-4">Military families help each other — share MilFi with your spouse group</p>
          <div className="flex gap-3 justify-center">
            <Button onClick={handleCopyFb} variant="outline" size="sm">Copy for Facebook</Button>
            <Button onClick={handleSms} variant="outline" size="sm">Share via Text</Button>
          </div>
          <button onClick={handleDismiss} className="text-xs text-muted-foreground mt-4 hover:underline" aria-label="Dismiss share prompt">
            No thanks
          </button>
        </div>
      </CardContent>
    </Card>
  );
}
