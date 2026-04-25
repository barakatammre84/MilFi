import { useState, useEffect } from "react";
import { Link } from "wouter";
import { useUser } from "@clerk/react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { useToast } from "@/hooks/use-toast";
import { useGetUserProfile } from "@workspace/api-client-react";
import { asUserRole, isServiceMemberRole, isSpouseRole } from "@workspace/shared";
import {
  Users, DollarSign, TrendingDown, Home, Copy, MessageSquare,
  AlertCircle, CheckCircle2, Shield, Star, Crown, BadgeCheck,
} from "lucide-react";
import { affiliateLenders } from "@/data/affiliate-lenders";
import { LenderCard, AdvertisingDisclosure } from "@/components/lender-card";

const API_BASE = import.meta.env.BASE_URL.replace(/\/$/, "");

function formatCurrency(amount: number): string {
  return new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(amount);
}

interface HouseholdData {
  household: {
    id: number;
    householdName: string;
    deploymentModeActive: boolean;
  } | null;
  members: {
    id: number;
    clerkId: string;
    branch: string | null;
    payGrade: string | null;
    yearsOfService: number | null;
    userRole: string;
  }[];
  linked: boolean;
}

export function HouseholdDashboardPage() {
  const { user } = useUser();
  const { toast } = useToast();
  const { data: profile } = useGetUserProfile();
  const [householdData, setHouseholdData] = useState<HouseholdData | null>(null);
  const [loading, setLoading] = useState(true);
  const [inviteCode, setInviteCode] = useState("");
  const [joiningCode, setJoiningCode] = useState("");
  const [showInviteModal, setShowInviteModal] = useState(false);
  const [inviting, setInviting] = useState(false);
  const [joining, setJoining] = useState(false);

  useEffect(() => {
    fetchHousehold();
  }, []);

  const fetchHousehold = async () => {
    try {
      const res = await fetch(`${API_BASE}/api/household`, { credentials: "include" });
      const data = await res.json();
      setHouseholdData(data);
    } catch {
      toast({ title: "Error", description: "Could not load household data", variant: "destructive" });
    } finally {
      setLoading(false);
    }
  };

  const handleCreateInvite = async () => {
    setInviting(true);
    try {
      const res = await fetch(`${API_BASE}/api/household/invite`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({}),
      });
      const data = await res.json();
      if (data.success) {
        setInviteCode(data.inviteToken);
        setShowInviteModal(true);
        fetchHousehold();
        trackAnalytics("invite_created", { channel: "dashboard" });
      } else {
        toast({ title: "Error", description: data.error || "Could not create invite", variant: "destructive" });
      }
    } catch {
      toast({ title: "Error", description: "Something went wrong", variant: "destructive" });
    } finally {
      setInviting(false);
    }
  };

  const handleJoinHousehold = async () => {
    if (!joiningCode) return;
    setJoining(true);
    try {
      const res = await fetch(`${API_BASE}/api/household/join`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ inviteToken: joiningCode }),
      });
      const data = await res.json();
      if (data.success) {
        toast({ title: "Joined!", description: "You've been linked to the household." });
        fetchHousehold();
      } else {
        toast({ title: "Error", description: data.error || "Could not join household", variant: "destructive" });
      }
    } catch {
      toast({ title: "Error", description: "Something went wrong", variant: "destructive" });
    } finally {
      setJoining(false);
    }
  };

  const copyInviteLink = () => {
    const domain = window.location.origin;
    const basePath = import.meta.env.BASE_URL.replace(/\/$/, "");
    navigator.clipboard.writeText(`${domain}${basePath}/join?code=${inviteCode}`);
    toast({ title: "Copied!", description: "Invite link copied to clipboard." });
  };

  const shareViaSms = () => {
    const domain = window.location.origin;
    const basePath = import.meta.env.BASE_URL.replace(/\/$/, "");
    const link = `${domain}${basePath}/join?code=${inviteCode}`;
    const text = `Join me on MilFi — the financial app built for military families. Use code ${inviteCode} or click: ${link}`;
    window.open(`sms:?body=${encodeURIComponent(text)}`);
    trackAnalytics("spouse_share", { channel: "sms" });
  };

  const trackAnalytics = async (eventType: string, eventData: Record<string, string>) => {
    try {
      await fetch(`${API_BASE}/api/analytics/event`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ eventType, eventData }),
      });
    } catch {}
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

  if (!householdData?.linked) {
    return (
      <div className="container mx-auto px-4 py-10 md:py-16 max-w-2xl">
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold">Household</h1>
          <p className="mt-2 text-muted-foreground">Connect with your partner for a full household financial picture.</p>
        </div>

        <Card className="border-primary/30 bg-primary/5 mb-6">
          <CardContent className="p-6 text-center">
            <Users className="w-12 h-12 mx-auto mb-4 text-primary" />
            <h2 className="text-xl font-bold mb-2">Connect with your partner</h2>
            <p className="text-muted-foreground mb-6">
              See your full household financial picture — combined income, DTI comparison, and VA loan impact.
            </p>

            {isServiceMemberRole(asUserRole(profile?.userRole)) ? (
              <Button onClick={handleCreateInvite} disabled={inviting} className="font-semibold gap-2">
                <Users className="w-4 h-4" />
                {inviting ? "Creating invite..." : "Invite Your Spouse"}
              </Button>
            ) : (
              <div className="space-y-4 max-w-sm mx-auto">
                <p className="text-sm font-medium">Enter your partner's invite code</p>
                <Input
                  placeholder="e.g. A3F9B2"
                  value={joiningCode}
                  onChange={(e) => setJoiningCode(e.target.value.toUpperCase())}
                  className="text-center text-lg tracking-widest font-mono"
                  maxLength={6}
                />
                <Button onClick={handleJoinHousehold} disabled={!joiningCode || joining} className="w-full">
                  {joining ? "Joining..." : "Join Household"}
                </Button>
              </div>
            )}
          </CardContent>
        </Card>

        {showInviteModal && <InviteModal code={inviteCode} onCopy={copyInviteLink} onSms={shareViaSms} onClose={() => setShowInviteModal(false)} />}
      </div>
    );
  }

  const smMember = householdData.members.find(m => isServiceMemberRole(asUserRole(m.userRole)));
  const spouseMember = householdData.members.find(m => isSpouseRole(asUserRole(m.userRole)));

  return (
    <div className="container mx-auto px-4 py-10 md:py-16 max-w-5xl">
      <div className="mb-8">
        <div className="flex items-center gap-3">
          <h1 className="text-3xl font-bold">{householdData.household?.householdName || "Your Household"}</h1>
          <span className="inline-flex items-center gap-1 text-xs font-medium bg-green-500/10 text-green-600 px-2 py-1 rounded-full">
            <CheckCircle2 className="w-3 h-3" /> Linked Household
          </span>
        </div>
        <p className="mt-2 text-muted-foreground">Your combined household financial overview.</p>
      </div>

      <div className="grid md:grid-cols-2 gap-6 mb-8">
        <Card className="border-border/50">
          <CardHeader className="pb-3">
            <div className="flex items-center gap-2">
              <Shield className="w-5 h-5 text-primary" />
              <h3 className="font-semibold">Military Income</h3>
            </div>
          </CardHeader>
          <CardContent className="pt-0 space-y-2 text-sm">
            {smMember?.payGrade ? (
              <>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Pay Grade</span>
                  <span className="font-medium">{smMember.payGrade}</span>
                </div>
                <p className="text-xs text-muted-foreground italic mt-2">
                  Lender counts non-taxable income (BAH/BAS) at 1.25x face value
                </p>
              </>
            ) : (
              <p className="text-muted-foreground">Service member profile incomplete</p>
            )}
          </CardContent>
        </Card>

        <Card className="border-border/50">
          <CardHeader className="pb-3">
            <div className="flex items-center gap-2">
              <DollarSign className="w-5 h-5 text-primary" />
              <h3 className="font-semibold">Spouse Income</h3>
            </div>
          </CardHeader>
          <CardContent className="pt-0 space-y-2 text-sm">
            {spouseMember ? (
              <>
                <p className="text-muted-foreground">Taxable income - counted at face value</p>
                <p className="text-xs text-muted-foreground italic">Not grossed up - already post-tax</p>
              </>
            ) : (
              <p className="text-muted-foreground">Spouse has not completed profile</p>
            )}
          </CardContent>
        </Card>
      </div>

      <Card className="border-primary/30 bg-primary/5 mb-8">
        <CardContent className="p-6 text-center">
          <p className="text-sm text-muted-foreground mb-1">Combined Household Qualifying Income</p>
          <p className="text-xs text-muted-foreground">
            This is what a VA lender uses for your DTI calculation
          </p>
        </CardContent>
      </Card>

      <div className="grid sm:grid-cols-3 gap-4 mb-8">
        <Card className="border-border/50">
          <CardContent className="p-5 text-center">
            <p className="text-xs text-muted-foreground mb-1">SM Solo DTI</p>
            <p className="text-2xl font-bold">--</p>
            <p className="text-xs text-muted-foreground mt-1">Military income vs SM debts</p>
          </CardContent>
        </Card>
        <Card className="border-primary/30 bg-primary/5">
          <CardContent className="p-5 text-center">
            <p className="text-xs text-primary font-semibold mb-1">Combined DTI</p>
            <p className="text-2xl font-bold text-primary">--</p>
            <p className="text-xs text-muted-foreground mt-1">Combined income vs all debts</p>
          </CardContent>
        </Card>
        <Card className="border-border/50">
          <CardContent className="p-5 text-center">
            <p className="text-xs text-muted-foreground mb-1">VA Loan Impact</p>
            <p className="text-2xl font-bold">--</p>
            <p className="text-xs text-muted-foreground mt-1">Additional home value qualification</p>
          </CardContent>
        </Card>
      </div>

      <p className="text-xs text-center text-muted-foreground">
        Educational estimates only. Actual lender qualification varies. MilFi is not a mortgage broker or lender.
      </p>

      <div className="mt-10">
        <div className="mb-4">
          <div className="flex items-center gap-2 mb-1">
            <BadgeCheck className="w-5 h-5 text-[#c9a84c]" />
            <h2 className="text-xl font-bold">VA Loan Lenders</h2>
          </div>
          <p className="text-sm text-muted-foreground">
            As an eligible service member, explore these top-rated VA loan lenders trusted by the military community.
          </p>
        </div>
        <div className="grid sm:grid-cols-2 gap-4">
          {affiliateLenders.map((lender) => (
            <LenderCard key={lender.id} lender={lender} />
          ))}
        </div>
        <AdvertisingDisclosure />
      </div>

      {householdData.household?.deploymentModeActive && (
        <Card className="border-primary/30 bg-primary/5 mt-8">
          <CardContent className="p-6">
            <div className="flex items-center gap-3 mb-3">
              <Shield className="w-5 h-5 text-primary" />
              <h3 className="font-semibold text-primary">Deployment Mode Active</h3>
            </div>
            <p className="text-sm text-muted-foreground mb-4">
              Deployment financial planning tools are available.
            </p>
            <Link href="/dashboard/deployment-manager">
              <Button variant="outline" size="sm">View Deployment Dashboard</Button>
            </Link>
          </CardContent>
        </Card>
      )}
    </div>
  );
}

