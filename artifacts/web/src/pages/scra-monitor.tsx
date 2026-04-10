import { useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { ProFeatureGate } from "@/components/pro-feature-gate";
import { ProSubnav } from "@/components/pro-subnav";
import {
  Shield, Percent, Home, Phone, Scale, FileCheck,
  AlertTriangle, ExternalLink, CheckCircle2, Circle,
} from "lucide-react";

interface SCRAProtection {
  icon: React.ComponentType<{ className?: string }>;
  title: string;
  summary: string;
  details: string[];
  statute: string;
}

const SCRA_PROTECTIONS: SCRAProtection[] = [
  {
    icon: Percent,
    title: "Interest Rate Cap at 6%",
    summary: "Pre-service debts (credit cards, auto loans, mortgages) must be reduced to 6% APR upon request.",
    details: [
      "Applies to obligations incurred BEFORE active duty",
      "Must provide written notice and a copy of military orders to each creditor",
      "Creditor must forgive the excess interest (not defer it)",
      "Applies for the duration of military service plus additional protections",
      "Includes credit cards, auto loans, student loans, and mortgages",
      "The creditor cannot accelerate payment or add penalties for requesting the cap",
    ],
    statute: "50 U.S.C. \u00A7 3937",
  },
  {
    icon: Home,
    title: "Lease Termination Rights",
    summary: "Terminate residential and auto leases early without penalty when entering active duty or receiving PCS/deployment orders.",
    details: [
      "Residential leases: Can terminate with 30 days' written notice after the next rent payment",
      "Auto leases: Can terminate if entering active duty for 180+ days",
      "Must provide written notice and a copy of military orders",
      "Landlord cannot charge early termination fees or penalties",
      "Also applies to PCS moves of 35+ miles from the current location",
      "Protects against eviction for rent under a certain threshold without court order",
    ],
    statute: "50 U.S.C. \u00A7\u00A7 3955-3956",
  },
  {
    icon: Scale,
    title: "Foreclosure & Repossession Protection",
    summary: "Property cannot be foreclosed or repossessed without a court order during service and 12 months after.",
    details: [
      "Applies to mortgages and other secured obligations originated before active duty",
      "No foreclosure, sale, or seizure of property without a court order",
      "Court can stay proceedings for the duration of service plus additional time",
      "Protection extends 12 months after end of military service",
      "Interest rate on the mortgage can be capped at 6% during service",
      "Court must appoint an attorney if you cannot appear",
    ],
    statute: "50 U.S.C. \u00A7\u00A7 3953-3958",
  },
  {
    icon: Phone,
    title: "Cell Phone Contract Termination",
    summary: "Terminate or suspend cell phone contracts without early termination fees when deploying or receiving PCS orders.",
    details: [
      "Can terminate contracts if deploying for 90+ days to a location that does not support the contract",
      "Can suspend contracts during deployment at no charge",
      "No early termination fees apply",
      "Must provide written notice and a copy of military orders",
      "Also applies to internet and other telecommunications service contracts",
      "Carrier must restore service upon return without additional fees",
    ],
    statute: "50 U.S.C. \u00A7 3956",
  },
];

const DID_YOU_KNOW = [
  "SCRA protections are automatic -- you do not need to file anything to be covered. However, you DO need to notify creditors to activate specific benefits like the 6% rate cap.",
  "The SCRA also protects against default judgments. If you are sued and cannot appear due to military duties, the court must appoint an attorney to represent you.",
  "SCRA violations by creditors can result in fines, imprisonment, and civil liability. The Department of Justice actively prosecutes violations.",
  "Reservists and National Guard members activated under federal orders receive the same SCRA protections as active duty members.",
  "The Military Lending Act (MLA) provides additional protections specifically for active duty members, capping interest at 36% on new consumer credit.",
];

interface ChecklistItem {
  id: string;
  text: string;
  category: string;
}

const CHECKLIST: ChecklistItem[] = [
  { id: "orders", text: "Gather copies of your military orders (at least 3-4 copies)", category: "Preparation" },
  { id: "debts", text: "List all pre-service debts with current interest rates", category: "Preparation" },
  { id: "credit-letters", text: "Send written SCRA rate reduction requests to each creditor", category: "Interest Rate Cap" },
  { id: "credit-confirm", text: "Follow up to confirm rate reductions were applied", category: "Interest Rate Cap" },
  { id: "credit-report", text: "Check credit reports to verify rate changes", category: "Interest Rate Cap" },
  { id: "lease-review", text: "Review residential and auto lease terms", category: "Leases" },
  { id: "lease-notify", text: "Send termination notice with orders if needed", category: "Leases" },
  { id: "phone-notify", text: "Contact cell/internet providers about suspension or termination", category: "Contracts" },
  { id: "jag", text: "Visit your installation's legal assistance office for help", category: "Legal" },
  { id: "scra-website", text: "Register on the DOD SCRA website for verification letters", category: "Legal" },
];

function ProtectionCard({ protection }: { protection: SCRAProtection }) {
  const [expanded, setExpanded] = useState(false);
  const Icon = protection.icon;

  return (
    <Card className="border-border/50">
      <CardContent className="p-5">
        <div className="flex items-start gap-3 mb-3">
          <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center flex-shrink-0">
            <Icon className="w-5 h-5 text-primary" />
          </div>
          <div className="flex-1">
            <h3 className="font-semibold">{protection.title}</h3>
            <p className="text-sm text-muted-foreground mt-1">
              {protection.summary}
            </p>
          </div>
        </div>

        <button
          onClick={() => setExpanded(!expanded)}
          className="text-xs text-primary font-medium hover:text-primary/80 transition-colors"
        >
          {expanded ? "Show less" : "Show details"}
        </button>

        {expanded && (
          <div className="mt-3 pt-3 border-t border-border/50">
            <ul className="space-y-2">
              {protection.details.map((detail, i) => (
                <li
                  key={i}
                  className="flex items-start gap-2 text-sm text-muted-foreground"
                >
                  <CheckCircle2 className="w-4 h-4 text-primary flex-shrink-0 mt-0.5" />
                  <span>{detail}</span>
                </li>
              ))}
            </ul>
            <p className="text-xs text-muted-foreground mt-3 italic">
              Reference: {protection.statute}
            </p>
          </div>
        )}
      </CardContent>
    </Card>
  );
}

function ScraMonitorContent() {
  const [checked, setChecked] = useState<Set<string>>(new Set());

  const toggleCheck = (id: string) => {
    setChecked((prev) => {
      const next = new Set(prev);
      if (next.has(id)) {
        next.delete(id);
      } else {
        next.add(id);
      }
      return next;
    });
  };

  const categories = [...new Set(CHECKLIST.map((c) => c.category))];

  return (
    <>
    <ProSubnav />
    <div className="container mx-auto px-4 py-10 md:py-16 max-w-4xl">
      <div className="mb-10">
        <div className="inline-flex items-center gap-2 rounded-full border border-primary/30 bg-primary/10 px-3 py-1 mb-4">
          <Shield className="w-3.5 h-3.5 text-primary" />
          <span className="text-xs font-semibold text-primary uppercase tracking-wider">
            SCRA Monitor
          </span>
        </div>
        <h1 className="text-3xl md:text-4xl font-bold">
          SCRA Protections Guide
        </h1>
        <p className="mt-2 text-muted-foreground text-lg">
          Understand and activate your rights under the Servicemembers Civil
          Relief Act.
        </p>
      </div>

      <div className="space-y-4 mb-10">
        {SCRA_PROTECTIONS.map((protection) => (
          <ProtectionCard key={protection.title} protection={protection} />
        ))}
      </div>

      <div className="grid lg:grid-cols-2 gap-8">
        <div>
          <h2 className="text-xl font-bold mb-4 flex items-center gap-2">
            <AlertTriangle className="w-5 h-5 text-primary" />
            Did You Know?
          </h2>
          <div className="space-y-3">
            {DID_YOU_KNOW.map((fact, i) => (
              <Card key={i} className="border-border/50">
                <CardContent className="p-4">
                  <p className="text-sm text-muted-foreground">{fact}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>

        <div>
          <h2 className="text-xl font-bold mb-4 flex items-center gap-2">
            <FileCheck className="w-5 h-5 text-primary" />
            SCRA Action Checklist
          </h2>
          <Card className="border-border/50">
            <CardContent className="p-5">
              <p className="text-sm text-muted-foreground mb-4">
                {checked.size} of {CHECKLIST.length} completed
              </p>
              {categories.map((category) => (
                <div key={category} className="mb-4 last:mb-0">
                  <p className="text-xs font-semibold text-primary uppercase tracking-wider mb-2">
                    {category}
                  </p>
                  <div className="space-y-2">
                    {CHECKLIST.filter((c) => c.category === category).map(
                      (item) => (
                        <button
                          key={item.id}
                          onClick={() => toggleCheck(item.id)}
                          className="flex items-start gap-3 w-full text-left group"
                        >
                          {checked.has(item.id) ? (
                            <CheckCircle2 className="w-5 h-5 text-primary flex-shrink-0 mt-0.5" />
                          ) : (
                            <Circle className="w-5 h-5 text-muted-foreground flex-shrink-0 mt-0.5 group-hover:text-primary transition-colors" />
                          )}
                          <span
                            className={`text-sm ${checked.has(item.id) ? "line-through text-muted-foreground" : ""}`}
                          >
                            {item.text}
                          </span>
                        </button>
                      )
                    )}
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>

          <Card className="border-border/50 mt-4">
            <CardContent className="p-4">
              <h3 className="font-semibold text-sm mb-2">Official Resources</h3>
              <ul className="space-y-2">
                {[
                  { label: "DOD SCRA Website", url: "https://scra.dmdc.osd.mil/" },
                  { label: "Military OneSource", url: "https://www.militaryonesource.mil/" },
                  { label: "CFPB Servicemember Resources", url: "https://www.consumerfinance.gov/consumer-tools/educator-tools/servicemembers/" },
                ].map((link) => (
                  <li key={link.label}>
                    <a
                      href={link.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center gap-2 text-sm text-primary hover:text-primary/80 transition-colors"
                    >
                      <ExternalLink className="w-3.5 h-3.5" />
                      {link.label}
                    </a>
                  </li>
                ))}
              </ul>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
    </>
  );
}

export function ScraMonitorPage() {
  return (
    <ProFeatureGate featureName="SCRA Monitor">
      <ScraMonitorContent />
    </ProFeatureGate>
  );
}
