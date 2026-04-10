import { useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { ProFeatureGate } from "@/components/pro-feature-gate";
import { useGetUserProfile } from "@workspace/api-client-react";
import { ProSubnav } from "@/components/pro-subnav";
import { FileText, ChevronDown, ChevronRight, DollarSign, MinusCircle, ArrowRightLeft, Calendar } from "lucide-react";

interface LESLineItem {
  code: string;
  name: string;
  description: string;
  exampleAmount: number;
  taxable: boolean;
}

interface LESSection {
  title: string;
  icon: React.ComponentType<{ className?: string }>;
  description: string;
  items: LESLineItem[];
}

function getLesSections(payGrade: string): LESSection[] {
  const isEnlisted = payGrade.startsWith("E");
  const isOfficer = payGrade.startsWith("O");

  const basePay = isOfficer ? 5500 : isEnlisted ? 3200 : 4400;
  const bah = isOfficer ? 2100 : isEnlisted ? 1500 : 1800;
  const bas = isEnlisted ? 452.56 : 311.68;

  return [
    {
      title: "Entitlements",
      icon: DollarSign,
      description: "All pay and allowances you are authorized to receive",
      items: [
        { code: "BASE PAY", name: "Basic Pay", description: "Your monthly salary based on pay grade and years of service. This is the foundation of your military compensation and is taxable income.", exampleAmount: basePay, taxable: true },
        { code: "BAH", name: "Basic Allowance for Housing", description: "A monthly allowance to help offset housing costs. The rate depends on your duty station ZIP code, pay grade, and dependency status. BAH is tax-free.", exampleAmount: bah, taxable: false },
        { code: "BAS", name: "Basic Allowance for Subsistence", description: "A monthly food allowance. Enlisted members receive a higher rate than officers because officers are expected to pay for their own meals. BAS is tax-free.", exampleAmount: bas, taxable: false },
        { code: "COLA", name: "Cost of Living Allowance", description: "Additional allowance for high-cost areas (CONUS) or overseas locations. Adjusts for local economy. Tax-free.", exampleAmount: 0, taxable: false },
        { code: "FSA", name: "Family Separation Allowance", description: "Paid when you are separated from dependents for more than 30 days due to military orders. Currently $250/month. Tax-free.", exampleAmount: 250, taxable: false },
        { code: "HDP", name: "Hardship Duty Pay", description: "Extra pay for duty in locations or under conditions deemed to be hardship. Ranges from $50-$150/month depending on location.", exampleAmount: 100, taxable: true },
        { code: "HFP/IDP", name: "Hostile Fire / Imminent Danger Pay", description: "Paid when serving in a designated hostile fire or imminent danger zone. Currently $225/month. Tax-free under CZTE.", exampleAmount: 225, taxable: false },
      ],
    },
    {
      title: "Deductions",
      icon: MinusCircle,
      description: "Mandatory and voluntary withholdings from your pay",
      items: [
        { code: "FITW", name: "Federal Income Tax Withholding", description: "Federal income tax withheld based on your W-4 elections. Only applies to taxable pay (base pay, special pays). Allowances like BAH and BAS are not taxed.", exampleAmount: -(basePay * 0.15), taxable: true },
        { code: "SITW", name: "State Income Tax Withholding", description: "State income tax based on your state of legal residence (SLR). Some states have no income tax. You can change your SLR to a tax-free state if eligible.", exampleAmount: -(basePay * 0.04), taxable: true },
        { code: "FICA-SS", name: "Social Security Tax (OASDI)", description: "Social Security tax at 6.2% of taxable wages up to the annual cap. This funds your future Social Security benefits.", exampleAmount: -(basePay * 0.062), taxable: true },
        { code: "FICA-MED", name: "Medicare Tax", description: "Medicare tax at 1.45% of all taxable wages with no cap. Funds the Medicare health insurance program.", exampleAmount: -(basePay * 0.0145), taxable: true },
        { code: "SGLI", name: "Servicemembers Group Life Insurance", description: "Life insurance premium. Maximum coverage is $500,000 at $25/month. You can reduce coverage or decline.", exampleAmount: -25, taxable: false },
        { code: "TSGLI", name: "Traumatic Injury Protection", description: "Automatic $1/month add-on to SGLI providing lump-sum payment for qualifying traumatic injuries.", exampleAmount: -1, taxable: false },
        { code: "TSP", name: "Thrift Savings Plan Contribution", description: "Your retirement savings contribution. Can be Traditional (pre-tax) or Roth (post-tax). The government matches up to 5% under BRS.", exampleAmount: -(basePay * 0.05), taxable: false },
        { code: "AFRDP", name: "Armed Forces Retirement Contribution", description: "Applies only to members who entered service after certain dates under specific retirement systems. Usually 0 for most members.", exampleAmount: 0, taxable: false },
      ],
    },
    {
      title: "Allotments",
      icon: ArrowRightLeft,
      description: "Voluntary recurring payments you have set up",
      items: [
        { code: "DISCRETIONARY", name: "Discretionary Allotment", description: "Voluntary allotments to bank accounts, family members, or investment accounts. You can set up, modify, or stop these through myPay.", exampleAmount: -500, taxable: false },
        { code: "CHARITY", name: "Combined Federal Campaign", description: "Voluntary charitable donations through the CFC program. Deducted from each paycheck.", exampleAmount: -20, taxable: false },
        { code: "REPAY", name: "Loan/Debt Repayment", description: "Allotments for repaying military-related debts, advance pay, or excess leave. These are typically non-discretionary until the debt is paid.", exampleAmount: 0, taxable: false },
      ],
    },
    {
      title: "Leave",
      icon: Calendar,
      description: "Your leave balance and usage tracking",
      items: [
        { code: "BF BAL", name: "Brought Forward Balance", description: "Leave balance carried over from the previous fiscal year. You can carry a maximum of 60 days (special rules may allow up to 120 days).", exampleAmount: 15, taxable: false },
        { code: "EARNED", name: "Leave Earned", description: "You earn 2.5 days of leave per month (30 days per year). This accrues regardless of whether you take leave.", exampleAmount: 2.5, taxable: false },
        { code: "USED", name: "Leave Used", description: "Days of leave taken this period. Charged leave includes regular leave, emergency leave, and convalescent leave.", exampleAmount: 0, taxable: false },
        { code: "CR BAL", name: "Current Balance", description: "Your current available leave balance. Use-or-lose leave above 60 days must be taken before end of fiscal year (Sep 30).", exampleAmount: 17.5, taxable: false },
        { code: "ETS BAL", name: "ETS Balance", description: "Projected leave balance at your End of Term of Service. Important for terminal leave planning.", exampleAmount: 45, taxable: false },
      ],
    },
  ];
}

function formatAmount(amount: number, isLeave?: boolean): string {
  if (isLeave) return amount.toFixed(1);
  if (amount === 0) return "$0.00";
  const formatted = new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
  }).format(Math.abs(amount));
  return amount < 0 ? `-${formatted}` : formatted;
}

