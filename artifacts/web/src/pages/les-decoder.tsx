import { useCallback, useEffect, useMemo, useRef, useState } from "react";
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
  Calendar,
  CheckCircle2,
  ChevronDown,
  ChevronRight,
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
  SAMPLE_LES_FIXTURES,
  type AnnotatedLesResult,
  type AnnotatedLineItem,
  type DetectedAnomaly,
  type SampleLesFixture,
} from "@workspace/les-parser";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

const DFAS_SAMPLE_LES_PDF_PATH = `${import.meta.env.BASE_URL}sample-les.pdf`;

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
  const [hasDependentsTouched, setHasDependentsTouched] = useState<boolean>(false);
  // Sync from profile when it loads/changes, unless the user has manually
  // overridden the toggle in this session.
  useEffect(() => {
    if (!hasDependentsTouched) setHasDependents(profileDeps);
  }, [profileDeps, hasDependentsTouched]);
  const [result, setResult] = useState<AnnotatedLesResult | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [inputMode, setInputMode] = useState<"paste" | "upload">("paste");
  const [view, setView] = useState<"input" | "result">("input");
  const fileInputRef = useRef<HTMLInputElement>(null);

  // When a fresh result comes in, switch to the Annotated Result tab
  useEffect(() => {
    if (result) setView("result");
  }, [result]);

  const handleLoadSample = useCallback(async (sample: SampleLesFixture) => {
    setError(null);
    setLoading(true);
    setResult(null);
    void trackEvent("les_sample_loaded", { sampleId: sample.id });
    // Show the sample text in the textarea so the user can see what's being decoded
    // and can tweak it themselves once the result loads.
    setText(sample.text);
    setInputMode("paste");
    setHasDependentsTouched(true);
    setHasDependents(sample.hasDependents);
    try {
      const res = await fetch(`${basePath}/api/les/parse-text`, {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          text: sample.text,
          hasDependents: sample.hasDependents,
          payGrade: sample.payGrade,
        }),
      });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        throw new Error(data?.error ?? "Failed to load sample LES");
      }
      const data = (await res.json()) as AnnotatedLesResult;
      setResult(data);
    } catch (err) {
      const message = err instanceof Error ? err.message : "Failed to load sample LES";
      setError(message);
      void trackEvent("les_parse_failed", { source: "sample", message, sampleId: sample.id });
    } finally {
      setLoading(false);
    }
  }, []);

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

  const payGrade = profile?.payGrade ?? "E-5";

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
          <div className="mt-4 flex flex-wrap items-center gap-3">
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button
                  variant="secondary"
                  disabled={loading}
                  data-testid="button-try-sample"
                >
                  <Sparkles className="h-4 w-4 mr-2" />
                  Try a sample LES
                  <ChevronDown className="h-4 w-4 ml-2" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent
                align="start"
                className="max-w-sm"
                data-testid="menu-sample-les"
              >
                {SAMPLE_LES_FIXTURES.map((sample) => (
                  <DropdownMenuItem
                    key={sample.id}
                    onSelect={() => void handleLoadSample(sample)}
                    className="flex flex-col items-start gap-1 py-2"
                    data-testid={`menu-item-sample-${sample.id}`}
                  >
                    <span className="font-medium">{sample.label}</span>
                    {sample.anomalyHighlights.length > 0 && (
                      <div
                        className="flex flex-wrap gap-1"
                        data-testid={`sample-highlights-${sample.id}`}
                      >
                        {sample.anomalyHighlights.map((highlight) => (
                          <Badge
                            key={highlight}
                            variant="secondary"
                            className="text-[10px] font-medium px-1.5 py-0"
                            data-testid={`sample-highlight-${sample.id}-${highlight
                              .toLowerCase()
                              .replace(/[^a-z0-9]+/g, "-")
                              .replace(/^-|-$/g, "")}`}
                          >
                            {highlight}
                          </Badge>
                        ))}
                      </div>
                    )}
                    <span className="text-xs text-muted-foreground whitespace-normal">
                      {sample.description}
                    </span>
                  </DropdownMenuItem>
                ))}
              </DropdownMenuContent>
            </DropdownMenu>
            <a
              href={DFAS_SAMPLE_LES_PDF_PATH}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => void trackEvent("les_reference_clicked", { ref: "dfas_sample_pdf" })}
              data-testid="link-what-is-les"
              className="inline-flex items-center gap-2 text-sm font-medium text-primary hover:underline"
            >
              <Info className="h-4 w-4" />
              What is an LES? (DFAS sample PDF)
            </a>
            <span className="text-xs text-muted-foreground">
              No upload required — pick a profile to see how the decoder reacts.
            </span>
          </div>
        </div>

        <Tabs value={view} onValueChange={v => setView(v as "input" | "result")}>
          <TabsList className="grid w-full grid-cols-2 mb-4 max-w-md">
            <TabsTrigger value="input" data-testid="tab-view-input">
              <ClipboardPaste className="h-4 w-4 mr-2" /> Decode
            </TabsTrigger>
            <TabsTrigger value="result" data-testid="tab-view-result" disabled={!result}>
              <Sparkles className="h-4 w-4 mr-2" /> Annotated Result
              {result && (
                <Badge variant="secondary" className="ml-2">
                  {result.anomalyCount}
                </Badge>
              )}
            </TabsTrigger>
          </TabsList>

          <TabsContent value="input" className="space-y-6">
            <Card>
              <CardContent className="pt-6">
                <Tabs value={inputMode} onValueChange={v => setInputMode(v as "paste" | "upload")}>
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
                          onChange={e => {
                            setHasDependentsTouched(true);
                            setHasDependents(e.target.checked);
                          }}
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
                      <p className="font-medium">Click to upload your LES PDF</p>
                      <p className="text-sm text-muted-foreground mt-1">
                        Up to 5 MB. Your LES never leaves our server unencrypted, and nothing is stored unless you save it.
                      </p>
                    </div>
                    <label className="flex items-center gap-2 text-sm">
                      <input
                        type="checkbox"
                        checked={hasDependents}
                        onChange={e => {
                          setHasDependentsTouched(true);
                          setHasDependents(e.target.checked);
                        }}
                      />
                      I have dependents
                    </label>
                  </TabsContent>
                </Tabs>
              </CardContent>
            </Card>

            {error && (
              <Alert variant="destructive" data-testid="alert-error">
                <AlertTriangle className="h-4 w-4" />
                <AlertTitle>We couldn't decode that LES</AlertTitle>
                <AlertDescription>{error}</AlertDescription>
              </Alert>
            )}

            {loading && (
              <div className="text-center py-12">
                <Loader2 className="h-8 w-8 animate-spin mx-auto text-primary" />
                <p className="mt-2 text-muted-foreground">Decoding your LES…</p>
              </div>
            )}

            {!loading && <StaticGuide payGrade={payGrade} />}
          </TabsContent>

          <TabsContent value="result" className="space-y-6">
            {result ? (
              <ResultView result={result} isPro={profile?.subscriptionStatus === "pro"} />
            ) : (
              <Card className="border-dashed">
                <CardContent className="py-12 text-center text-muted-foreground">
                  <FileText className="h-10 w-10 mx-auto mb-3" />
                  <p>Decode an LES on the Decode tab to see your annotated results here.</p>
                </CardContent>
              </Card>
            )}
          </TabsContent>
        </Tabs>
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
      <Button
        data-testid="button-upgrade-to-save"
        onClick={() => void trackEvent("les_upgrade_clicked")}
      >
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
      <div className="flex items-start justify-between gap-3">
        <button
          type="button"
          onClick={() => setOpen(o => !o)}
          className="flex-1 flex items-start justify-between text-left"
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
        {/* Always-visible per-line share affordance — no need to expand the row first. */}
        <Button
          size="icon"
          variant="ghost"
          onClick={onShare}
          aria-label={`Share ${item.code}`}
          data-testid={`share-${item.code}`}
          className="h-8 w-8 shrink-0"
        >
          <Share2 className="h-4 w-4" />
        </Button>
      </div>
      {open && (
        <div className="mt-3 space-y-3 border-t pt-3">
          <p className="text-sm">{item.description}</p>
          {item.anomalies.map(a => (
            <AnomalyCard key={a.ruleId} anomaly={a} />
          ))}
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

interface GuideItem {
  code: string;
  name: string;
  description: string;
  exampleAmount: number;
  taxable: boolean;
}

interface GuideSection {
  title: string;
  icon: React.ComponentType<{ className?: string }>;
  description: string;
  items: GuideItem[];
  isLeave?: boolean;
}

function getGuideSections(payGrade: string): GuideSection[] {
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
        { code: "BASE PAY", name: "Basic Pay", description: "Your monthly salary based on pay grade and years of service. Taxable income.", exampleAmount: basePay, taxable: true },
        { code: "BAH", name: "Basic Allowance for Housing", description: "Monthly allowance for housing costs based on duty station ZIP, pay grade, and dependency status. Tax-free.", exampleAmount: bah, taxable: false },
        { code: "BAS", name: "Basic Allowance for Subsistence", description: "Monthly food allowance. Enlisted members receive a higher rate. Tax-free.", exampleAmount: bas, taxable: false },
        { code: "COLA", name: "Cost of Living Allowance", description: "Additional allowance for high-cost areas (CONUS) or overseas. Tax-free.", exampleAmount: 0, taxable: false },
        { code: "FSA", name: "Family Separation Allowance", description: "Paid when separated from dependents 30+ days due to orders. $250/month. Tax-free.", exampleAmount: 250, taxable: false },
        { code: "HDP", name: "Hardship Duty Pay", description: "Extra pay for duty in hardship locations. $50–$150/month.", exampleAmount: 100, taxable: true },
        { code: "HFP/IDP", name: "Hostile Fire / Imminent Danger Pay", description: "Paid when serving in a designated hostile fire zone. $225/month. Tax-free under CZTE.", exampleAmount: 225, taxable: false },
      ],
    },
    {
      title: "Deductions",
      icon: MinusCircle,
      description: "Mandatory and voluntary withholdings from your pay",
      items: [
        { code: "FITW", name: "Federal Income Tax Withholding", description: "Federal income tax based on W-4. Allowances like BAH and BAS are not taxed.", exampleAmount: -(basePay * 0.15), taxable: true },
        { code: "SITW", name: "State Income Tax Withholding", description: "State tax based on State of Legal Residence. Some states have no income tax.", exampleAmount: -(basePay * 0.04), taxable: true },
        { code: "FICA-SS", name: "Social Security Tax (OASDI)", description: "6.2% of taxable wages up to the annual cap.", exampleAmount: -(basePay * 0.062), taxable: true },
        { code: "FICA-MED", name: "Medicare Tax", description: "1.45% of all taxable wages, no cap.", exampleAmount: -(basePay * 0.0145), taxable: true },
        { code: "SGLI", name: "Servicemembers Group Life Insurance", description: "Life insurance premium. Maximum coverage $500,000 at $25/month.", exampleAmount: -25, taxable: false },
        { code: "TSP", name: "Thrift Savings Plan Contribution", description: "Retirement contribution. Government matches up to 5% under BRS.", exampleAmount: -(basePay * 0.05), taxable: false },
      ],
    },
    {
      title: "Allotments",
      icon: ArrowRightLeft,
      description: "Voluntary recurring payments you have set up",
      items: [
        { code: "DISCRETIONARY", name: "Discretionary Allotment", description: "Voluntary allotments to bank accounts or family. Manage in myPay.", exampleAmount: -500, taxable: false },
        { code: "CHARITY", name: "Combined Federal Campaign", description: "Voluntary charitable donations through CFC.", exampleAmount: -20, taxable: false },
        { code: "REPAY", name: "Loan/Debt Repayment", description: "Allotments to repay military debts, advance pay, or excess leave.", exampleAmount: 0, taxable: false },
      ],
    },
    {
      title: "Leave",
      icon: Calendar,
      description: "Your leave balance and usage tracking",
      isLeave: true,
      items: [
        { code: "BF BAL", name: "Brought Forward Balance", description: "Leave carried over from previous fiscal year. Max 60 days (special rules up to 120).", exampleAmount: 15, taxable: false },
        { code: "EARNED", name: "Leave Earned", description: "2.5 days/month, 30/year.", exampleAmount: 2.5, taxable: false },
        { code: "USED", name: "Leave Used", description: "Days taken this period.", exampleAmount: 0, taxable: false },
        { code: "CR BAL", name: "Current Balance", description: "Available leave. Use-or-lose above 60 days must be taken before Sep 30.", exampleAmount: 17.5, taxable: false },
        { code: "ETS BAL", name: "ETS Balance", description: "Projected leave balance at end of term of service.", exampleAmount: 45, taxable: false },
      ],
    },
  ];
}

