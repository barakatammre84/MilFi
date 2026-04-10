import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { ArrowLeft, CheckCircle2, Phone } from "lucide-react";
import { Slide } from "./slide-wrapper";
import { ScraProgressBar } from "./progress-bar";
import { AnimatedCounter } from "./animated-counter";
import {
  type Loan,
  type SavingsResult,
  LOAN_TYPES,
  calcSavings,
} from "@/lib/scra-engine";

interface Screen3Props {
  loans: Loan[];
  soldierName: string;
  activationDate: string;
  onNext: () => void;
  onBack: () => void;
}

export function Screen3Results({ loans, soldierName, activationDate, onNext, onBack }: Screen3Props) {
  const eligibleLoans = loans.filter(l => calcSavings(l, activationDate)?.eligible === true);
  const results = eligibleLoans.map(l => ({
    loan: l,
    savings: calcSavings(l, activationDate) as SavingsResult,
  }));

  const totalMonthly = results.reduce((s, r) => s + r.savings.monthlySavings, 0);
  const totalAnnual = totalMonthly * 12;
  const totalRetro = results.reduce((s, r) => s + r.savings.retroactiveSavings, 0);
  const totalClaim = totalRetro + totalAnnual;

  return (
    <Slide dir="fwd">
      <ScraProgressBar step={3} />
      <div className="flex justify-between items-center mb-5">
        <Button variant="ghost" size="sm" onClick={onBack} className="gap-1 text-muted-foreground">
          <ArrowLeft className="w-4 h-4" />
          Back
        </Button>
        <span className="text-xs text-muted-foreground font-mono">STEP 3 OF 5</span>
      </div>

      <h2 className="text-2xl font-bold mb-5">Your Results</h2>

      {eligibleLoans.length === 0 ? (
        <Card className="border-border/50 mb-6">
          <CardContent className="p-7 text-center">
            <CheckCircle2 className="w-12 h-12 text-primary mx-auto mb-3" />
            <p className="text-muted-foreground">
              No loans exceed the 6% SCRA cap. Nothing to claim — but save this check for your records.
            </p>
          </CardContent>
        </Card>
      ) : (
        <>
          <Card className="border-primary/25 bg-gradient-to-br from-primary/10 to-primary/5 mb-3.5">
            <CardContent className="p-6 text-center">
              <p className="text-primary/80 text-[11px] tracking-[2px] font-bold mb-1.5">ANNUAL SAVINGS</p>
              <div className="text-5xl font-black text-primary leading-none">
                <AnimatedCounter value={totalAnnual} decimals={0} />
              </div>
              <p className="text-primary/70 text-sm mt-2">
                <AnimatedCounter value={totalMonthly} decimals={2} /> / month
              </p>
            </CardContent>
          </Card>

          {totalRetro > 0 && (
            <Card className="border-amber-500/25 bg-amber-500/5 mb-3.5">
              <CardContent className="p-4 flex justify-between items-center">
                <div>
                  <p className="text-amber-500 text-[11px] font-bold tracking-[1.5px] mb-1">BACK-INTEREST TO CLAIM</p>
                  <p className="text-muted-foreground text-xs">Overpaid since activation — you can demand a refund</p>
                </div>
                <div className="text-2xl font-black text-amber-500 text-right">
                  <AnimatedCounter value={totalRetro} decimals={0} />
                </div>
              </CardContent>
            </Card>
          )}

          <Card className="border-border/50 mb-5">
            <CardContent className="p-3.5 flex justify-between items-center">
              <span className="text-muted-foreground text-sm">Total financial impact (yr 1 + back interest)</span>
              <span className="text-foreground font-extrabold text-base">
                ${Math.round(totalClaim).toLocaleString()}
              </span>
            </CardContent>
          </Card>

          {results.map(({ loan, savings: s }) => {
            const contact = s.lenderContact;
            return (
              <Card key={loan.id} className="border-primary/20 bg-primary/5 mb-2.5">
                <CardContent className="p-4">
                  <div className="flex justify-between mb-2">
                    <span className="text-foreground font-bold">{loan.lender}</span>
                    <span className="text-sm font-bold">
                      <span className="text-destructive">{loan.rate}%</span>
                      {" → "}
                      <span className="text-primary">6.00%</span>
                    </span>
                  </div>
                  <div className="flex justify-between text-xs text-muted-foreground mb-2">
                    <span>{LOAN_TYPES.find(t => t.value === loan.type)?.label} · ${Number(loan.balance).toLocaleString()}</span>
                    <span className="text-primary">-{Math.round(s.excessRate * 10) / 10}% excess</span>
                  </div>
                  <div className="grid grid-cols-2 gap-2 mb-1">
                    <div className="bg-background/50 rounded-lg px-3 py-2">
                      <p className="text-[10px] text-muted-foreground mb-0.5">MONTHLY SAVINGS</p>
                      <p className="text-primary font-bold">${Math.round(s.monthlySavings).toLocaleString()}</p>
                    </div>
                    {s.retroMonths > 0 && (
                      <div className="bg-background/50 rounded-lg px-3 py-2">
                        <p className="text-[10px] text-muted-foreground mb-0.5">BACK INTEREST ({s.retroMonths}mo)</p>
                        <p className="text-amber-500 font-bold">${Math.round(s.retroactiveSavings).toLocaleString()}</p>
                      </div>
                    )}
                  </div>
                  {s.isEstimate && (
                    <p className="text-muted-foreground text-xs italic mt-1.5">~ {s.mathNote}</p>
                  )}
                  {contact && (
                    <div className="bg-primary/10 border border-primary/15 rounded-lg px-3 py-2 mt-2.5">
                      <p className="text-primary text-xs font-bold mb-0.5 flex items-center gap-1">
                        <Phone className="w-3 h-3" />
                        {contact.dept}
                      </p>
                      <p className="text-muted-foreground text-xs">{contact.phone}</p>
                      <p className="text-muted-foreground/70 text-[11px]">{contact.notes}</p>
                    </div>
                  )}
                </CardContent>
              </Card>
            );
          })}
        </>
      )}

      <Button onClick={onNext} className="w-full font-bold mt-4" size="lg">
        Generate Documents
      </Button>
    </Slide>
  );
}
