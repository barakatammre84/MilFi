import { Feather } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import * as Clipboard from "expo-clipboard";
import Constants from "expo-constants";
import React, { useCallback, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  Share,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { glassSurface } from "@/components/Glass";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import {
  buildShareSummary,
  formatCurrency,
  SAMPLE_LES_FIXTURES,
  type AnnotatedLesResult,
  type AnnotatedLineItem,
  type DetectedAnomaly,
  type SampleLesFixture,
} from "@workspace/les-parser";

import { useBudget } from "@/context/BudgetContext";
import { useColors } from "@/hooks/useColors";

function getApiBase(): string {
  if (Platform.OS === "web") return "/api";
  const domain =
    Constants.expoConfig?.extra?.EXPO_PUBLIC_DOMAIN ??
    (typeof process !== "undefined"
      ? (process.env as Record<string, string | undefined>).EXPO_PUBLIC_DOMAIN
      : undefined);
  if (!domain) return "/api";
  const host = domain.includes("://") ? domain : `https://${domain}`;
  return `${host}/api`;
}

const API_BASE = getApiBase();

async function trackEvent(eventType: string, eventData?: Record<string, unknown>) {
  try {
    await fetch(`${API_BASE}/les/event`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ eventType, eventData }),
    });
  } catch {
    // best-effort
  }
}

