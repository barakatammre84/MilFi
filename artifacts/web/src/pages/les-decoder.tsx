import { useCallback, useMemo, useRef, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Textarea } from "@/components/ui/textarea";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { ProSubnav } from "@/components/pro-subnav";
import { useGetUserProfile } from "@workspace/api-client-react";
import { Show } from "@clerk/react";
import { Link } from "wouter";
import {
  AlertTriangle,
  ArrowRightLeft,
  CheckCircle2,
  ClipboardPaste,
  DollarSign,
  FileText,
  Info,
  Loader2,
  MinusCircle,
  Save,
  Share2,
  Sparkles,
  Star,
  Upload,
} from "lucide-react";
import {
  buildShareSummary,
  formatCurrency,
  type AnnotatedLesResult,
  type AnnotatedLineItem,
  type DetectedAnomaly,
} from "@workspace/les-parser";

const basePath = import.meta.env.BASE_URL.replace(/\/$/, "");

async function trackEvent(eventType: string, eventData?: Record<string, unknown>) {
  try {
    await fetch(`${basePath}/api/les/event`, {
      method: "POST",
      credentials: "include",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ eventType, eventData }),
    });
  } catch {
    // Telemetry is best-effort
  }
}

export function LesDecoderPage() {
  const { data: profile } = useGetUserProfile();
  const [text, setText] = useState("");
  const profileDeps = !!profile?.dependencyStatus && profile.dependencyStatus !== "single";
  const [hasDependents, setHasDependents] = useState<boolean>(profileDeps);
  const [result, setResult] = useState<AnnotatedLesResult | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<"paste" | "upload">("paste");
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleParseText = useCallback(async () => {
    setError(null);
    setLoading(true);
    setResult(null);
    try {
      void trackEvent("les_pasted", { textLength: text.length });
      const res = await fetch(`${basePath}/api/les/parse-text`, {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          text,
          hasDependents,
          payGrade: profile?.payGrade,
        }),
      });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        throw new Error(data?.error ?? "Failed to parse LES");
      }
      const data = (await res.json()) as AnnotatedLesResult;
      setResult(data);
      if (data.anomalyCount > 0) {
        void trackEvent("les_anomaly_flagged", { count: data.anomalyCount });
      }
    } catch (err) {
      const message = err instanceof Error ? err.message : "Failed to parse LES";
      setError(message);
      void trackEvent("les_parse_failed", { source: "paste", message });
    } finally {
      setLoading(false);
    }
  }, [text, hasDependents, profile?.payGrade]);

  const handleUploadPdf = useCallback(
    async (file: File) => {
      if (!file) return;
      setError(null);
      setLoading(true);
      setResult(null);
      try {
        void trackEvent("les_uploaded", { sizeBytes: file.size, name: file.name });
        const params = new URLSearchParams();
        if (hasDependents) params.set("hasDependents", "true");
        if (profile?.payGrade) params.set("payGrade", profile.payGrade);
        const res = await fetch(`${basePath}/api/les/parse-pdf?${params.toString()}`, {
          method: "POST",
          credentials: "include",
          headers: { "Content-Type": "application/pdf" },
          body: file,
        });
        if (!res.ok) {
          const data = await res.json().catch(() => ({}));
          throw new Error(data?.error ?? "Failed to parse PDF");
        }
        const data = (await res.json()) as AnnotatedLesResult;
        setResult(data);
        if (data.anomalyCount > 0) {
          void trackEvent("les_anomaly_flagged", { count: data.anomalyCount });
        }
      } catch (err) {
        const message = err instanceof Error ? err.message : "Failed to parse PDF";
        setError(message);
        void trackEvent("les_parse_failed", { source: "upload", message });
      } finally {
        setLoading(false);
      }
    },
    [hasDependents, profile?.payGrade],
  );

  return (
    <div className="min-h-screen bg-background">
      <ProSubnav />
      <div className="container mx-auto px-4 py-8 max-w-5xl">
        <div className="mb-8">
          <h1 className="text-3xl font-bold mb-2 flex items-center gap-2">
            <FileText className="h-8 w-8 text-primary" />
            LES Decoder
          </h1>
          <p className="text-muted-foreground">
            Paste or upload your Leave & Earnings Statement. We'll decode every line, reconcile your totals, and flag anything that looks off — including predatory allotments, missing BAH, and zero TSP contributions.
          </p>
        </div>

        <Card className="mb-6">
          <CardContent className="pt-6">
            <Tabs value={activeTab} onValueChange={v => setActiveTab(v as "paste" | "upload")}>
              <TabsList className="grid w-full grid-cols-2 mb-4">
                <TabsTrigger value="paste" data-testid="tab-paste">
                  <ClipboardPaste className="h-4 w-4 mr-2" /> Paste Text
                </TabsTrigger>
                <TabsTrigger value="upload" data-testid="tab-upload">
                  <Upload className="h-4 w-4 mr-2" /> Upload PDF
                </TabsTrigger>
              </TabsList>

              <TabsContent value="paste" className="space-y-4">
                <Textarea
                  value={text}
                  onChange={e => setText(e.target.value)}
                  placeholder="Paste the full text of your LES here. From myPay, open your LES PDF, select all (Ctrl/Cmd+A), copy, and paste."
                  className="min-h-[220px] font-mono text-sm"
                  data-testid="textarea-les"
                />
                <div className="flex flex-wrap items-center gap-3">
                  <label className="flex items-center gap-2 text-sm">
                    <input
                      type="checkbox"
                      checked={hasDependents}
                      onChange={e => setHasDependents(e.target.checked)}
                      data-testid="check-deps"
                    />
                    I have dependents
                  </label>
                  <Button
                    onClick={handleParseText}
                    disabled={!text.trim() || loading}
                    data-testid="button-decode"
                  >
                    {loading ? (
                      <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                    ) : (
                      <Sparkles className="h-4 w-4 mr-2" />
                    )}
                    Decode my LES
                  </Button>
                </div>
              </TabsContent>

              <TabsContent value="upload" className="space-y-4">
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="application/pdf,.pdf"
                  className="hidden"
                  onChange={e => {
                    const file = e.target.files?.[0];
                    if (file) void handleUploadPdf(file);
                  }}
                  data-testid="input-file"
                />
                <div
                  className="border-2 border-dashed border-muted-foreground/30 rounded-lg p-10 text-center cursor-pointer hover:border-primary/50 transition"
                  onClick={() => fileInputRef.current?.click()}
                >
                  <Upload className="h-10 w-10 mx-auto mb-2 text-muted-foreground" />
                  <p className="font-medium">Drop your LES PDF or click to browse</p>
                  <p className="text-sm text-muted-foreground mt-1">
                    Up to 5 MB. Your LES never leaves our server unencrypted, and nothing is stored unless you save it.
                  </p>
                </div>
                <label className="flex items-center gap-2 text-sm">
                  <input
                    type="checkbox"
                    checked={hasDependents}
                    onChange={e => setHasDependents(e.target.checked)}
                  />
                  I have dependents
                </label>
              </TabsContent>
            </Tabs>
          </CardContent>
        </Card>

        {error && (
          <Alert variant="destructive" className="mb-6" data-testid="alert-error">
            <AlertTriangle className="h-4 w-4" />
            <AlertTitle>We couldn't decode that LES</AlertTitle>
            <AlertDescription>{error}</AlertDescription>
          </Alert>
        )}

        {loading && !result && (
          <div className="text-center py-12">
            <Loader2 className="h-8 w-8 animate-spin mx-auto text-primary" />
            <p className="mt-2 text-muted-foreground">Decoding your LES…</p>
          </div>
        )}

        {result ? (
          <ResultView result={result} isPro={profile?.subscriptionStatus === "pro"} />
        ) : (
          !loading && <EmptyStateGuide />
        )}
      </div>
    </div>
  );
}

