import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Slider } from "@/components/ui/slider";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Empty, EmptyHeader, EmptyMedia, EmptyTitle, EmptyDescription } from "@/components/ui/empty";
import {
  Briefcase, DollarSign, GraduationCap, Scale, FileText,
  ExternalLink, AlertTriangle, CheckCircle2, Clock, Plus, Trash2,
} from "lucide-react";

function formatCurrency(amount: number): string {
  return new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(amount);
}

const MYCAA_ELIGIBLE_GRADES = [
  "E-1", "E-2", "E-3", "E-4", "E-5", "E-6", "E-7", "E-8", "E-9",
  "W-1", "W-2", "W-3",
  "O-1", "O-2", "O-3",
];

const US_STATES = [
  "AL","AK","AZ","AR","CA","CO","CT","DE","FL","GA","HI","ID","IL","IN","IA",
  "KS","KY","LA","ME","MD","MA","MI","MN","MS","MO","MT","NE","NV","NH","NJ",
  "NM","NY","NC","ND","OH","OK","OR","PA","RI","SC","SD","TN","TX","UT","VT",
  "VA","WA","WV","WI","WY","DC",
];

interface LicenseEntry {
  id: number;
  type: string;
  issuingState: string;
  licenseNumber: string;
  expirationDate: string;
  dutyStationState: string;
}

export function SpouseToolsPage() {
  return (
    <div className="container mx-auto px-4 py-10 md:py-16 max-w-5xl">
      <div className="mb-8">
        <h1 className="text-3xl font-bold">Spouse Financial Tools</h1>
        <p className="mt-2 text-muted-foreground">Tools built specifically for military spouses and family members.</p>
      </div>

      <Tabs defaultValue="career" className="space-y-6">
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="career" className="gap-2"><Briefcase className="w-4 h-4" /> Career Planner</TabsTrigger>
          <TabsTrigger value="msrra" className="gap-2"><Scale className="w-4 h-4" /> MSRRA Tax</TabsTrigger>
          <TabsTrigger value="licenses" className="gap-2"><FileText className="w-4 h-4" /> Licenses</TabsTrigger>
        </TabsList>

        <TabsContent value="career"><CareerIncomePlanner /></TabsContent>
        <TabsContent value="msrra"><MsrraTaxReference /></TabsContent>
        <TabsContent value="licenses"><ProfessionalLicenseTracker /></TabsContent>
      </Tabs>
    </div>
  );
}