function LesDecoderContent() {
  const colors = useColors();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { isPro } = useBudget();
  const [text, setText] = useState("");
  const [hasDependents, setHasDependents] = useState(false);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<AnnotatedLesResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [samplePickerOpen, setSamplePickerOpen] = useState(false);

  const onDecode = useCallback(async () => {
    if (!text.trim()) return;
    setError(null);
    setLoading(true);
    setResult(null);
    try {
      void trackEvent("les_pasted", { textLength: text.length });
      const res = await fetch(`${API_BASE}/les/parse-text`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text, hasDependents }),
      });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        throw new Error((data as { error?: string }).error ?? "Failed to parse LES");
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
  }, [text, hasDependents]);

  const onLoadSample = useCallback(async (sample: SampleLesFixture) => {
    setSamplePickerOpen(false);
    setError(null);
    setLoading(true);
    setResult(null);
    void trackEvent("les_sample_loaded", { sampleId: sample.id });
    setText(sample.text);
    setHasDependents(sample.hasDependents);
    try {
      const res = await fetch(`${API_BASE}/les/parse-text`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          text: sample.text,
          hasDependents: sample.hasDependents,
          payGrade: sample.payGrade,
        }),
      });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        throw new Error((data as { error?: string }).error ?? "Failed to load sample LES");
      }
      const data = (await res.json()) as AnnotatedLesResult;
      setResult(data);
      if (data.anomalyCount > 0) {
        void trackEvent("les_anomaly_flagged", { count: data.anomalyCount });
      }
    } catch (err) {
      const message = err instanceof Error ? err.message : "Failed to load sample LES";
      setError(message);
      void trackEvent("les_parse_failed", { source: "sample", message, sampleId: sample.id });
    } finally {
      setLoading(false);
    }
  }, []);

  const onPasteFromClipboard = useCallback(async () => {
    try {
      const content = await Clipboard.getStringAsync();
      if (content) setText(content);
    } catch {
      Alert.alert("Couldn't read clipboard");
    }
  }, []);

  const onShareLine = useCallback(async (item: AnnotatedLineItem) => {
    void trackEvent("les_share_clicked", { code: item.code });
    const message = buildShareSummary({
      code: item.code,
      name: item.name,
      amount: item.amount,
      description: item.description,
    });
    try {
      await Share.share({ message, title: `${item.code} — ${item.name}` });
    } catch {
      try {
        await Clipboard.setStringAsync(message);
        Alert.alert("Copied", "Line summary copied to clipboard.");
      } catch {
        // ignore
      }
    }
  }, []);

  return (
    <View style={[styles.container, { backgroundColor: colors.page }]}>
      <View
        style={[
          styles.header,
          {
            paddingTop: insets.top + 8,
            backgroundColor: colors.page,
            borderBottomColor: colors.border,
          },
        ]}
      >
        <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
          <Feather name="arrow-left" size={22} color={colors.text} />
        </TouchableOpacity>
        <View style={styles.headerCenter}>
          <Text style={[styles.eyebrow, { color: colors.muted }]}>
            DECODER
          </Text>
          <Text style={[styles.title, { color: colors.text }]}>LES Decoder</Text>
        </View>
        <View style={styles.spacer} />
      </View>

      <ScrollView
        contentContainerStyle={{ paddingBottom: 80 }}
        keyboardShouldPersistTaps="handled"
      >
        <View
          style={[
            styles.infoCard,
            { ...glassSurface, backgroundColor: colors.card, borderColor: colors.border },
          ]}
        >
          <Feather name="info" size={18} color={colors.primary} />
          <Text style={[styles.infoText, { color: colors.text }]}>
            Paste your LES text below. We'll decode every line, reconcile your totals, and flag predatory allotments, missing BAH, and zero TSP.
          </Text>
        </View>

        <View style={styles.sampleCtaWrap}>
          <TouchableOpacity
            onPress={() => setSamplePickerOpen(true)}
            disabled={loading}
            testID="button-try-sample"
            accessibilityLabel="Try a sample LES"
            style={[
              styles.sampleBtn,
              {
                borderColor: colors.primary,
                backgroundColor: colors.primary + "11",
                opacity: loading ? 0.6 : 1,
              },
            ]}
          >
            <Feather name="zap" size={14} color={colors.primary} />
            <Text style={[styles.sampleBtnText, { color: colors.primary }]}>
              Try a sample LES
            </Text>
            <Feather name="chevron-down" size={14} color={colors.primary} />
          </TouchableOpacity>
          <Text style={[styles.sampleHint, { color: colors.muted }]}>
            No upload required — pick a profile to see how the decoder reacts.
          </Text>
        </View>

        <View
          style={[
            styles.pasteCard,
            { ...glassSurface, backgroundColor: colors.card, borderColor: colors.border },
          ]}
        >
          <TextInput
            value={text}
            onChangeText={setText}
            multiline
            placeholder="Paste LES text here…"
            placeholderTextColor={colors.muted}
            style={[styles.textArea, { color: colors.text }]}
          />
          <View style={styles.actionsRow}>
            <TouchableOpacity
              onPress={onPasteFromClipboard}
              style={[styles.secondaryBtn, { borderColor: colors.border }]}
            >
              <Feather name="clipboard" size={14} color={colors.text} />
              <Text style={[styles.secondaryBtnText, { color: colors.text }]}>
                Paste from clipboard
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              onPress={() => setHasDependents(v => !v)}
              style={[
                styles.toggle,
                {
                  borderColor: hasDependents ? colors.primary : colors.border,
                  backgroundColor: hasDependents ? colors.primary + "22" : "transparent",
                },
              ]}
            >
              <Feather
                name={hasDependents ? "check-square" : "square"}
                size={14}
                color={colors.text}
              />
              <Text style={[styles.secondaryBtnText, { color: colors.text }]}>
                I have dependents
              </Text>
            </TouchableOpacity>
          </View>
          <TouchableOpacity
            onPress={onDecode}
            disabled={!text.trim() || loading}
            style={[
              styles.primaryBtn,
              {
                backgroundColor: colors.primary,
                opacity: !text.trim() || loading ? 0.5 : 1,
              },
            ]}
          >
            {loading ? (
              <ActivityIndicator color="#fff" />
            ) : (
              <>
                <Feather name="zap" size={16} color="#fff" />
                <Text style={styles.primaryBtnText}>Decode my LES</Text>
              </>
            )}
          </TouchableOpacity>
        </View>

        {error && (
          <View style={[styles.errorCard, { borderColor: "#dc2626", backgroundColor: "#dc262611" }]}>
            <Feather name="alert-triangle" size={16} color="#dc2626" />
            <Text style={[styles.errorText, { color: "#dc2626" }]}>{error}</Text>
          </View>
        )}

        {result && (
          <ResultsView
            result={result}
            colors={colors}
            onShareLine={onShareLine}
            isPro={isPro}
            onSavePress={() => {
              void trackEvent("les_save_clicked", { anomalyCount: result.anomalyCount });
              Alert.alert(
                "Coming soon",
                "Saving your decoded LES to history is on the way. We've recorded your interest.",
              );
            }}
            onComparePress={() => {
              void trackEvent("les_compare_clicked", { anomalyCount: result.anomalyCount });
              router.push("/les-history" as never);
            }}
            onUpgradePress={() => {
              void trackEvent("les_upgrade_clicked", { anomalyCount: result.anomalyCount });
              router.push("/upgrade");
            }}
          />
        )}

        {!result && !loading && <StaticGuide colors={colors} />}
      </ScrollView>

      <SamplePickerModal
        visible={samplePickerOpen}
        onClose={() => setSamplePickerOpen(false)}
        onSelect={onLoadSample}
        colors={colors}
        insets={insets}
      />
    </View>
  );
}

