import { Feather } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import * as Clipboard from "expo-clipboard";
import Constants from "expo-constants";
import React, { useCallback, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Platform,
  ScrollView,
  Share,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import {
  buildShareSummary,
  formatCurrency,
  type AnnotatedLesResult,
  type AnnotatedLineItem,
  type DetectedAnomaly,
} from "@workspace/les-parser";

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
  const [text, setText] = useState("");
  const [hasDependents, setHasDependents] = useState(false);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<AnnotatedLesResult | null>(null);
  const [error, setError] = useState<string | null>(null);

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
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <View
        style={[
          styles.header,
          {
            paddingTop: insets.top + 8,
            backgroundColor: colors.background,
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
            { backgroundColor: colors.card, borderColor: colors.border },
          ]}
        >
          <Feather name="info" size={18} color={colors.primary} />
          <Text style={[styles.infoText, { color: colors.text }]}>
            Paste your LES text below. We'll decode every line, reconcile your totals, and flag predatory allotments, missing BAH, and zero TSP.
          </Text>
        </View>

        <View
          style={[
            styles.pasteCard,
            { backgroundColor: colors.card, borderColor: colors.border },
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

        {result && <ResultsView result={result} colors={colors} onShareLine={onShareLine} />}
      </ScrollView>
    </View>
  );
}

function ResultsView({
  result,
  colors,
  onShareLine,
}: {
  result: AnnotatedLesResult;
  colors: ReturnType<typeof useColors>;
  onShareLine: (item: AnnotatedLineItem) => void;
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
      <TouchableOpacity onPress={() => setOpen(o => !o)} style={styles.lineItemHeader}>
        <View style={{ flex: 1 }}>
          <Text style={[styles.itemCode, { color: colors.text }]}>{item.code}</Text>
          <Text style={[styles.itemName, { color: colors.muted }]}>{item.name}</Text>
        </View>
        <Text style={[styles.itemAmount, { color: colors.text }]}>
          {formatCurrency(item.amount)}
        </Text>
      </TouchableOpacity>
      {open && (
        <View style={{ marginTop: 8, gap: 8 }}>
          <Text style={[styles.itemDesc, { color: colors.text }]}>{item.description}</Text>
          {item.anomalies.map(a => (
            <AnomalyCard key={a.ruleId} anomaly={a} colors={colors} />
          ))}
          <TouchableOpacity
            onPress={onShare}
            style={[styles.shareBtn, { borderColor: colors.border }]}
          >
            <Feather name="share-2" size={12} color={colors.text} />
            <Text style={[styles.secondaryBtnText, { color: colors.text }]}>
              Share this line
            </Text>
          </TouchableOpacity>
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
    fontFamily: "Inter_500Medium",
    letterSpacing: 2.5,
    textTransform: "uppercase",
    marginBottom: 2,
  },
  title: { fontSize: 22, fontFamily: "Inter_700Bold", letterSpacing: 0.5 },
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
  infoText: { flex: 1, fontSize: 13, fontFamily: "Inter_400Regular", lineHeight: 20 },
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
  secondaryBtnText: { fontSize: 12, fontFamily: "Inter_500Medium" },
  primaryBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    paddingVertical: 12,
    borderRadius: 8,
  },
  primaryBtnText: { color: "#fff", fontSize: 14, fontFamily: "Inter_600SemiBold" },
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
  errorText: { flex: 1, fontSize: 12, fontFamily: "Inter_500Medium" },
  banner: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 10,
    padding: 12,
    borderWidth: 1,
    borderRadius: 8,
  },
  bannerTitle: { fontSize: 13, fontFamily: "Inter_600SemiBold" },
  bannerSub: { fontSize: 11, fontFamily: "Inter_400Regular", marginTop: 2 },
  sectionLabel: { fontSize: 11, fontFamily: "Inter_500Medium", letterSpacing: 1, textTransform: "uppercase" },
  warnCard: { borderWidth: 1, borderRadius: 8, padding: 10 },
  warnText: { fontSize: 11, fontFamily: "Inter_400Regular", lineHeight: 16 },
  sectionCard: { borderWidth: 1, borderRadius: 8, padding: 10 },
  sectionHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    paddingBottom: 8,
  },
  sectionTitle: { flex: 1, fontSize: 14, fontFamily: "Inter_600SemiBold" },
  sectionAmount: { fontSize: 13, fontFamily: "Inter_700Bold" },
  emptyText: { fontSize: 12, fontFamily: "Inter_400Regular", paddingVertical: 6 },
  lineItem: { paddingVertical: 10, borderTopWidth: 1, paddingHorizontal: 6 },
  lineItemHeader: { flexDirection: "row", alignItems: "flex-start", gap: 10 },
  itemCode: { fontSize: 12, fontFamily: "Inter_700Bold", letterSpacing: 0.5 },
  itemName: { fontSize: 11, fontFamily: "Inter_400Regular", marginTop: 2 },
  itemAmount: { fontSize: 13, fontFamily: "Inter_700Bold" },
  itemDesc: { fontSize: 12, fontFamily: "Inter_400Regular", lineHeight: 18 },
  anomalyCard: {
    flexDirection: "row",
    gap: 8,
    padding: 8,
    borderWidth: 1,
    borderRadius: 6,
    alignItems: "flex-start",
  },
  anomalyMsg: { fontSize: 12, fontFamily: "Inter_500Medium", lineHeight: 16 },
  anomalySuggest: { fontSize: 11, fontFamily: "Inter_400Regular", marginTop: 2, lineHeight: 14 },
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
});