function SectionCard({ section, isLeaveSection }: { section: LESSection; isLeaveSection: boolean }) {
  const [expanded, setExpanded] = useState(false);
  const Icon = section.icon;

  const total = section.items.reduce((sum, item) => sum + item.exampleAmount, 0);

  return (
    <Card className="border-border/50">
      <button
        onClick={() => setExpanded(!expanded)}
        className="w-full text-left"
        aria-expanded={expanded}
        aria-label={`${section.title} section, ${expanded ? "collapse" : "expand"}`}
      >
        <CardContent className="p-5">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center">
                <Icon className="w-5 h-5 text-primary" />
              </div>
              <div>
                <h3 className="font-semibold">{section.title}</h3>
                <p className="text-xs text-muted-foreground">
                  {section.description}
                </p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              {!isLeaveSection && (
                <span className={`font-bold ${total >= 0 ? "text-primary" : "text-destructive-foreground"}`}>
                  {formatAmount(total)}
                </span>
              )}
              {expanded ? (
                <ChevronDown className="w-5 h-5 text-muted-foreground" />
              ) : (
                <ChevronRight className="w-5 h-5 text-muted-foreground" />
              )}
            </div>
          </div>
        </CardContent>
      </button>

      {expanded && (
        <div className="border-t border-border/50">
          {section.items.map((item) => (
            <div
              key={item.code}
              className="px-5 py-4 border-b border-border/30 last:border-b-0 hover:bg-secondary/30 transition-colors"
            >
              <div className="flex items-start justify-between mb-1">
                <div className="flex items-center gap-2">
                  <span className="text-xs font-mono bg-muted px-1.5 py-0.5 rounded text-muted-foreground">
                    {item.code}
                  </span>
                  <span className="font-medium text-sm">{item.name}</span>
                </div>
                <div className="text-right flex-shrink-0 ml-4">
                  <span className={`font-semibold text-sm ${item.exampleAmount < 0 ? "text-destructive-foreground" : ""}`}>
                    {isLeaveSection
                      ? `${formatAmount(item.exampleAmount, true)} days`
                      : formatAmount(item.exampleAmount)}
                  </span>
                  {!isLeaveSection && (
                    <span className={`block text-xs ${item.taxable ? "text-destructive-foreground" : "text-primary"}`}>
                      {item.taxable ? "Taxable" : "Tax-free"}
                    </span>
                  )}
                </div>
              </div>
              <p className="text-xs text-muted-foreground leading-relaxed mt-1">
                {item.description}
              </p>
            </div>
          ))}
        </div>
      )}
    </Card>
  );
}