function InviteModal({ code, onCopy, onSms, onClose }: { code: string; onCopy: () => void; onSms: () => void; onClose: () => void }) {
  const formatted = code.slice(0, 2) + " " + code.slice(2, 4) + " " + code.slice(4, 6);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
      <Card className="max-w-md w-full border-primary/30">
        <CardContent className="p-6 space-y-6">
          <div className="text-center">
            <h2 className="text-xl font-bold mb-2">Invite Your Spouse to MilFi</h2>
            <p className="text-sm text-muted-foreground">Share this code so they can join your household.</p>
          </div>

          <div className="bg-[#0a1628] rounded-lg p-6 text-center">
            <p className="text-3xl font-mono font-bold tracking-[0.3em] text-[#c9a84c]">
              {formatted}
            </p>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <Button onClick={onCopy} variant="outline" className="gap-2">
              <Copy className="w-4 h-4" /> Copy Link
            </Button>
            <Button onClick={onSms} variant="outline" className="gap-2">
              <MessageSquare className="w-4 h-4" /> Share via Text
            </Button>
          </div>

          <FamilyProUpsell context="invite_create" />

          <p className="text-xs text-center text-muted-foreground">
            This code expires in 7 days. Share it however works best for you.
          </p>

          <Button variant="ghost" onClick={onClose} className="w-full text-sm">
            Done
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}