function CareerIncomePlanner() {
  const [monthlyIncome, setMonthlyIncome] = useState(3000);
  const [monthsUnemployed, setMonthsUnemployed] = useState(5);
  const [yearsRemaining, setYearsRemaining] = useState(10);
  const [partnerGrade, setPartnerGrade] = useState("E-5");

  const AVERAGE_PCS_MOVES_PER_YEAR = 0.6;
  const pcsMovesRemaining = yearsRemaining * AVERAGE_PCS_MOVES_PER_YEAR;
  const incomeLostPerPCS = monthlyIncome * monthsUnemployed;
  const totalLifetimeLoss = incomeLostPerPCS * pcsMovesRemaining;
  const isMyCAA = MYCAA_ELIGIBLE_GRADES.includes(partnerGrade);

  return (
    <div className="space-y-6">
      <Card className="border-border/50">
        <CardHeader className="pb-3">
          <h3 className="font-semibold flex items-center gap-2">
            <Briefcase className="w-4 h-4 text-primary" />
            Career Income Planner
          </h3>
          <p className="text-xs text-muted-foreground">Understand the financial impact of PCS moves on your career.</p>
        </CardHeader>
        <CardContent className="pt-0 space-y-5">
          <div className="space-y-2">
            <Label>Current or Most Recent Monthly Income</Label>
            <Input type="number" value={monthlyIncome} onChange={(e) => setMonthlyIncome(Number(e.target.value) || 0)} />
          </div>

          <div className="space-y-2">
            <Label>Average Months Unemployed After Each PCS: {monthsUnemployed}</Label>
            <Slider value={[monthsUnemployed]} onValueChange={([v]) => setMonthsUnemployed(v!)} min={0} max={18} step={1} />
          </div>

          <div className="space-y-2">
            <Label>Partner's Expected Years Remaining in Service: {yearsRemaining}</Label>
            <Slider value={[yearsRemaining]} onValueChange={([v]) => setYearsRemaining(v!)} min={1} max={20} step={1} />
          </div>

          <div className="space-y-2">
            <Label>Partner's Pay Grade</Label>
            <Select value={partnerGrade} onValueChange={setPartnerGrade}>
              <SelectTrigger><SelectValue /></SelectTrigger>
              <SelectContent>
                {["E-1","E-2","E-3","E-4","E-5","E-6","E-7","E-8","E-9","W-1","W-2","W-3","W-4","W-5","O-1","O-2","O-3","O-4","O-5","O-6","O-7","O-8","O-9","O-10"].map(g => (
                  <SelectItem key={g} value={g}>{g}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      <div className="grid sm:grid-cols-2 gap-4">
        <Card className="border-border/50">
          <CardContent className="p-5">
            <DollarSign className="w-8 h-8 text-red-500 mb-3" />
            <h4 className="font-semibold mb-1">Cost of Military Life on Your Career</h4>
            <p className="text-sm text-muted-foreground mb-3">
              Each PCS costs you approximately <span className="font-bold text-foreground">{formatCurrency(incomeLostPerPCS)}</span> in lost income
            </p>
            <p className="text-sm text-muted-foreground">
              Over ~{Math.round(pcsMovesRemaining)} remaining moves: <span className="font-bold text-foreground text-lg">{formatCurrency(totalLifetimeLoss)}</span> total
            </p>
          </CardContent>
        </Card>

        <Card className="border-green-500/30 bg-green-500/5">
          <CardContent className="p-5">
            <Briefcase className="w-8 h-8 text-green-500 mb-3" />
            <h4 className="font-semibold mb-1">If You Had a Portable Remote Career</h4>
            <p className="text-sm text-muted-foreground mb-3">
              You could keep your income through every PCS
            </p>
            <p className="text-sm text-muted-foreground">
              Potential lifetime difference: <span className="font-bold text-green-600 text-lg">{formatCurrency(totalLifetimeLoss)}</span>
            </p>
          </CardContent>
        </Card>
      </div>

      <Card className={isMyCAA ? "border-green-500/30 bg-green-500/5" : "border-border/50"}>
        <CardContent className="p-5">
          <GraduationCap className="w-8 h-8 mb-3 text-primary" />
          <h4 className="font-semibold mb-2">MyCAA Scholarship Check</h4>
          {isMyCAA ? (
            <>
              <div className="flex items-start gap-2 mb-3">
                <CheckCircle2 className="w-5 h-5 text-green-500 flex-shrink-0 mt-0.5" />
                <p className="text-sm">
                  You may qualify for MyCAA — up to $4,000 for education and certification.
                  MyCAA covers portable career certifications including IT, healthcare, business, and education.
                </p>
              </div>
              <div className="flex items-start gap-2 mb-4 p-3 bg-amber-500/10 border border-amber-500/20 rounded-lg">
                <AlertTriangle className="w-4 h-4 text-amber-500 flex-shrink-0 mt-0.5" />
                <p className="text-xs text-muted-foreground">
                  Eligibility also requires your partner to be on Title 10 active duty orders.
                  Guard and Reserve members on Title 32 orders typically do not qualify.
                  Verify at aiportal.acc.af.mil
                </p>
              </div>
              <a href="https://aiportal.acc.af.mil" target="_blank" rel="noopener noreferrer">
                <Button variant="outline" size="sm" className="gap-2">
                  Check MyCAA Eligibility <ExternalLink className="w-3 h-3" />
                </Button>
              </a>
            </>
          ) : (
            <>
              <p className="text-sm text-muted-foreground mb-4">
                Your partner's pay grade is above MyCAA income limits.
                You may still qualify for Tuition Assistance or GI Bill transfer.
              </p>
              <a href="https://www.military.com/education" target="_blank" rel="noopener noreferrer">
                <Button variant="outline" size="sm" className="gap-2">
                  Explore Education Benefits <ExternalLink className="w-3 h-3" />
                </Button>
              </a>
            </>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

function MsrraTaxReference() {
  const [homeRate, setHomeRate] = useState("");
  const [dutyRate, setDutyRate] = useState("");
  const [annualIncome, setAnnualIncome] = useState("");

  const homeRateNum = parseFloat(homeRate) || 0;
  const dutyRateNum = parseFloat(dutyRate) || 0;
  const incomeNum = parseFloat(annualIncome) || 0;
  const difference = incomeNum * Math.abs(homeRateNum - dutyRateNum) / 100;

  return (
    <div className="space-y-6">
      <Card className="border-border/50">
        <CardHeader className="pb-3">
          <h3 className="font-semibold flex items-center gap-2">
            <Scale className="w-4 h-4 text-primary" />
            Military Spouse Residency Relief Act (MSRRA)
          </h3>
          <p className="text-xs text-muted-foreground">Educational overview — consult a tax professional for your situation</p>
        </CardHeader>
        <CardContent className="pt-0 space-y-4">
          <div className="p-4 bg-muted/30 rounded-lg text-sm space-y-3">
            <p>
              MSRRA may allow you to maintain your home state tax domicile when living in another state due to your partner's military orders.
              This could affect your state income tax obligations.
            </p>
            <p className="font-medium">Key requirements (must meet ALL of these):</p>
            <ul className="space-y-1 ml-4 list-disc text-muted-foreground">
              <li>You are in the current state ONLY because of your partner's military orders</li>
              <li>You and your partner share the same legal domicile (home state)</li>
              <li>Your partner is an active duty service member</li>
            </ul>
            <p className="text-muted-foreground">
              MSRRA rules changed in 2023. Requirements and state interpretations vary.
            </p>
          </div>

          <div className="flex items-start gap-2 p-3 bg-amber-500/10 border border-amber-500/20 rounded-lg">
            <AlertTriangle className="w-4 h-4 text-amber-500 flex-shrink-0 mt-0.5" />
            <p className="text-xs text-muted-foreground">
              This is financial education, not tax advice. Getting this wrong can result in penalties.
              Always consult a tax professional familiar with military tax law before changing your state tax filing.
            </p>
          </div>
        </CardContent>
      </Card>

      <Card className="border-border/50">
        <CardHeader className="pb-3">
          <h3 className="font-semibold">Tax Comparison (Informational Only)</h3>
        </CardHeader>
        <CardContent className="pt-0 space-y-4">
          <div className="grid sm:grid-cols-3 gap-4">
            <div className="space-y-2">
              <Label>Home State Tax Rate (%)</Label>
              <Input type="number" placeholder="0" value={homeRate} onChange={(e) => setHomeRate(e.target.value)} step="0.1" />
            </div>
            <div className="space-y-2">
              <Label>Duty Station State Tax Rate (%)</Label>
              <Input type="number" placeholder="0" value={dutyRate} onChange={(e) => setDutyRate(e.target.value)} step="0.1" />
            </div>
            <div className="space-y-2">
              <Label>Annual Income ($)</Label>
              <Input type="number" placeholder="40000" value={annualIncome} onChange={(e) => setAnnualIncome(e.target.value)} />
            </div>
          </div>

          {incomeNum > 0 && (homeRateNum > 0 || dutyRateNum > 0) && (
            <Card className="border-primary/30 bg-primary/5">
              <CardContent className="p-4 text-center">
                <p className="text-sm text-muted-foreground mb-1">Potential Annual Tax Difference</p>
                <p className="text-2xl font-bold text-primary">{formatCurrency(difference)}</p>
                <p className="text-xs text-muted-foreground mt-2">
                  Consult a tax professional to determine if MSRRA applies to your situation.
                </p>
              </CardContent>
            </Card>
          )}

          <a href="https://www.militaryonesource.mil/financial-legal/tax-resource-center/" target="_blank" rel="noopener noreferrer">
            <Button variant="outline" className="w-full gap-2">
              Find a Military Tax Professional <ExternalLink className="w-3 h-3" />
            </Button>
          </a>
        </CardContent>
      </Card>
    </div>
  );
}

function ProfessionalLicenseTracker() {
  const [licenses, setLicenses] = useState<LicenseEntry[]>([]);
  const [nextId, setNextId] = useState(1);

  const addLicense = () => {
    setLicenses([...licenses, {
      id: nextId,
      type: "",
      issuingState: "",
      licenseNumber: "",
      expirationDate: "",
      dutyStationState: "",
    }]);
    setNextId(nextId + 1);
  };

  const updateLicense = (id: number, field: keyof LicenseEntry, value: string) => {
    setLicenses(licenses.map(l => l.id === id ? { ...l, [field]: value } : l));
  };

  const removeLicense = (id: number) => {
    setLicenses(licenses.filter(l => l.id !== id));
  };

  const getStatus = (expirationDate: string) => {
    if (!expirationDate) return null;
    const exp = new Date(expirationDate);
    const now = new Date();
    const daysUntil = Math.ceil((exp.getTime() - now.getTime()) / (24 * 60 * 60 * 1000));

    if (daysUntil < 0) return { label: "Expired", color: "text-red-500 bg-red-500/10", days: daysUntil };
    if (daysUntil < 90) return { label: "Expiring Soon", color: "text-amber-500 bg-amber-500/10", days: daysUntil };
    return { label: "Active", color: "text-green-500 bg-green-500/10", days: daysUntil };
  };

  return (
    <div className="space-y-6">
      <Card className="border-border/50">
        <CardHeader className="pb-3">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="font-semibold flex items-center gap-2">
                <FileText className="w-4 h-4 text-primary" />
                Professional License Tracker
              </h3>
              <p className="text-xs text-muted-foreground">Track your licenses and find reciprocity information.</p>
            </div>
            <Button onClick={addLicense} size="sm" variant="outline" className="gap-1">
              <Plus className="w-4 h-4" /> Add License
            </Button>
          </div>
        </CardHeader>
        <CardContent className="pt-0 space-y-4">
          {licenses.length === 0 && (
            <Empty>
              <EmptyHeader>
                <EmptyMedia variant="icon">
                  <FileText className="w-5 h-5" />
                </EmptyMedia>
                <EmptyTitle>No licenses tracked</EmptyTitle>
                <EmptyDescription>
                  Add your professional licenses to track expiration and find reciprocity info.
                </EmptyDescription>
              </EmptyHeader>
            </Empty>
          )}

          {licenses.map((license) => {
            const status = getStatus(license.expirationDate);
            return (
              <Card key={license.id} className="border-border/50">
                <CardContent className="p-4 space-y-3">
                  <div className="flex items-center justify-between">
                    {status && (
                      <span className={`text-xs font-medium px-2 py-1 rounded-full ${status.color}`}>
                        {status.label} {status.days > 0 ? `(${status.days} days)` : ""}
                      </span>
                    )}
                    <Button variant="ghost" size="sm" onClick={() => removeLicense(license.id)} aria-label="Remove license">
                      <Trash2 className="w-4 h-4 text-muted-foreground" />
                    </Button>
                  </div>

                  <div className="grid sm:grid-cols-2 gap-3">
                    <div className="space-y-1">
                      <Label className="text-xs">License Type</Label>
                      <Input placeholder="e.g. RN, CPA, Teaching" value={license.type} onChange={(e) => updateLicense(license.id, "type", e.target.value)} />
                    </div>
                    <div className="space-y-1">
                      <Label className="text-xs">License Number (optional)</Label>
                      <Input placeholder="For your reference" value={license.licenseNumber} onChange={(e) => updateLicense(license.id, "licenseNumber", e.target.value)} />
                    </div>
                    <div className="space-y-1">
                      <Label className="text-xs">Issuing State</Label>
                      <Select value={license.issuingState} onValueChange={(v) => updateLicense(license.id, "issuingState", v)}>
                        <SelectTrigger><SelectValue placeholder="Select" /></SelectTrigger>
                        <SelectContent>{US_STATES.map(s => <SelectItem key={s} value={s}>{s}</SelectItem>)}</SelectContent>
                      </Select>
                    </div>
                    <div className="space-y-1">
                      <Label className="text-xs">Expiration Date</Label>
                      <Input type="date" value={license.expirationDate} onChange={(e) => updateLicense(license.id, "expirationDate", e.target.value)} />
                    </div>
                    <div className="space-y-1">
                      <Label className="text-xs">Current Duty Station State</Label>
                      <Select value={license.dutyStationState} onValueChange={(v) => updateLicense(license.id, "dutyStationState", v)}>
                        <SelectTrigger><SelectValue placeholder="Select" /></SelectTrigger>
                        <SelectContent>{US_STATES.map(s => <SelectItem key={s} value={s}>{s}</SelectItem>)}</SelectContent>
                      </Select>
                    </div>
                  </div>

                  <div className="flex gap-2 pt-2">
                    <a href="https://www.militaryonesource.mil/work-and-education/spouse-education-career-opportunities/state-license-map/" target="_blank" rel="noopener noreferrer" className="flex-1">
                      <Button variant="outline" size="sm" className="w-full gap-2 text-xs">
                        Check Reciprocity <ExternalLink className="w-3 h-3" />
                      </Button>
                    </a>
                    <a href="https://www.servicememberscivilreliefact.com" target="_blank" rel="noopener noreferrer" className="flex-1">
                      <Button variant="outline" size="sm" className="w-full gap-2 text-xs">
                        SCRA Protections <ExternalLink className="w-3 h-3" />
                      </Button>
                    </a>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </CardContent>
      </Card>

      <Card className="border-border/50">
        <CardContent className="p-4">
          <div className="flex gap-3">
            <GraduationCap className="w-5 h-5 text-primary flex-shrink-0 mt-0.5" />
            <p className="text-xs text-muted-foreground">
              Under the NDAA 2023, states must issue professional licenses to military spouses within 30 days of application.
              You may also be eligible for up to $1,000 in reimbursement for relicensing costs.
              Contact your installation's Family Support Center for assistance.
            </p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