function SamplePickerModal({
  visible,
  onClose,
  onSelect,
  colors,
  insets,
}: {
  visible: boolean;
  onClose: () => void;
  onSelect: (sample: SampleLesFixture) => void;
  colors: ReturnType<typeof useColors>;
  insets: { bottom: number };
}) {
  return (
    <Modal
      visible={visible}
      transparent
      animationType="slide"
      onRequestClose={onClose}
    >
      <Pressable style={styles.modalBackdrop} onPress={onClose}>
        <Pressable
          onPress={e => e.stopPropagation()}
          style={[
            styles.modalSheet,
            {
              backgroundColor: colors.page,
              borderColor: colors.border,
              paddingBottom: Math.max(insets.bottom, 16) + 8,
            },
          ]}
        >
          <View style={styles.modalHandle} />
          <View style={styles.modalHeader}>
            <Text style={[styles.modalTitle, { color: colors.text }]}>
              Pick a sample LES
            </Text>
            <TouchableOpacity
              onPress={onClose}
              accessibilityLabel="Close sample picker"
              hitSlop={8}
            >
              <Feather name="x" size={20} color={colors.muted} />
            </TouchableOpacity>
          </View>
          <Text style={[styles.modalSub, { color: colors.muted }]}>
            Each profile reveals a different thing the decoder catches.
          </Text>
          <ScrollView
            style={{ maxHeight: 480 }}
            contentContainerStyle={{ gap: 8, paddingTop: 12 }}
          >
            {SAMPLE_LES_FIXTURES.map(sample => (
              <TouchableOpacity
                key={sample.id}
                onPress={() => onSelect(sample)}
                testID={`menu-item-sample-${sample.id}`}
                accessibilityLabel={`Load sample: ${sample.label}`}
                style={[
                  styles.sampleOption,
                  { borderColor: colors.border, backgroundColor: colors.card },
                ]}
              >
                <Text style={[styles.sampleOptionLabel, { color: colors.text }]}>
                  {sample.label}
                </Text>
                <Text style={[styles.sampleOptionDesc, { color: colors.muted }]}>
                  {sample.description}
                </Text>
              </TouchableOpacity>
            ))}
          </ScrollView>
        </Pressable>
      </Pressable>
    </Modal>
  );
}

