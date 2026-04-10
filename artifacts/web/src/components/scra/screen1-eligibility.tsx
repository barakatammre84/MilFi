import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Scale, ExternalLink } from "lucide-react";
import { Slide } from "./slide-wrapper";

interface SoldierInfo {
  soldierName: string;
  activationDate: string;
  branch: string;
}

interface Screen1Props {
  data: SoldierInfo;
  onChange: (field: string, value: string) => void;
  onNext: () => void;
}

const BRANCHES = [
  "Army",
  "Navy",
  "Marine Corps",
  "Air Force",
  "Space Force",
  "Coast Guard",
  "National Guard",
  "Reserves",
];

export function Screen1Eligibility({ data, onChange, onNext }: Screen1Props) {
  const valid = data.soldierName && data.activationDate;

  return (
    <Slide dir="fwd">
      <Badge variant="outline" className="mb-6 gap-1.5 border-primary/30 bg-primary/5">
        <Scale className="w-3 h-3" />
        <span className="text-[11px] font-bold tracking-widest">50 U.S.C. § 3937</span>
      </Badge>

      <h1 className="text-3xl md:text-4xl font-bold mb-2">
        SCRA Rate{" "}
        <span className="text-primary">Protection</span>
      </h1>
      <p className="text-muted-foreground text-base leading-relaxed mb-8">
        Active duty servicemembers are legally entitled to a{" "}
        <strong className="text-foreground">6% interest rate cap</strong> on pre-service debts.
        We'll calculate exactly what you're owed — including{" "}
        <strong className="text-amber-500">back interest</strong> since your activation date.
      </p>

      <div className="space-y-4 mb-6">
        <div>
          <Label className="text-xs font-bold tracking-wider text-muted-foreground uppercase mb-1.5 block">
            Your Full Name
          </Label>
          <Input
            placeholder="e.g. Sgt. James R. Carter"
            value={data.soldierName}
            onChange={e => onChange("soldierName", e.target.value)}
          />
        </div>

        <div>
          <Label className="text-xs font-bold tracking-wider text-muted-foreground uppercase mb-1.5 block">
            Active Duty Start Date
          </Label>
          <Input
            type="date"
            value={data.activationDate}
            onChange={e => onChange("activationDate", e.target.value)}
          />
          <p className="text-xs text-muted-foreground mt-1.5">
            This is the date on your activation orders. SCRA applies from this date forward.
          </p>
        </div>

        <div>
          <Label className="text-xs font-bold tracking-wider text-muted-foreground uppercase mb-1.5 block">
            Branch of Service
          </Label>
          <Select value={data.branch} onValueChange={v => onChange("branch", v)}>
            <SelectTrigger>
              <SelectValue placeholder="Select branch" />
            </SelectTrigger>
            <SelectContent>
              {BRANCHES.map(b => (
                <SelectItem key={b} value={b}>{b}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>

      <Card className="border-primary/20 bg-primary/5 mb-6">
        <CardContent className="p-4">
          <p className="text-primary text-sm font-bold mb-1.5">Get Your SCRA Certificate First</p>
          <p className="text-muted-foreground text-sm leading-relaxed mb-3">
            Lenders require official proof. Pull your certificate from the DoD database — it's free and instant.
          </p>
          <a
            href="https://scra.dmdc.osd.mil/scra/#/home"
            target="_blank"
            rel="noopener noreferrer"
          >
            <Button size="sm" className="gap-1.5">
              <ExternalLink className="w-3.5 h-3.5" />
              Open DMDC Portal
            </Button>
          </a>
        </CardContent>
      </Card>

      <Button onClick={onNext} disabled={!valid} className="w-full font-bold" size="lg">
        Continue to Loan Entry
      </Button>
    </Slide>
  );
}
