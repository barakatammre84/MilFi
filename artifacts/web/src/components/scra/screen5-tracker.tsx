import { useState, useMemo } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { ArrowLeft, ExternalLink, CheckCircle2, Circle, Trophy } from "lucide-react";
import { Slide } from "./slide-wrapper";
import { ScraProgressBar } from "./progress-bar";
import { type Loan, calcSavings } from "@/lib/scra-engine";

interface ChecklistStep {
  id: string;
  label: string;
  link?: string;
  linkLabel?: string;
}

interface Screen5Props {
  loans: Loan[];
  activationDate: string;
  onBack: () => void;
}

export function Screen5Tracker({ loans, activationDate, onBack }: Screen5Props) {
  const [checked, setChecked] = useState<Record<string, boolean>>({});
  const eligible = loans.filter(l => calcSavings(l, activationDate)?.eligible === true);

  const steps: ChecklistStep[] = useMemo(() => [
    { id: "dmdc", label: "Pull your SCRA certificate from DMDC", link: "https://scra.dmdc.osd.mil/scra/#/home", linkLabel: "Open DMDC Portal" },
    { id: "orders", label: "Prepare a PDF copy of your activation orders" },
    ...eligible.map(l => ({ id: `letter_${l.id}`, label: `Send certified letter to ${l.lender || "lender"}` })),
    ...eligible.map(l => ({ id: `call_${l.id}`, label: `Follow up by phone with ${l.lender || "lender"} (use call script)` })),
    { id: "followup", label: "Calendar a 30-day follow-up to confirm all rate changes applied" },
    { id: "retro", label: "Confirm back-interest refund/credit with each lender" },
    { id: "nco", label: "Share NCO report with your Finance NCO" },
    { id: "cfpb", label: "If any lender refuses — file CFPB complaint", link: "https://www.consumerfinance.gov/complaint/", linkLabel: "File Complaint" },
  ], [eligible]);

  const toggle = (k: string) => setChecked(p => ({ ...p, [k]: !p[k] }));
  const done = steps.filter(s => checked[s.id]).length;
  const pct = steps.length > 0 ? Math.round((done / steps.length) * 100) : 0;

  return (
    <Slide dir="fwd">
      <ScraProgressBar step={5} />
      <div className="flex justify-between items-center mb-5">
        <Button variant="ghost" size="sm" onClick={onBack} className="gap-1 text-muted-foreground">
          <ArrowLeft className="w-4 h-4" />
          Back
        </Button>
        <span className="text-xs text-primary font-mono font-bold">{done}/{steps.length} COMPLETE</span>
      </div>

      <h2 className="text-2xl font-bold mb-1.5">Action Checklist</h2>
      <p className="text-muted-foreground text-sm mb-6">Complete every step to protect your full SCRA entitlement.</p>

      <Card className="border-border/50 mb-6">
        <CardContent className="p-4">
          <div className="flex justify-between mb-2">
            <span className="text-muted-foreground text-sm">Progress</span>
            <span className="text-primary font-bold text-sm">{pct}%</span>
          </div>
          <Progress value={pct} />
        </CardContent>
      </Card>

      <div className="space-y-2.5">
        {steps.map(step => (
          <Card
            key={step.id}
            className={`cursor-pointer transition-all duration-200 ${
              checked[step.id]
                ? "border-primary/25 bg-primary/5"
                : "border-border/50 hover:border-border"
            }`}
            onClick={() => toggle(step.id)}
          >
            <CardContent className="p-3.5 flex gap-3.5 items-start">
              <div className="mt-0.5 shrink-0">
                {checked[step.id] ? (
                  <CheckCircle2 className="w-5 h-5 text-primary" />
                ) : (
                  <Circle className="w-5 h-5 text-muted-foreground" />
                )}
              </div>
              <div className="flex-1 min-w-0">
                <p className={`text-sm ${checked[step.id] ? "line-through text-muted-foreground" : "text-foreground"}`}>
                  {step.label}
                </p>
                {step.link && (
                  <a
                    href={step.link}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={e => e.stopPropagation()}
                    className="text-primary text-xs font-semibold hover:underline inline-flex items-center gap-1 mt-1"
                  >
                    <ExternalLink className="w-3 h-3" />
                    {step.linkLabel}
                  </a>
                )}
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {done === steps.length && steps.length > 0 && (
        <Card className="border-primary/30 bg-primary/10 mt-4">
          <CardContent className="p-5 text-center">
            <Trophy className="w-8 h-8 text-primary mx-auto mb-2" />
            <p className="text-primary font-bold text-base mb-1">All steps complete</p>
            <p className="text-muted-foreground text-sm">Your SCRA claim is submitted. Keep all confirmation letters in your financial records.</p>
          </CardContent>
        </Card>
      )}
    </Slide>
  );
}