function ResultsView({
  result,
  colors,
  onShareLine,
  onSavePress,
  onComparePress,
  onUpgradePress,
  isPro,
}: {
  result: AnnotatedLesResult;
  colors: ReturnType<typeof useColors>;
  onShareLine: (item: AnnotatedLineItem) => void;
  onSavePress: () => void;
  onComparePress: () => void;
  onUpgradePress: () => void;
  isPro: boolean;
}) {
  const { annotated, computedTotals, reconciliation, globalAnomalies, parsed } = result;
  return (
    <View style={{ paddingHorizontal: 16, gap: 12, marginTop: 12 }}>
      <View
        style={[
          styles.banner,
          {
            borderColor: reconciliation.matches ? "#10b981" : "#dc2626",
            backgroundColor: reconciliation.matches ? "#10b98111" : "#dc262611",
          },
        ]}
      >
        <Feather
          name={reconciliation.matches ? "check-circle" : "alert-triangle"}
          size={16}
          color={reconciliation.matches ? "#10b981" : "#dc2626"}
        />
        <View style={{ flex: 1 }}>
          <Text style={[styles.bannerTitle, { color: colors.text }]}>
            {reconciliation.matches
              ? `Net pay reconciles: ${formatCurrency(computedTotals.netPay)}`
              : "Totals don't match what's printed"}
          </Text>
          {!reconciliation.matches &&
            reconciliation.discrepancies.map(d => (
              <Text key={d.field} style={[styles.bannerSub, { color: colors.muted }]}>
                {d.field}: printed {formatCurrency(d.reported)} vs computed{" "}
                {formatCurrency(d.detected)}
              </Text>
            ))}
        </View>
      </View>

      {globalAnomalies.length > 0 && (
        <View style={{ gap: 8 }}>
          <Text style={[styles.sectionLabel, { color: colors.text }]}>Things to look at</Text>
          {globalAnomalies.map(a => (
            <AnomalyCard key={a.ruleId} anomaly={a} colors={colors} />
          ))}
        </View>
      )}

      {parsed.warnings.length > 0 && (
        <View style={[styles.warnCard, { borderColor: colors.border, backgroundColor: colors.card }]}>
          {parsed.warnings.map((w, i) => (
            <Text key={i} style={[styles.warnText, { color: colors.muted }]}>
              • {w}
            </Text>
          ))}
        </View>
      )}

      <SectionBlock
        title="Entitlements"
        icon="plus-circle"
        total={computedTotals.entitlements}
        items={annotated.entitlements}
        colors={colors}
        onShareLine={onShareLine}
      />
      <SectionBlock
        title="Deductions"
        icon="minus-circle"
        total={computedTotals.deductions}
        items={annotated.deductions}
        colors={colors}
        onShareLine={onShareLine}
      />
      <SectionBlock
        title="Allotments"
        icon="repeat"
        total={computedTotals.allotments}
        items={annotated.allotments}
        colors={colors}
        onShareLine={onShareLine}
      />

      <View style={[styles.sectionCard, { borderColor: colors.border, backgroundColor: colors.card }]}>
        <Text style={[styles.sectionTitle, { color: colors.text, marginBottom: 4 }]}>
          Save & track this LES
        </Text>
        <Text style={{ color: colors.mutedForeground, fontSize: 13, marginBottom: 12 }}>
          Compare it month over month to catch creeping deductions before they become a debt notice.
        </Text>
        {isPro ? (
          <View style={{ flexDirection: "row", gap: 8 }}>
            <TouchableOpacity
              testID="button-save-pro"
              onPress={onSavePress}
              style={[
                styles.primaryBtn,
                { flex: 1, backgroundColor: "transparent", borderWidth: 1, borderColor: colors.border },
              ]}
            >
              <Feather name="save" size={14} color={colors.text} />
              <Text style={[styles.primaryBtnText, { color: colors.text }]}>Save</Text>
            </TouchableOpacity>
            <TouchableOpacity
              testID="button-compare-pro"
              onPress={onComparePress}
              style={[styles.primaryBtn, { flex: 1, backgroundColor: colors.primary }]}
            >
              <Feather name="repeat" size={14} color="#fff" />
              <Text style={styles.primaryBtnText}>Compare</Text>
            </TouchableOpacity>
          </View>
        ) : (
          <TouchableOpacity
            testID="button-upgrade-to-save"
            onPress={onUpgradePress}
            style={[styles.primaryBtn, { backgroundColor: colors.primary }]}
          >
            <Feather name="star" size={14} color="#fff" />
            <Text style={styles.primaryBtnText}>Upgrade to save & compare</Text>
          </TouchableOpacity>
        )}
      </View>
    </View>
  );
}

function SectionBlock({
  title,
  icon,
  total,
  items,
  colors,
  onShareLine,
}: {
  title: string;
  icon: keyof typeof Feather.glyphMap;
  total: number;
  items: AnnotatedLineItem[];
  colors: ReturnType<typeof useColors>;
  onShareLine: (item: AnnotatedLineItem) => void;
}) {
  return (
    <View style={[styles.sectionCard, { borderColor: colors.border, backgroundColor: colors.card }]}>
      <View style={styles.sectionHeader}>
        <Feather name={icon} size={16} color={colors.text} />
        <Text style={[styles.sectionTitle, { color: colors.text }]}>{title}</Text>
        <Text style={[styles.sectionAmount, { color: colors.text }]}>
          {formatCurrency(total)}
        </Text>
      </View>
      {items.length === 0 ? (
        <Text style={[styles.emptyText, { color: colors.muted }]}>None detected</Text>
      ) : (
        items.map((item, idx) => (
          <LineItem
            key={`${item.code}-${idx}`}
            item={item}
            colors={colors}
            onShare={() => onShareLine(item)}
          />
        ))
      )}
    </View>
  );
}