function LesDecoderContent() {
  const { data: profile } = useGetUserProfile();
  const payGrade = profile?.payGrade ?? "E-5";
  const sections = getLesSections(payGrade);

  const totalEntitlements = sections[0].items.reduce((s, i) => s + i.exampleAmount, 0);
  const totalDeductions = sections[1].items.reduce((s, i) => s + i.exampleAmount, 0);
  const totalAllotments = sections[2].items.reduce((s, i) => s + i.exampleAmount, 0);
  const netPay = totalEntitlements + totalDeductions + totalAllotments;

  return (
    <>
    <ProSubnav />
    <div className="container mx-auto px-4 py-10 md:py-16 max-w-4xl">
      <div className="mb-10">
        <div className="inline-flex items-center gap-2 rounded-full border border-primary/30 bg-primary/10 px-3 py-1 mb-4">
          <FileText className="w-3.5 h-3.5 text-primary" />
          <span className="text-xs font-semibold text-primary uppercase tracking-wider">
            LES Decoder
          </span>
        </div>
        <h1 className="text-3xl md:text-4xl font-bold">
          Leave & Earnings Statement Decoder
        </h1>
        <p className="mt-2 text-muted-foreground text-lg">
          Every line item on your LES explained in plain English.
          Showing example amounts for pay grade {payGrade}.
        </p>
      </div>

      <Card className="border-primary/30 bg-primary/5 mb-6">
        <CardContent className="p-5">
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 text-center">
            <div>
              <p className="text-xs text-muted-foreground">Entitlements</p>
              <p className="text-lg font-bold text-primary">
                {formatAmount(totalEntitlements)}
              </p>
            </div>
            <div>
              <p className="text-xs text-muted-foreground">Deductions</p>
              <p className="text-lg font-bold text-destructive-foreground">
                {formatAmount(totalDeductions)}
              </p>
            </div>
            <div>
              <p className="text-xs text-muted-foreground">Allotments</p>
              <p className="text-lg font-bold text-destructive-foreground">
                {formatAmount(totalAllotments)}
              </p>
            </div>
            <div>
              <p className="text-xs text-muted-foreground">Net Pay</p>
              <p className="text-lg font-bold">
                {formatAmount(netPay)}
              </p>
            </div>
          </div>
        </CardContent>
      </Card>

      <div className="space-y-4">
        {sections.map((section) => (
          <SectionCard
            key={section.title}
            section={section}
            isLeaveSection={section.title === "Leave"}
          />
        ))}
      </div>

      <Card className="border-border/50 mt-6">
        <CardContent className="p-5">
          <h3 className="font-semibold mb-2">Understanding Your LES</h3>
          <ul className="space-y-1.5 text-sm text-muted-foreground">
            <li>
              Your LES is produced on the 1st and 15th of each month
              and available on myPay.
            </li>
            <li>
              Review every LES for accuracy -- errors in pay grade,
              years of service, or allowances can cost you thousands.
            </li>
            <li>
              Tax-free allowances (BAH, BAS) are a significant military
              benefit not shown on your W-2.
            </li>
            <li>
              Amounts shown above are examples for {payGrade}. Your
              actual amounts may vary.
            </li>
          </ul>
        </CardContent>
      </Card>
    </div>
    </>
  );
}

export function LesDecoderPage() {
  return (
    <ProFeatureGate featureName="LES Decoder">
      <LesDecoderContent />
    </ProFeatureGate>
  );
}