function ResultView({ result, isPro }: { result: AnnotatedLesResult; isPro: boolean }) {
  const { annotated, computedTotals, reconciliation, globalAnomalies, anomalyCount, parsed } = result;

  return (
    <div className="space-y-6" data-testid="result-view">
      <ReconciliationBanner reconciliation={reconciliation} computed={computedTotals} />

      {globalAnomalies.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <AlertTriangle className="h-5 w-5 text-amber-500" />
              Things to look at
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {globalAnomalies.map(a => (
              <AnomalyCard key={a.ruleId} anomaly={a} />
            ))}
          </CardContent>
        </Card>
      )}

      {parsed.warnings.length > 0 && (
        <Alert>
          <Info className="h-4 w-4" />
          <AlertTitle>Parser warnings</AlertTitle>
          <AlertDescription>
            <ul className="list-disc pl-5 mt-2">
              {parsed.warnings.map((w, i) => (
                <li key={i}>{w}</li>
              ))}
            </ul>
          </AlertDescription>
        </Alert>
      )}

      <SectionCard
        title="Entitlements"
        icon={<DollarSign className="h-5 w-5" />}
        items={annotated.entitlements}
        total={computedTotals.entitlements}
        emptyMessage="No entitlements detected."
      />
      <SectionCard
        title="Deductions"
        icon={<MinusCircle className="h-5 w-5" />}
        items={annotated.deductions}
        total={computedTotals.deductions}
        emptyMessage="No deductions detected."
      />
      <SectionCard
        title="Allotments"
        icon={<ArrowRightLeft className="h-5 w-5" />}
        items={annotated.allotments}
        total={computedTotals.allotments}
        emptyMessage="No allotments detected."
      />

      <Card>
        <CardContent className="pt-6 space-y-3">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="font-semibold">Save & track this LES</h3>
              <p className="text-sm text-muted-foreground">
                Compare it month over month to catch creeping deductions before they become a debt notice.
              </p>
            </div>
            <ProActionButtons isPro={isPro} anomalyCount={anomalyCount} />
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

function ProActionButtons({ isPro, anomalyCount }: { isPro: boolean; anomalyCount: number }) {
  if (isPro) {
    return (
      <div className="flex gap-2">
        <Button
          variant="outline"
          onClick={() => void trackEvent("les_save_clicked", { anomalyCount })}
          data-testid="button-save-pro"
        >
          <Save className="h-4 w-4 mr-2" /> Save
        </Button>
        <Button
          onClick={() => void trackEvent("les_compare_clicked", { anomalyCount })}
          data-testid="button-compare-pro"
        >
          <ArrowRightLeft className="h-4 w-4 mr-2" /> Compare months
        </Button>
      </div>
    );
  }
  return (
    <Show when="signed-out" fallback={<UpgradeButton />}>
      <Link href="/sign-in">
        <Button variant="outline" data-testid="button-signin-to-save">
          <Star className="h-4 w-4 mr-2" /> Sign in to save
        </Button>
      </Link>
    </Show>
  );
}

function UpgradeButton() {
  return (
    <Link href="/upgrade">
      <Button data-testid="button-upgrade-to-save">
        <Star className="h-4 w-4 mr-2" /> Upgrade to save & compare
      </Button>
    </Link>
  );
}

function ReconciliationBanner({
  reconciliation,
  computed,
}: {
  reconciliation: AnnotatedLesResult["reconciliation"];
  computed: AnnotatedLesResult["computedTotals"];
}) {
  if (reconciliation.matches) {
    return (
      <Alert className="border-emerald-500/50 bg-emerald-500/10" data-testid="banner-reconciled">
        <CheckCircle2 className="h-4 w-4 text-emerald-500" />
        <AlertTitle>Totals reconcile cleanly</AlertTitle>
        <AlertDescription>
          Net pay: <strong>{formatCurrency(computed.netPay)}</strong> · Entitlements{" "}
          {formatCurrency(computed.entitlements)} − Deductions{" "}
          {formatCurrency(computed.deductions)} − Allotments{" "}
          {formatCurrency(computed.allotments)}
        </AlertDescription>
      </Alert>
    );
  }
  return (
    <Alert variant="destructive" data-testid="banner-mismatch">
      <AlertTriangle className="h-4 w-4" />
      <AlertTitle>Your LES totals don't match what's printed</AlertTitle>
      <AlertDescription>
        <ul className="mt-2 space-y-1">
          {reconciliation.discrepancies.map(d => (
            <li key={d.field}>
              <strong className="capitalize">{d.field}</strong>: printed{" "}
              {formatCurrency(d.reported)}, computed {formatCurrency(d.detected)} (off by{" "}
              {formatCurrency(d.delta)})
            </li>
          ))}
        </ul>
        <p className="mt-2 text-sm">
          This usually means a hidden line item or a scanning error. Take this to finance.
        </p>
      </AlertDescription>
    </Alert>
  );
}

function SectionCard({
  title,
  icon,
  items,
  total,
  emptyMessage,
}: {
  title: string;
  icon: React.ReactNode;
  items: AnnotatedLineItem[];
  total: number;
  emptyMessage: string;
}) {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center justify-between">
          <span className="flex items-center gap-2">
            {icon} {title}
          </span>
          <span className="text-base font-mono">{formatCurrency(total)}</span>
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-3">
        {items.length === 0 ? (
          <p className="text-sm text-muted-foreground">{emptyMessage}</p>
        ) : (
          items.map((item, idx) => <LineItemRow key={`${item.code}-${idx}`} item={item} />)
        )}
      </CardContent>
    </Card>
  );
}