function LineItem({
  item,
  colors,
  onShare,
}: {
  item: AnnotatedLineItem;
  colors: ReturnType<typeof useColors>;
  onShare: () => void;
}) {
  const [open, setOpen] = useState(false);
  const flagged = item.anomalies.length > 0;
  return (
    <View
      style={[
        styles.lineItem,
        {
          borderTopColor: colors.border,
          backgroundColor: flagged ? "#f59e0b11" : "transparent",
        },
      ]}
    >
      <View style={styles.lineItemHeader}>
        <TouchableOpacity onPress={() => setOpen(o => !o)} style={{ flex: 1, flexDirection: "row" }}>
          <View style={{ flex: 1 }}>
            <Text style={[styles.itemCode, { color: colors.text }]}>{item.code}</Text>
            <Text style={[styles.itemName, { color: colors.muted }]}>{item.name}</Text>
          </View>
          <View style={{ alignItems: "flex-end" }}>
            <Text style={[styles.itemAmount, { color: colors.text }]}>
              {formatCurrency(item.amount)}
            </Text>
            <Text
              style={[
                styles.itemTaxFlag,
                { color: item.taxable ? "#f59e0b" : "#10b981" },
              ]}
            >
              {item.taxable ? "Taxable" : "Tax-free"}
            </Text>
          </View>
        </TouchableOpacity>
        {/* Always-visible per-line share affordance — parity with web. */}
        <TouchableOpacity
          onPress={onShare}
          accessibilityLabel={`Share ${item.code}`}
          testID={`share-${item.code}`}
          hitSlop={8}
          style={{ paddingHorizontal: 8, paddingVertical: 4, marginLeft: 4 }}
        >
          <Feather name="share-2" size={18} color={colors.muted} />
        </TouchableOpacity>
      </View>
      {open && (
        <View style={{ marginTop: 8, gap: 8 }}>
          <Text style={[styles.itemDesc, { color: colors.text }]}>{item.description}</Text>
          {item.anomalies.map(a => (
            <AnomalyCard key={a.ruleId} anomaly={a} colors={colors} />
          ))}
        </View>
      )}
    </View>
  );
}

