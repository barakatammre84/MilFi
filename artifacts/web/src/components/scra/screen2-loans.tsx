import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Plus, X, ArrowLeft } from "lucide-react";
import { Slide } from "./slide-wrapper";
import { ScraProgressBar } from "./progress-bar";
import {
  type Loan,
  LOAN_TYPES,
  calcSavings,
  createEmptyLoan,
} from "@/lib/scra-engine";

interface LoanCardProps {
  loan: Loan;
  index: number;
  onChange: (id: string, field: string, value: string) => void;
  onRemove: (id: string) => void;
  activationDate: string;
  canRemove: boolean;
}

function LoanCard({ loan, index, onChange, onRemove, activationDate, canRemove }: LoanCardProps) {
  const s = calcSavings(loan, activationDate);
  const eligible = s?.eligible === true;
  const ineligibleReason = s?.eligible === false ? s.reason : null;

  return (
    <Card className={`mb-3.5 transition-all duration-300 ${
      eligible
        ? "border-primary/30 bg-primary/5"
        : ineligibleReason
          ? "border-destructive/25 bg-destructive/5"
          : "border-border/50"
    }`}>
      <CardContent className="p-4">
        <div className="flex justify-between items-center mb-3.5">
          <span className="text-xs text-muted-foreground font-mono tracking-wider">
            LOAN {String(index + 1).padStart(2, "0")}
          </span>
          <div className="flex gap-2 items-center">
            {eligible && (
              <Badge className="text-[10px] tracking-wider">ELIGIBLE</Badge>
            )}
            {ineligibleReason && (
              <Badge variant="destructive" className="text-[10px]">NOT ELIGIBLE</Badge>
            )}
            {canRemove && (
              <Button variant="ghost" size="icon" className="h-6 w-6" onClick={() => onRemove(loan.id)} aria-label="Remove loan">
                <X className="w-3.5 h-3.5" />
              </Button>
            )}
          </div>
        </div>

        {ineligibleReason && (
          <div className="bg-destructive/10 rounded-lg px-3 py-2 mb-3">
            <p className="text-destructive text-xs font-medium">{ineligibleReason}</p>
          </div>
        )}

        <div className="grid grid-cols-2 gap-3 mb-3">
          <div>
            <Label className="text-[10px] font-bold tracking-wider text-muted-foreground uppercase mb-1 block">
              Loan Type
            </Label>
            <Select value={loan.type} onValueChange={v => onChange(loan.id, "type", v)}>
              <SelectTrigger className="h-9">
                <SelectValue placeholder="Select type" />
              </SelectTrigger>
              <SelectContent>
                {LOAN_TYPES.map(t => (
                  <SelectItem key={t.value} value={t.value}>{t.label}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div>
            <Label className="text-[10px] font-bold tracking-wider text-muted-foreground uppercase mb-1 block">
              Lender Name
            </Label>
            <Input
              placeholder="e.g. Chase, Navient"
              value={loan.lender}
              onChange={e => onChange(loan.id, "lender", e.target.value)}
            />
          </div>
        </div>

        <div className="mb-3">
          <Label className="text-[10px] font-bold tracking-wider text-muted-foreground uppercase mb-1 block">
            Lender Address (for claim letter)
          </Label>
          <Input
            placeholder="123 Main St, City, State ZIP"
            value={loan.lenderAddress}
            onChange={e => onChange(loan.id, "lenderAddress", e.target.value)}
          />
        </div>

        <div className="grid grid-cols-2 gap-3 mb-3">
          <div>
            <Label className="text-[10px] font-bold tracking-wider text-muted-foreground uppercase mb-1 block">
              Account Number
            </Label>
            <Input
              placeholder="Last 4 digits OK"
              value={loan.accountNumber}
              onChange={e => onChange(loan.id, "accountNumber", e.target.value)}
            />
          </div>
          <div>
            <Label className="text-[10px] font-bold tracking-wider text-muted-foreground uppercase mb-1 block">
              Origination Date
            </Label>
            <Input
              type="date"
              value={loan.originDate}
              onChange={e => onChange(loan.id, "originDate", e.target.value)}
            />
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3 mb-3">
          <div>
            <Label className="text-[10px] font-bold tracking-wider text-muted-foreground uppercase mb-1 block">
              Current Balance
            </Label>
            <Input
              placeholder="e.g. 24,500"
              value={loan.balanceRaw}
              inputMode="decimal"
              className={eligible ? "border-primary/40" : ""}
              onChange={e => {
                const raw = e.target.value.replace(/[^0-9.]/g, "");
                const display = raw ? Number(raw).toLocaleString() : "";
                onChange(loan.id, "balance", raw);
                onChange(loan.id, "balanceRaw", display);
              }}
            />
          </div>
          <div>
            <Label className="text-[10px] font-bold tracking-wider text-muted-foreground uppercase mb-1 block">
              Current Rate (%)
            </Label>
            <Input
              placeholder="e.g. 9.5"
              value={loan.rate}
              inputMode="decimal"
              className={eligible ? "border-primary/40 text-primary" : ""}
              onChange={e => onChange(loan.id, "rate", e.target.value.replace(/[^0-9.]/g, ""))}
            />
          </div>
        </div>

        {["mortgage", "auto", "student_fed", "student_priv", "personal"].includes(loan.type) && (
          <div className="mb-3">
            <Label className="text-[10px] font-bold tracking-wider text-muted-foreground uppercase mb-1 block">
              Months Remaining on Loan{" "}
              <span className="text-muted-foreground/60">(for accurate math)</span>
            </Label>
            <Input
              placeholder="e.g. 48 (leave blank to use 60-month estimate)"
              value={loan.remainingMonths}
              inputMode="numeric"
              onChange={e => onChange(loan.id, "remainingMonths", e.target.value.replace(/[^0-9]/g, ""))}
            />
          </div>
        )}

        {eligible && s && s.eligible && (
          <div className="bg-primary/10 rounded-lg p-3 mt-1">
            <div className="grid grid-cols-2 gap-2">
              <div>
                <p className="text-[10px] text-muted-foreground tracking-wider font-bold mb-0.5">MONTHLY SAVINGS</p>
                <p className="text-primary font-extrabold text-lg">
                  ${Math.round(s.monthlySavings).toLocaleString()}
                </p>
              </div>
              <div>
                <p className="text-[10px] text-muted-foreground tracking-wider font-bold mb-0.5">BACK-INTEREST OWED</p>
                <p className="text-amber-500 font-extrabold text-lg">
                  ${Math.round(s.retroactiveSavings).toLocaleString()}
                  {s.retroMonths > 0 && (
                    <span className="text-muted-foreground text-xs font-normal ml-1">({s.retroMonths}mo)</span>
                  )}
                </p>
              </div>
            </div>
            <p className={`text-muted-foreground text-xs mt-1 ${s.isEstimate ? "italic" : ""}`}>
              {s.isEstimate ? "~ Estimate — " : ""}{s.mathNote}
            </p>
          </div>
        )}
      </CardContent>
    </Card>
  );
}

interface Screen2Props {
  loans: Loan[];
  onLoansChange: (loans: Loan[]) => void;
  activationDate: string;
  onNext: () => void;
  onBack: () => void;
}

export function Screen2Loans({ loans, onLoansChange, activationDate, onNext, onBack }: Screen2Props) {
  const update = (id: string, field: string, val: string) =>
    onLoansChange(loans.map(l => l.id === id ? { ...l, [field]: val } : l));
  const add = () => onLoansChange([...loans, createEmptyLoan()]);
  const remove = (id: string) => onLoansChange(loans.filter(l => l.id !== id));
  const hasValid = loans.some(l => l.type && l.lender && l.balance && l.rate);

  return (
    <Slide dir="fwd">
      <ScraProgressBar step={2} />
      <div className="flex justify-between items-center mb-5">
        <Button variant="ghost" size="sm" onClick={onBack} className="gap-1 text-muted-foreground">
          <ArrowLeft className="w-4 h-4" />
          Back
        </Button>
        <span className="text-xs text-muted-foreground font-mono">STEP 2 OF 5</span>
      </div>

      <h2 className="text-2xl font-bold mb-1.5">Add Your Loans</h2>
      <p className="text-muted-foreground text-sm leading-relaxed mb-6">
        Only include debts you had <strong className="text-foreground">before</strong> your activation date.
        Add lender address and account number for ready-to-send letters.
      </p>

      {loans.map((loan, i) => (
        <LoanCard
          key={loan.id}
          loan={loan}
          index={i}
          onChange={update}
          onRemove={remove}
          activationDate={activationDate}
          canRemove={loans.length > 1}
        />
      ))}

      <Button variant="outline" onClick={add} className="w-full mb-3 gap-1.5">
        <Plus className="w-4 h-4" />
        Add Another Loan
      </Button>
      <Button onClick={onNext} disabled={!hasValid} className="w-full font-bold" size="lg">
        Calculate Results
      </Button>
    </Slide>
  );
}