function LineItemRow({ item }: { item: AnnotatedLineItem }) {
  const [open, setOpen] = useState(false);
  const sharePayload = useMemo(
    () =>
      buildShareSummary({
        code: item.code,
        name: item.name,
        amount: item.amount,
        description: item.description,
      }),
    [item],
  );

  const onShare = async () => {
    void trackEvent("les_share_clicked", { code: item.code });
    const data = {
      title: `${item.code} — ${item.name}`,
      text: sharePayload,
    };
    if (typeof navigator !== "undefined" && navigator.share) {
      try {
        await navigator.share(data);
        return;
      } catch {
        // fall through to clipboard
      }
    }
    if (typeof navigator !== "undefined" && navigator.clipboard) {
      try {
        await navigator.clipboard.writeText(sharePayload);
      } catch {
        // ignore
      }
    }
  };

  const hasAnomalies = item.anomalies.length > 0;

  return (
    <div
      className={`border rounded-lg p-3 ${hasAnomalies ? "border-amber-500/50 bg-amber-500/5" : ""}`}
      data-testid={`line-${item.code}`}
    >
      <button
        type="button"
        onClick={() => setOpen(o => !o)}
        className="w-full flex items-start justify-between text-left"
      >
        <div className="flex-1">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="font-mono text-sm font-semibold">{item.code}</span>
            <span className="text-sm text-muted-foreground">— {item.name}</span>
            {item.taxable === true && <Badge variant="secondary">Taxable</Badge>}
            {item.taxable === false && <Badge variant="outline">Tax-free</Badge>}
            {hasAnomalies && (
              <Badge className="bg-amber-500/20 text-amber-700 dark:text-amber-300 hover:bg-amber-500/20">
                {item.anomalies.length} flag{item.anomalies.length > 1 ? "s" : ""}
              </Badge>
            )}
          </div>
        </div>
        <span className="font-mono font-semibold ml-3">{formatCurrency(item.amount)}</span>
      </button>
      {open && (
        <div className="mt-3 space-y-3 border-t pt-3">
          <p className="text-sm">{item.description}</p>
          {item.anomalies.map(a => (
            <AnomalyCard key={a.ruleId} anomaly={a} />
          ))}
          <Button size="sm" variant="outline" onClick={onShare} data-testid={`share-${item.code}`}>
            <Share2 className="h-3.5 w-3.5 mr-2" /> Share this line
          </Button>
        </div>
      )}
    </div>
  );
}

