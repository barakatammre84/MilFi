import { useState, useEffect } from "react";
import { Link } from "wouter";
import { useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import {
  useListAllotments,
  useSaveAllotments,
  getListAllotmentsQueryKey,
} from "@workspace/api-client-react";
import { Skeleton } from "@/components/ui/skeleton";
import { Empty, EmptyHeader, EmptyMedia, EmptyTitle, EmptyDescription, EmptyContent } from "@/components/ui/empty";
import {
  AlertTriangle,
  ArrowLeft,
  Plus,
  Trash2,
  Save,
  ExternalLink,
  ShieldAlert,
  Clock,
  Info,
  CreditCard,
  DollarSign,
  CheckCircle,
} from "lucide-react";

const ALLOTMENT_TYPES = [
  "Savings",
  "Insurance",
  "Loan Repayment",
  "Family Support",
  "Charity",
  "Other",
] as const;

const PREDATORY_KEYWORDS = [
  "omni financial",
  "omni military",
  "pioneer services",
  "pioneer military",
  "armed forces loans",
  "military-loans",
  "militaryloans",
  "usadiscountauto",
  "usa discount auto",
  "freedom allotment",
  "star card",
  "aafes",
  "first command",
];

interface AllotmentRow {
  id?: number;
  label: string;
  amount: string;
  recipient: string;
  type: string;
  dateStarted: string;
  isActive: boolean;
}

function emptyRow(): AllotmentRow {
  return {
    label: "",
    amount: "",
    recipient: "",
    type: "Savings",
    dateStarted: "",
    isActive: true,
  };
}

function isPredatoryRecipient(recipient: string): boolean {
  const lower = recipient.toLowerCase();
  return PREDATORY_KEYWORDS.some((kw) => lower.includes(kw));
}

function isOrphanedAllotment(row: AllotmentRow): boolean {
  if (!row.isActive) return true;
  const labelLower = row.label.toLowerCase();
  if (["old", "prev", "former"].some((kw) => labelLower.includes(kw))) return true;
  if (row.type === "Loan Repayment" && row.dateStarted) {
    const started = new Date(row.dateStarted);
    const fiveYearsAgo = new Date();
    fiveYearsAgo.setFullYear(fiveYearsAgo.getFullYear() - 5);
    if (started < fiveYearsAgo) return true;
  }
  return false;
}

function formatCurrency(amount: number): string {
  return new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(amount);
}

export function AllotmentAuditorPage() {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const { data: savedAllotments, isLoading } = useListAllotments();
  const saveAllotments = useSaveAllotments();
  const [rows, setRows] = useState<AllotmentRow[]>([emptyRow()]);
  const [hasLoaded, setHasLoaded] = useState(false);

  useEffect(() => {
    if (savedAllotments && !hasLoaded) {
      if (savedAllotments.length > 0) {
        setRows(
          savedAllotments.map((a) => ({
            id: a.id,
            label: a.label,
            amount: a.amount,
            recipient: a.recipient,
            type: a.type,
            dateStarted: a.dateStarted ?? "",
            isActive: a.isActive,
          }))
        );
      }
      setHasLoaded(true);
    }
  }, [savedAllotments, hasLoaded]);

  const addRow = () => {
    if (rows.length >= 6) {
      toast({ title: "Limit reached", description: "DFAS allows a maximum of 6 discretionary allotments.", variant: "destructive" });
      return;
    }
    setRows([...rows, emptyRow()]);
  };

  const removeRow = (index: number) => {
    setRows(rows.filter((_, i) => i !== index));
  };

  const updateRow = (index: number, field: keyof AllotmentRow, value: string | boolean) => {
    setRows(rows.map((r, i) => (i === index ? { ...r, [field]: value } : r)));
  };

  const handleSave = () => {
    const validRows = rows.filter((r) => r.label.trim() && r.amount.trim() && r.recipient.trim());
    if (validRows.length === 0) {
      toast({ title: "No data", description: "Please fill in at least one allotment row.", variant: "destructive" });
      return;
    }

    saveAllotments.mutate(
      {
        data: {
          allotments: validRows.map((r) => ({
            label: r.label,
            amount: r.amount,
            recipient: r.recipient,
            type: r.type as (typeof ALLOTMENT_TYPES)[number],
            dateStarted: r.dateStarted || undefined,
            isActive: r.isActive,
          })),
        },
      },
      {
        onSuccess: (data) => {
          queryClient.invalidateQueries({ queryKey: getListAllotmentsQueryKey() });
          setRows(
            data.map((a) => ({
              id: a.id,
              label: a.label,
              amount: a.amount,
              recipient: a.recipient,
              type: a.type,
              dateStarted: a.dateStarted ?? "",
              isActive: a.isActive,
            }))
          );
          toast({ title: "Saved", description: "Your allotments have been saved and audited." });
        },
        onError: (error: unknown) => {
          const message = error instanceof Error ? error.message : "Could not save allotments. Please check your connection and try again.";
          toast({ title: "Save Failed", description: message, variant: "destructive" });
        },
      }
    );
  };

  const hasPredatory = rows.some((r) => r.recipient && isPredatoryRecipient(r.recipient));
  const hasOrphaned = rows.some((r) => r.label && isOrphanedAllotment(r));
  const totalMonthly = rows.reduce((sum, r) => sum + (parseFloat(r.amount) || 0), 0);

  if (isLoading) {
    return (
      <div className="container mx-auto px-4 py-10 md:py-16 max-w-4xl">
        <div className="mb-8">
          <Skeleton className="h-9 w-40 mb-4" />
          <Skeleton className="h-10 w-64 mb-2" />
          <Skeleton className="h-5 w-96" />
        </div>
        <Card className="border-border/50">
          <CardContent className="p-6 space-y-4">
            {[1, 2].map((i) => (
              <div key={i} className="p-4 rounded-lg border border-border/50">
                <Skeleton className="h-4 w-32 mb-3" />
                <div className="grid sm:grid-cols-2 gap-4">
                  {[1, 2, 3, 4].map((j) => (
                    <Skeleton key={j} className="h-9 w-full" />
                  ))}
                </div>
              </div>
            ))}
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-10 md:py-16 max-w-4xl">
      <div className="mb-8">
        <Link href="/dashboard">
          <Button variant="ghost" size="sm" className="mb-4 gap-2">
            <ArrowLeft className="w-4 h-4" />
            Back to Dashboard
          </Button>
        </Link>
        <h1 className="text-3xl md:text-4xl font-bold">Allotment Auditor</h1>
        <p className="mt-2 text-muted-foreground text-lg">
          Enter your LES allotments to detect orphaned payments, predatory lenders, and optimization opportunities.
        </p>
      </div>

      <div className="space-y-6">
        <Card className="border-border/50">
          <CardHeader className="pb-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <DollarSign className="w-5 h-5 text-primary" />
                <h2 className="text-xl font-bold">Your Allotments</h2>
              </div>
              <div className="text-right">
                <p className="text-xs text-muted-foreground">Total Monthly</p>
                <p className="text-lg font-bold text-primary">{formatCurrency(totalMonthly)}</p>
              </div>
            </div>
            <p className="text-sm text-muted-foreground">
              DFAS allows up to 6 discretionary allotments. Enter each one from your LES.
            </p>
          </CardHeader>
          <CardContent className="space-y-6">
            {rows.map((row, idx) => (
              <AllotmentRowForm
                key={idx}
                row={row}
                index={idx}
                onUpdate={updateRow}
                onRemove={removeRow}
                canRemove={rows.length > 1}
              />
            ))}

            <div className="flex gap-3">
              <Button variant="outline" onClick={addRow} disabled={rows.length >= 6} className="gap-2">
                <Plus className="w-4 h-4" />
                Add Allotment ({rows.length}/6)
              </Button>
              <Button onClick={handleSave} disabled={saveAllotments.isPending} className="gap-2">
                <Save className="w-4 h-4" />
                {saveAllotments.isPending ? "Saving..." : "Save & Audit"}
              </Button>
            </div>
          </CardContent>
        </Card>

        {hasPredatory && <PredatoryLenderAlert rows={rows} />}
        {hasOrphaned && <OrphanedAllotmentAlert rows={rows} />}

        <MyPayInstructionsCard />

        <BankDebtPaymentsSection />
      </div>
    </div>
  );
}

function AllotmentRowForm({
  row,
  index,
  onUpdate,
  onRemove,
  canRemove,
}: {
  row: AllotmentRow;
  index: number;
  onUpdate: (index: number, field: keyof AllotmentRow, value: string | boolean) => void;
  onRemove: (index: number) => void;
  canRemove: boolean;
}) {
  const predatory = row.recipient ? isPredatoryRecipient(row.recipient) : false;
  const orphaned = row.label ? isOrphanedAllotment(row) : false;

  return (
    <div className={`p-4 rounded-lg border ${predatory ? "border-red-500/50 bg-red-50/50 dark:bg-red-950/20" : orphaned ? "border-yellow-500/50 bg-yellow-50/50 dark:bg-yellow-950/20" : "border-border/50"}`}>
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2">
          <span className="text-sm font-semibold text-muted-foreground">Allotment #{index + 1}</span>
          {predatory && (
            <Badge variant="destructive" className="gap-1">
              <ShieldAlert className="w-3 h-3" />
              Predatory Lender
            </Badge>
          )}
          {orphaned && !predatory && (
            <Badge variant="secondary" className="gap-1 bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200">
              <Clock className="w-3 h-3" />
              Possibly Orphaned
            </Badge>
          )}
        </div>
        {canRemove && (
          <Button variant="ghost" size="sm" onClick={() => onRemove(index)} aria-label="Remove allotment row">
            <Trash2 className="w-4 h-4 text-muted-foreground hover:text-destructive" />
          </Button>
        )}
      </div>

      <div className="grid sm:grid-cols-2 gap-4">
        <div className="space-y-1.5">
          <Label className="text-xs">Label</Label>
          <Input
            placeholder="e.g., USAA Savings"
            value={row.label}
            onChange={(e) => onUpdate(index, "label", e.target.value)}
          />
        </div>

        <div className="space-y-1.5">
          <Label className="text-xs">Monthly Amount ($)</Label>
          <Input
            type="number"
            step="0.01"
            min="0"
            placeholder="0.00"
            value={row.amount}
            onChange={(e) => onUpdate(index, "amount", e.target.value)}
          />
        </div>

        <div className="space-y-1.5">
          <Label className="text-xs">Recipient / Payee</Label>
          <Input
            placeholder="e.g., USAA, Navy Federal"
            value={row.recipient}
            onChange={(e) => onUpdate(index, "recipient", e.target.value)}
            className={predatory ? "border-red-500" : ""}
          />
        </div>

        <div className="space-y-1.5">
          <Label className="text-xs">Type</Label>
          <Select value={row.type} onValueChange={(v) => onUpdate(index, "type", v)}>
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {ALLOTMENT_TYPES.map((t) => (
                <SelectItem key={t} value={t}>{t}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div className="space-y-1.5">
          <Label className="text-xs">Date Started</Label>
          <Input
            type="date"
            value={row.dateStarted}
            onChange={(e) => onUpdate(index, "dateStarted", e.target.value)}
          />
        </div>

        <div className="flex items-center gap-3 pt-5">
          <Switch
            checked={row.isActive}
            onCheckedChange={(v) => onUpdate(index, "isActive", v)}
          />
          <Label className="text-xs">{row.isActive ? "Active" : "Inactive"}</Label>
        </div>
      </div>
    </div>
  );
}

function PredatoryLenderAlert({ rows }: { rows: AllotmentRow[] }) {
  const predatoryRows = rows.filter((r) => r.recipient && isPredatoryRecipient(r.recipient));

  return (
    <Card className="border-red-500/50 bg-red-50/50 dark:bg-red-950/20">
      <CardContent className="p-6">
        <div className="flex items-start gap-3">
          <div className="w-10 h-10 rounded-lg bg-red-100 dark:bg-red-900/50 flex items-center justify-center flex-shrink-0">
            <ShieldAlert className="w-5 h-5 text-red-600 dark:text-red-400" />
          </div>
          <div className="space-y-3">
            <div>
              <h3 className="font-bold text-red-700 dark:text-red-400">Predatory Lender Detected</h3>
              <p className="text-sm text-red-600/80 dark:text-red-400/80 mt-1">
                The following recipients are associated with known predatory lending practices targeting military service members:
              </p>
            </div>
            <ul className="text-sm space-y-1">
              {predatoryRows.map((r, i) => (
                <li key={i} className="font-medium text-red-700 dark:text-red-400">
                  &bull; {r.recipient} ({formatCurrency(parseFloat(r.amount) || 0)}/mo)
                </li>
              ))}
            </ul>
            <div className="bg-white/60 dark:bg-black/20 rounded-lg p-4 space-y-2">
              <h4 className="font-semibold text-sm">Your Rights Under the Military Lending Act (MLA)</h4>
              <ul className="text-xs text-muted-foreground space-y-1">
                <li>&bull; Interest rates on consumer loans are capped at 36% MAPR for active-duty service members.</li>
                <li>&bull; Creditors cannot require allotments as a condition of credit.</li>
                <li>&bull; You have the right to rescind the loan without penalty.</li>
                <li>&bull; Mandatory arbitration clauses are void under the MLA.</li>
              </ul>
            </div>
            <div className="flex flex-wrap gap-2">
              <a
                href="https://www.consumerfinance.gov/complaint/"
                target="_blank"
                rel="noopener noreferrer"
              >
                <Button variant="outline" size="sm" className="gap-2 border-red-300 text-red-700 hover:bg-red-100 dark:border-red-800 dark:text-red-400 dark:hover:bg-red-900/50">
                  <ExternalLink className="w-3 h-3" />
                  File CFPB Complaint
                </Button>
              </a>
              <a
                href="https://legalassistance.law.af.mil/"
                target="_blank"
                rel="noopener noreferrer"
              >
                <Button variant="outline" size="sm" className="gap-2 border-red-300 text-red-700 hover:bg-red-100 dark:border-red-800 dark:text-red-400 dark:hover:bg-red-900/50">
                  <ExternalLink className="w-3 h-3" />
                  Military Legal Assistance
                </Button>
              </a>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

function OrphanedAllotmentAlert({ rows }: { rows: AllotmentRow[] }) {
  const orphanedRows = rows.filter((r) => r.label && isOrphanedAllotment(r) && !isPredatoryRecipient(r.recipient));

  if (orphanedRows.length === 0) return null;

  return (
    <Card className="border-yellow-500/50 bg-yellow-50/50 dark:bg-yellow-950/20">
      <CardContent className="p-6">
        <div className="flex items-start gap-3">
          <div className="w-10 h-10 rounded-lg bg-yellow-100 dark:bg-yellow-900/50 flex items-center justify-center flex-shrink-0">
            <AlertTriangle className="w-5 h-5 text-yellow-600 dark:text-yellow-400" />
          </div>
          <div className="space-y-3">
            <div>
              <h3 className="font-bold text-yellow-700 dark:text-yellow-400">Possibly Orphaned Allotments</h3>
              <p className="text-sm text-yellow-600/80 dark:text-yellow-400/80 mt-1">
                These allotments may no longer be needed. Review and consider redirecting the funds.
              </p>
            </div>
            <ul className="text-sm space-y-1">
              {orphanedRows.map((r, i) => {
                let reason = "";
                if (!r.isActive) reason = "Marked inactive";
                else if (["old", "prev", "former"].some((kw) => r.label.toLowerCase().includes(kw))) reason = "Label suggests former obligation";
                else if (r.type === "Loan Repayment") reason = "Loan repayment > 5 years old";
                return (
                  <li key={i} className="text-yellow-700 dark:text-yellow-400">
                    &bull; <span className="font-medium">{r.label}</span> ({formatCurrency(parseFloat(r.amount) || 0)}/mo) — {reason}
                  </li>
                );
              })}
            </ul>
            <div className="bg-white/60 dark:bg-black/20 rounded-lg p-4 space-y-2">
              <h4 className="font-semibold text-sm flex items-center gap-2">
                <CheckCircle className="w-4 h-4 text-green-600" />
                Redirect Savings Suggestions
              </h4>
              <ul className="text-xs text-muted-foreground space-y-2">
                <li>
                  <span className="font-semibold">TSP (Thrift Savings Plan)</span> — Tax-advantaged retirement savings with matching contributions. Increase your TSP contribution instead.
                </li>
                <li>
                  <span className="font-semibold">SDP (Savings Deposit Program)</span> — Earn 10% guaranteed annual return on up to $10,000 while deployed to a combat zone.
                </li>
                <li>
                  <span className="font-semibold">PenFed Credit Union</span> — Military-friendly credit union offering high-yield savings accounts and competitive loan rates.
                </li>
              </ul>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

function MyPayInstructionsCard() {
  return (
    <Card className="border-border/50">
      <CardContent className="p-6">
        <div className="flex items-start gap-3">
          <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center flex-shrink-0">
            <Info className="w-5 h-5 text-primary" />
          </div>
          <div className="space-y-3">
            <div>
              <h3 className="font-bold">How to Stop or Redirect Allotments via MyPay</h3>
              <p className="text-sm text-muted-foreground mt-1">
                Follow these steps in your MyPay account to modify your allotments:
              </p>
            </div>
            <ol className="text-sm space-y-2 list-decimal list-inside text-muted-foreground">
              <li>Log in to <a href="https://mypay.dfas.mil" target="_blank" rel="noopener noreferrer" className="text-primary underline">mypay.dfas.mil</a> with your CAC or DS Logon.</li>
              <li>Navigate to <strong>Pay Changes</strong> &rarr; <strong>Allotments</strong>.</li>
              <li>Select the allotment you want to stop or modify.</li>
              <li>Choose <strong>&quot;Stop&quot;</strong> to cancel or update the amount/routing.</li>
              <li>Confirm changes — they typically take effect on the next pay cycle (1st or 15th).</li>
            </ol>
            <a
              href="https://mypay.dfas.mil"
              target="_blank"
              rel="noopener noreferrer"
            >
              <Button variant="outline" size="sm" className="gap-2 mt-2">
                <ExternalLink className="w-3 h-3" />
                Go to MyPay (mypay.dfas.mil)
              </Button>
            </a>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

function BankDebtPaymentsSection() {
  return (
    <Card className="border-border/50">
      <CardContent className="p-6">
        <div className="flex items-start gap-3">
          <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center flex-shrink-0">
            <CreditCard className="w-5 h-5 text-primary" />
          </div>
          <div className="space-y-3">
            <div>
              <h3 className="font-bold">Debt Payments from Your Bank</h3>
              <p className="text-sm text-muted-foreground mt-1">
                These are loan payments detected from your linked bank transactions via Plaid.
                They are <strong>different from allotments</strong> — allotments are deducted by DFAS before your pay reaches the bank.
              </p>
            </div>
            <Empty className="border border-border/50 rounded-lg">
              <EmptyHeader>
                <EmptyMedia variant="icon">
                  <CreditCard className="w-5 h-5" />
                </EmptyMedia>
                <EmptyTitle>No bank account linked</EmptyTitle>
                <EmptyDescription>
                  Connect your bank via Plaid to see loan payments detected from your transactions.
                </EmptyDescription>
              </EmptyHeader>
              <EmptyContent>
                <Button variant="outline" size="sm" className="gap-2" disabled>
                  <ExternalLink className="w-3 h-3" />
                  Connect Bank (Coming Soon)
                </Button>
              </EmptyContent>
            </Empty>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