function FamilyProUpsell({ context }: { context: "invite_create" | "spouse_join" }) {
  const [billingCycle, setBillingCycle] = useState<"monthly" | "yearly">("monthly");
  const [loading, setLoading] = useState(false);
  const { toast } = useToast();

  const trackImpression = async () => {
    try {
      await fetch(`${API_BASE}/api/analytics/event`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ eventType: "family_pro_impression", eventData: { context } }),
      });
    } catch {}
  };

  useEffect(() => { trackImpression(); }, []);

  const handleUpgrade = async () => {
    setLoading(true);
    try {
      await fetch(`${API_BASE}/api/analytics/event`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ eventType: "family_pro_click", eventData: { context, billingCycle } }),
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
    <div className="border border-[#c9a84c]/30 rounded-lg bg-[#c9a84c]/5 p-4">
      <div className="flex items-center gap-2 mb-2">
        <Crown className="w-4 h-4 text-[#c9a84c]" />
        <h3 className="text-sm font-semibold">Upgrade to Family Pro</h3>
      </div>
      <p className="text-xs text-muted-foreground mb-3">
        {context === "invite_create"
          ? "Unlock household-level financial tools for both you and your spouse."
          : "Get the most out of MilFi together with household-level tools."}
      </p>
      <ul className="text-xs text-muted-foreground space-y-1 mb-3">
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
      <div className="flex items-center gap-2 mb-3">
        <button
          onClick={() => setBillingCycle("monthly")}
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
    </div>
  );
}