function AnomalyCard({ anomaly }: { anomaly: DetectedAnomaly }) {
  const tone =
    anomaly.severity.level === "alert"
      ? "border-red-500/50 bg-red-500/5"
      : anomaly.severity.level === "warn"
        ? "border-amber-500/50 bg-amber-500/5"
        : "border-blue-500/50 bg-blue-500/5";
  const Icon =
    anomaly.severity.level === "alert"
      ? AlertTriangle
      : anomaly.severity.level === "warn"
        ? AlertTriangle
        : Info;
  return (
    <div className={`border rounded-md p-3 ${tone}`} data-testid={`anomaly-${anomaly.ruleId}`}>
      <div className="flex items-start gap-2">
        <Icon className="h-4 w-4 mt-0.5" />
        <div>
          <p className="font-medium text-sm">{anomaly.severity.label}: {anomaly.message}</p>
          {anomaly.suggestion && (
            <p className="text-sm text-muted-foreground mt-1">→ {anomaly.suggestion}</p>
          )}
        </div>
      </div>
    </div>
  );
}

function EmptyStateGuide() {
  return (
    <Card className="border-dashed">
      <CardContent className="pt-6 space-y-4">
        <div className="text-center py-6">
          <FileText className="h-12 w-12 mx-auto text-muted-foreground mb-3" />
          <h2 className="text-xl font-semibold mb-1">What you'll see after decoding</h2>
          <p className="text-sm text-muted-foreground max-w-md mx-auto">
            Every code on your LES — explained in plain English. Plus we cross-check the math, flag anomalies, and let you share any line in a tap.
          </p>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3 pt-2">
          <FeatureBullet
            icon={<DollarSign className="h-5 w-5" />}
            title="Plain-English glossary"
            body="BASE PAY, BAH, FSA, SGLI, TSP, FICA-MED — all 30+ common LES codes explained."
          />
          <FeatureBullet
            icon={<CheckCircle2 className="h-5 w-5" />}
            title="Math reconciliation"
            body="We add up your entitlements, deductions, and allotments to verify the printed totals."
          />
          <FeatureBullet
            icon={<AlertTriangle className="h-5 w-5" />}
            title="Anomaly detection"
            body="Predatory allotments, missing BAH, zero TSP contributions, leave overages, and more."
          />
        </div>
      </CardContent>
    </Card>
  );
}

function FeatureBullet({
  icon,
  title,
  body,
}: {
  icon: React.ReactNode;
  title: string;
  body: string;
}) {
  return (
    <div className="border rounded-md p-3">
      <div className="flex items-center gap-2 font-medium text-sm mb-1">
        {icon} {title}
      </div>
      <p className="text-xs text-muted-foreground">{body}</p>
    </div>
  );
}

export default LesDecoderPage;