function StaticGuide({ payGrade }: { payGrade: string }) {
  const sections = useMemo(() => getGuideSections(payGrade), [payGrade]);
  return (
    <div className="space-y-4" data-testid="static-guide">
      <Card className="border-primary/20 bg-primary/5">
        <CardContent className="pt-6">
          <h2 className="text-lg font-semibold mb-1 flex items-center gap-2">
            <FileText className="h-5 w-5 text-primary" /> Reference: Every line on your LES
          </h2>
          <p className="text-sm text-muted-foreground">
            Even before you paste an LES, here's what every code means — with example amounts for {payGrade}.
            Tap any section to expand.
          </p>
        </CardContent>
      </Card>
      {sections.map(s => (
        <GuideSectionCard key={s.title} section={s} />
      ))}
      <Card>
        <CardContent className="pt-6">
          <h3 className="font-semibold mb-2">Understanding Your LES</h3>
          <ul className="space-y-1.5 text-sm text-muted-foreground list-disc pl-5">
            <li>Your LES is produced on the 1st and 15th and is available on myPay.</li>
            <li>Review every LES — errors in pay grade, years of service, or allowances can cost thousands.</li>
            <li>Tax-free allowances (BAH, BAS) are a major military benefit not shown on your W-2.</li>
            <li>Example amounts are for {payGrade}; your actual amounts may vary.</li>
          </ul>
        </CardContent>
      </Card>
    </div>
  );
}