function AnomalyCard({
  anomaly,
  colors,
}: {
  anomaly: DetectedAnomaly;
  colors: ReturnType<typeof useColors>;
}) {
  const tone =
    anomaly.severity.level === "alert"
      ? "#dc2626"
      : anomaly.severity.level === "warn"
        ? "#f59e0b"
        : "#3b82f6";
  return (
    <View
      style={[
        styles.anomalyCard,
        { borderColor: tone, backgroundColor: tone + "11" },
      ]}
    >
      <Feather name="alert-circle" size={14} color={tone} />
      <View style={{ flex: 1 }}>
        <Text style={[styles.anomalyMsg, { color: colors.text }]}>
          {anomaly.severity.label}: {anomaly.message}
        </Text>
        {anomaly.suggestion && (
          <Text style={[styles.anomalySuggest, { color: colors.muted }]}>
            → {anomaly.suggestion}
          </Text>
        )}
      </View>
    </View>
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
  description: string;
  items: GuideItem[];
  isLeave?: boolean;
}

const GUIDE_SECTIONS: GuideSection[] = [
  {
    title: "Entitlements",
    description: "All pay and allowances you are authorized to receive",
    items: [
      { code: "BASE PAY", name: "Basic Pay", description: "Your monthly salary based on pay grade and years of service. Taxable income.", exampleAmount: 3200, taxable: true },
      { code: "BAH", name: "Basic Allowance for Housing", description: "Monthly housing allowance based on duty station ZIP, pay grade, and dependency status. Tax-free.", exampleAmount: 1500, taxable: false },
      { code: "BAS", name: "Basic Allowance for Subsistence", description: "Monthly food allowance. Enlisted members receive a higher rate. Tax-free.", exampleAmount: 452.56, taxable: false },
      { code: "FSA", name: "Family Separation Allowance", description: "Paid when separated from dependents 30+ days due to military orders. $250/month. Tax-free.", exampleAmount: 250, taxable: false },
      { code: "HFP/IDP", name: "Hostile Fire / Imminent Danger Pay", description: "Paid when serving in a designated hostile fire zone. $225/month. Tax-free under CZTE.", exampleAmount: 225, taxable: false },
    ],
  },
  {
    title: "Deductions",
    description: "Mandatory and voluntary withholdings from your pay",
    items: [
      { code: "FITW", name: "Federal Income Tax Withholding", description: "Federal income tax based on your W-4. Allowances like BAH and BAS are not taxed.", exampleAmount: -480, taxable: true },
      { code: "FICA-SS", name: "Social Security Tax (OASDI)", description: "6.2% of taxable wages up to the annual cap.", exampleAmount: -198, taxable: true },
      { code: "FICA-MED", name: "Medicare Tax", description: "1.45% of all taxable wages, no cap.", exampleAmount: -46, taxable: true },
      { code: "SGLI", name: "Servicemembers Group Life Insurance", description: "Life insurance premium. Maximum coverage is $500,000 at $25/month.", exampleAmount: -25, taxable: false },
      { code: "TSP", name: "Thrift Savings Plan Contribution", description: "Retirement contribution. Government matches up to 5% under BRS.", exampleAmount: -160, taxable: false },
    ],
  },
  {
    title: "Allotments",
    description: "Voluntary recurring payments you have set up",
    items: [
      { code: "DISCRETIONARY", name: "Discretionary Allotment", description: "Voluntary allotments to bank accounts or family. Manage in myPay.", exampleAmount: -500, taxable: false },
      { code: "CHARITY", name: "Combined Federal Campaign", description: "Voluntary charitable donations through CFC.", exampleAmount: -20, taxable: false },
      { code: "REPAY", name: "Loan/Debt Repayment", description: "Allotments for repaying military debts, advance pay, or excess leave.", exampleAmount: 0, taxable: false },
    ],
  },
  {
    title: "Leave",
    description: "Your leave balance and usage tracking",
    isLeave: true,
    items: [
      { code: "BF BAL", name: "Brought Forward Balance", description: "Leave carried over from the previous fiscal year. Max 60 days (special rules up to 120).", exampleAmount: 15, taxable: false },
      { code: "EARNED", name: "Leave Earned", description: "2.5 days/month, 30/year.", exampleAmount: 2.5, taxable: false },
      { code: "USED", name: "Leave Used", description: "Days taken this period.", exampleAmount: 0, taxable: false },
      { code: "CR BAL", name: "Current Balance", description: "Available leave. Use-or-lose above 60 days must be taken before Sep 30.", exampleAmount: 17.5, taxable: false },
      { code: "ETS BAL", name: "ETS Balance", description: "Projected leave balance at end of term of service.", exampleAmount: 45, taxable: false },
    ],
  },
];

function StaticGuide({ colors }: { colors: ReturnType<typeof useColors> }) {
  return (
    <View>
      <View
        style={[
          styles.guideIntro,
          { ...glassSurface, backgroundColor: colors.card, borderColor: colors.border },
        ]}
      >
        <Text style={[styles.guideIntroTitle, { color: colors.text }]}>
          Reference: every line on your LES
        </Text>
        <Text style={[styles.guideIntroText, { color: colors.muted }]}>
          Even before you paste an LES, here's what every code means with example amounts.
          Tap any section to expand.
        </Text>
      </View>
      {GUIDE_SECTIONS.map(s => (
        <GuideSectionView key={s.title} section={s} colors={colors} />
      ))}
    </View>
  );
}

function GuideSectionView({
  section,
  colors,
}: {
  section: GuideSection;
  colors: ReturnType<typeof useColors>;
}) {
  const [open, setOpen] = useState(false);
  return (
    <View
      style={[
        styles.guideSectionCard,
        { ...glassSurface, backgroundColor: colors.card, borderColor: colors.border },
      ]}
    >
      <TouchableOpacity onPress={() => setOpen(o => !o)} style={styles.guideSectionHeader}>
        <Feather
          name={open ? "chevron-down" : "chevron-right"}
          size={16}
          color={colors.muted}
        />
        <View style={{ flex: 1 }}>
          <Text style={[styles.guideSectionTitle, { color: colors.text }]}>{section.title}</Text>
          <Text style={[styles.guideSectionDesc, { color: colors.muted }]}>
            {section.description}
          </Text>
        </View>
      </TouchableOpacity>
      {open &&
        section.items.map(item => (
          <View
            key={item.code}
            style={[styles.guideItemRow, { borderTopColor: colors.border }]}
          >
            <View style={styles.guideItemHead}>
              <Text
                style={[
                  styles.guideItemCode,
                  { backgroundColor: colors.border + "44", color: colors.muted },
                ]}
              >
                {item.code}
              </Text>
              <Text style={[styles.guideItemName, { color: colors.text }]}>{item.name}</Text>
              <View style={{ alignItems: "flex-end" }}>
                <Text style={[styles.guideItemAmount, { color: colors.text }]}>
                  {section.isLeave
                    ? `${item.exampleAmount.toFixed(1)} days`
                    : formatCurrency(item.exampleAmount)}
                </Text>
                {!section.isLeave && (
                  <Text
                    style={[
                      styles.itemTaxFlag,
                      { color: item.taxable ? "#f59e0b" : "#10b981" },
                    ]}
                  >
                    {item.taxable ? "Taxable" : "Tax-free"}
                  </Text>
                )}
              </View>
            </View>
            <Text style={[styles.guideItemDesc, { color: colors.muted }]}>
              {item.description}
            </Text>
          </View>
        ))}
    </View>
  );
}

export default function LESDecoderScreen() {
  return <LesDecoderContent />;
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 16,
    paddingBottom: 14,
    borderBottomWidth: 1,
    gap: 12,
  },
  backBtn: { width: 40, height: 40, alignItems: "center", justifyContent: "center" },
  headerCenter: { flex: 1 },
  eyebrow: {
    fontSize: 9,
    fontFamily: "PlusJakartaSans_500Medium",
    letterSpacing: 2.5,
    textTransform: "uppercase",
    marginBottom: 2,
  },
  title: { fontSize: 22, fontFamily: "PlusJakartaSans_700Bold", letterSpacing: 0.5 },
  spacer: { width: 40 },
  infoCard: {
    flexDirection: "row",
    marginHorizontal: 16,
    marginTop: 16,
    padding: 14,
    gap: 12,
    alignItems: "flex-start",
    borderWidth: 1,
    borderRadius: 8,
  },
  infoText: { flex: 1, fontSize: 13, fontFamily: "PlusJakartaSans_400Regular", lineHeight: 20 },
  sampleCtaWrap: {
    marginHorizontal: 16,
    marginTop: 12,
    gap: 6,
  },
  sampleBtn: {
    alignSelf: "flex-start",
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 8,
    borderWidth: 1,
  },
  sampleBtnText: {
    fontSize: 13,
    fontFamily: "PlusJakartaSans_600SemiBold",
  },
  sampleHint: {
    fontSize: 12,
    fontFamily: "PlusJakartaSans_400Regular",
    lineHeight: 16,
  },
  pasteCard: {
    marginHorizontal: 16,
    marginTop: 12,
    padding: 14,
    borderWidth: 1,
    borderRadius: 8,
    gap: 10,
  },
  textArea: {
    minHeight: 160,
    maxHeight: 280,
    fontFamily: Platform.select({ ios: "Menlo", android: "monospace", default: "monospace" }),
    fontSize: 12,
    textAlignVertical: "top",
  },
  actionsRow: { flexDirection: "row", gap: 8, flexWrap: "wrap" },
  secondaryBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingHorizontal: 10,
    paddingVertical: 8,
    borderWidth: 1,
    borderRadius: 6,
  },
  toggle: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingHorizontal: 10,
    paddingVertical: 8,
    borderWidth: 1,
    borderRadius: 6,
  },
  secondaryBtnText: { fontSize: 12, fontFamily: "PlusJakartaSans_500Medium" },
  primaryBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    paddingVertical: 12,
    borderRadius: 8,
  },
  primaryBtnText: { color: "#fff", fontSize: 14, fontFamily: "PlusJakartaSans_600SemiBold" },
  errorCard: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 8,
    marginHorizontal: 16,
    marginTop: 12,
    padding: 12,
    borderWidth: 1,
    borderRadius: 8,
  },
  errorText: { flex: 1, fontSize: 12, fontFamily: "PlusJakartaSans_500Medium" },
  banner: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 10,
    padding: 12,
    borderWidth: 1,
    borderRadius: 8,
  },
  bannerTitle: { fontSize: 13, fontFamily: "PlusJakartaSans_600SemiBold" },
  bannerSub: { fontSize: 11, fontFamily: "PlusJakartaSans_400Regular", marginTop: 2 },
  sectionLabel: { fontSize: 11, fontFamily: "PlusJakartaSans_500Medium", letterSpacing: 1, textTransform: "uppercase" },
  warnCard: { borderWidth: 1, borderRadius: 8, padding: 10 },
  warnText: { fontSize: 11, fontFamily: "PlusJakartaSans_400Regular", lineHeight: 16 },
  sectionCard: { borderWidth: 1, borderRadius: 8, padding: 10 },
  sectionHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    paddingBottom: 8,
  },
  sectionTitle: { flex: 1, fontSize: 14, fontFamily: "PlusJakartaSans_600SemiBold" },
  sectionAmount: { fontSize: 13, fontFamily: "PlusJakartaSans_700Bold" },
  emptyText: { fontSize: 12, fontFamily: "PlusJakartaSans_400Regular", paddingVertical: 6 },
  lineItem: { paddingVertical: 10, borderTopWidth: 1, paddingHorizontal: 6 },
  lineItemHeader: { flexDirection: "row", alignItems: "flex-start", gap: 10 },
  itemCode: { fontSize: 12, fontFamily: "PlusJakartaSans_700Bold", letterSpacing: 0.5 },
  itemName: { fontSize: 11, fontFamily: "PlusJakartaSans_400Regular", marginTop: 2 },
  itemAmount: { fontSize: 13, fontFamily: "PlusJakartaSans_700Bold" },
  itemTaxFlag: { fontSize: 10, fontFamily: "PlusJakartaSans_500Medium", marginTop: 2 },
  itemDesc: { fontSize: 12, fontFamily: "PlusJakartaSans_400Regular", lineHeight: 18 },
  guideIntro: {
    marginHorizontal: 16,
    marginTop: 16,
    padding: 14,
    borderWidth: 1,
    borderRadius: 8,
  },
  guideIntroTitle: { fontSize: 13, fontFamily: "PlusJakartaSans_600SemiBold", marginBottom: 4 },
  guideIntroText: { fontSize: 12, fontFamily: "PlusJakartaSans_400Regular", lineHeight: 18 },
  guideSectionCard: {
    marginHorizontal: 16,
    marginTop: 10,
    borderWidth: 1,
    borderRadius: 8,
  },
  guideSectionHeader: {
    flexDirection: "row",
    alignItems: "center",
    padding: 12,
    gap: 10,
  },
  guideSectionTitle: { fontSize: 13, fontFamily: "PlusJakartaSans_600SemiBold" },
  guideSectionDesc: { fontSize: 11, fontFamily: "PlusJakartaSans_400Regular", marginTop: 2 },
  guideItemRow: {
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderTopWidth: 1,
    gap: 4,
  },
  guideItemHead: { flexDirection: "row", alignItems: "flex-start", gap: 8 },
  guideItemCode: {
    fontSize: 11,
    fontFamily: "PlusJakartaSans_700Bold",
    letterSpacing: 0.5,
    paddingHorizontal: 5,
    paddingVertical: 2,
    borderRadius: 4,
  },
  guideItemName: { flex: 1, fontSize: 12, fontFamily: "PlusJakartaSans_500Medium" },
  guideItemAmount: { fontSize: 12, fontFamily: "PlusJakartaSans_700Bold" },
  guideItemDesc: { fontSize: 11, fontFamily: "PlusJakartaSans_400Regular", lineHeight: 16, marginTop: 4 },
  anomalyCard: {
    flexDirection: "row",
    gap: 8,
    padding: 8,
    borderWidth: 1,
    borderRadius: 6,
    alignItems: "flex-start",
  },
  anomalyMsg: { fontSize: 12, fontFamily: "PlusJakartaSans_500Medium", lineHeight: 16 },
  anomalySuggest: { fontSize: 11, fontFamily: "PlusJakartaSans_400Regular", marginTop: 2, lineHeight: 14 },
  shareBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderWidth: 1,
    borderRadius: 6,
    alignSelf: "flex-start",
  },
  modalBackdrop: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.4)",
    justifyContent: "flex-end",
  },
  modalSheet: {
    borderTopLeftRadius: 16,
    borderTopRightRadius: 16,
    borderTopWidth: 1,
    borderLeftWidth: 1,
    borderRightWidth: 1,
    paddingHorizontal: 16,
    paddingTop: 8,
  },
  modalHandle: {
    alignSelf: "center",
    width: 36,
    height: 4,
    borderRadius: 2,
    backgroundColor: "#9ca3af55",
    marginBottom: 10,
  },
  modalHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  modalTitle: { fontSize: 16, fontFamily: "PlusJakartaSans_700Bold" },
  modalSub: { fontSize: 12, fontFamily: "PlusJakartaSans_400Regular", marginTop: 4 },
  sampleOption: {
    borderWidth: 1,
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 12,
    gap: 4,
  },
  sampleOptionLabel: { fontSize: 13, fontFamily: "PlusJakartaSans_600SemiBold" },
  sampleOptionDesc: { fontSize: 11, fontFamily: "PlusJakartaSans_400Regular", lineHeight: 15 },
});