function GuideSectionCard({ section }: { section: GuideSection }) {
  const [open, setOpen] = useState(false);
  const Icon = section.icon;
  return (
    <Card data-testid={`guide-section-${section.title.toLowerCase()}`}>
      <button
        type="button"
        onClick={() => setOpen(o => !o)}
        className="w-full text-left"
      >
        <CardContent className="pt-5 pb-5">
          <div className="flex items-center gap-3">
            <Icon className="h-5 w-5 text-primary" />
            <div className="flex-1">
              <h3 className="font-semibold">{section.title}</h3>
              <p className="text-xs text-muted-foreground">{section.description}</p>
            </div>
            {open ? (
              <ChevronDown className="h-4 w-4 text-muted-foreground" />
            ) : (
              <ChevronRight className="h-4 w-4 text-muted-foreground" />
            )}
          </div>
        </CardContent>
      </button>
      {open && (
        <div className="border-t">
          {section.items.map(item => (
            <div key={item.code} className="px-5 py-3 border-b last:border-b-0">
              <div className="flex items-start justify-between mb-1">
                <div className="flex items-center gap-2">
                  <span className="text-xs font-mono bg-muted px-1.5 py-0.5 rounded text-muted-foreground">
                    {item.code}
                  </span>
                  <span className="font-medium text-sm">{item.name}</span>
                </div>
                <div className="text-right ml-3">
                  <span className="font-semibold text-sm">
                    {section.isLeave
                      ? `${item.exampleAmount.toFixed(1)} days`
                      : formatCurrency(item.exampleAmount)}
                  </span>
                  {!section.isLeave && (
                    <span
                      className={`block text-xs ${item.taxable ? "text-amber-600 dark:text-amber-400" : "text-emerald-600 dark:text-emerald-400"}`}
                    >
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

export default LesDecoderPage;
