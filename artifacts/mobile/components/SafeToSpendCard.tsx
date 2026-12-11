import { Feather } from "@expo/vector-icons";
import React, { useMemo } from "react";
import { StyleSheet, Text, TouchableOpacity, View } from "react-native";

import { SAMPLE_MONEY, computeSafeToSpend, type IsoDate, type MoneySetup } from "@workspace/shared";
import { DEEP, GlassCard } from "@/components/Glass";
import { useTheme } from "@/context/ThemeContext";
import { useColors } from "@/hooks/useColors";

/** Today's date in the person's own time zone, as YYYY-MM-DD. */
export function localToday(now: Date = new Date()): IsoDate {
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, "0");
  const d = String(now.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

const money = (n: number, cents = false) =>
  `${n < 0 ? "-" : ""}$${Math.abs(n).toLocaleString("en-US", {
    minimumFractionDigits: cents ? 2 : 0,
    maximumFractionDigits: cents ? 2 : 0,
  })}`;

function shortDay(iso: IsoDate, withDate = false): string {
  const [y, m, d] = iso.split("-").map(Number);
  const date = new Date(Date.UTC(y, m - 1, d));
  return date.toLocaleDateString("en-US", {
    timeZone: "UTC",
    weekday: "short",
    ...(withDate ? { month: "short", day: "numeric" } : {}),
  });
}

interface Props {
  today?: IsoDate;
  /** The person's own numbers; when missing, the sample household is shown. */
  setup?: MoneySetup | null;
  onEditNumbers?: () => void;
  onConnectBank?: () => void;
}

/**
 * Home screen hero: "Safe to spend until payday".
 * Runs on the built-in sample household until a bank is connected.
 */
export function SafeToSpendCard({ today = localToday(), setup, onEditNumbers, onConnectBank }: Props) {
  const colors = useColors();
  const sample = SAMPLE_MONEY;
  const isSample = !setup;
  const result = useMemo(
    () => computeSafeToSpend({ today, ...(setup ?? sample) }),
    [today, setup, sample],
  );

  const numberColor =
    result.status === "short" ? colors.destructive : result.status === "tight" ? colors.warning : colors.success;
  const goalPct = Math.min(100, Math.round((sample.goal.saved / sample.goal.target) * 100));
  const { resolvedScheme } = useTheme();
  const ink = resolvedScheme === "dark" ? colors.foreground : DEEP;

  return (
    <View style={styles.wrap} accessibilityLabel="Safe to spend until payday">
      {isSample ? (
        <View style={[styles.sampleBadge, { backgroundColor: "rgba(255,255,255,0.6)", borderColor: "rgba(255,255,255,0.95)" }]}>
          <Feather name="eye" size={12} color={colors.mutedForeground} />
          <Text style={[styles.sampleText, { color: colors.mutedForeground }]}>
            Sample numbers. Add yours to see your own.
          </Text>
        </View>
      ) : null}

      <GlassCard style={styles.hero} radius={28}>
      <Text style={[styles.label, { color: colors.mutedForeground }]}>
        {result.status === "short" ? "Short before payday" : "Safe to spend until"} {shortDay(result.nextPayday, true)}
      </Text>
      <Text
        style={[styles.bigNumber, { color: numberColor }]}
        accessibilityLabel={`${money(result.safeToSpend)} safe to spend`}
      >
        {money(result.safeToSpend)}
      </Text>
      <Text style={[styles.sub, { color: colors.mutedForeground }]}>
        About {money(result.perDay)} a day for {result.daysUntilPayday} {result.daysUntilPayday === 1 ? "day" : "days"}, after{" "}
        {money(result.billsTotal)} in bills, {money(result.goalSetAside)} to goals and a {money(result.cushion)} cushion.
      </Text>
      </GlassCard>

      <GlassCard style={styles.card}>
        <Text style={[styles.cardTitle, { color: ink }]}>Due before payday</Text>
        {result.billsDue.length === 0 ? (
          <Text style={[styles.rowText, { color: colors.mutedForeground }]}>No bills before payday.</Text>
        ) : (
          result.billsDue.slice(0, 3).map((b) => (
            <View key={b.name + b.dueDate} style={styles.row}>
              <Text style={[styles.rowText, { color: ink }]}>{b.name}</Text>
              <Text style={[styles.rowText, { color: ink }]}>
                {money(b.amount)} · {shortDay(b.dueDate)}
              </Text>
            </View>
          ))
        )}
        {result.billsDue.length > 3 ? (
          <Text style={[styles.more, { color: colors.mutedForeground }]}>+{result.billsDue.length - 3} more</Text>
        ) : null}
      </GlassCard>

      {isSample ? (
      <>
      <GlassCard style={styles.card}>
        <View style={styles.row}>
          <Text style={[styles.cardTitle, { color: ink, marginBottom: 0 }]}>{sample.goal.name}</Text>
          <Text style={[styles.rowText, { color: colors.mutedForeground }]}>
            {money(sample.goal.saved)} of {money(sample.goal.target)}
          </Text>
        </View>
        <View style={[styles.track, { backgroundColor: colors.surfaceUp }]}>
          <View style={[styles.fill, { width: `${goalPct}%`, backgroundColor: colors.success }]} />
        </View>
      </GlassCard>

      <GlassCard style={styles.card}>
        <Text style={[styles.cardTitle, { color: ink }]}>Spent yesterday</Text>
        {sample.yesterday.map((t) => (
          <View key={t.id} style={styles.row}>
            <Text style={[styles.rowText, { color: ink }]}>
              {t.merchant} <Text style={{ color: colors.mutedForeground }}>· {t.category}</Text>
            </Text>
            <Text style={[styles.rowText, { color: ink }]}>{money(t.amount, true)}</Text>
          </View>
        ))}
      </GlassCard>
      </>
      ) : null}

      {onEditNumbers ? (
        <TouchableOpacity
          style={[styles.cta, isSample ? { backgroundColor: DEEP } : styles.ctaOutline, { borderRadius: 16, borderColor: colors.input }]}
          onPress={onEditNumbers}
          accessibilityRole="button"
        >
          <Text style={[styles.ctaText, { color: isSample ? colors.primaryForeground : colors.foreground }]}>
            {isSample ? "Use my own numbers" : "Edit my numbers"}
          </Text>
        </TouchableOpacity>
      ) : null}

      {onConnectBank ? (
        <TouchableOpacity
          style={[styles.cta, styles.ctaOutline, { borderRadius: 16, borderColor: colors.input }]}
          onPress={onConnectBank}
          accessibilityRole="button"
          accessibilityLabel="Connect your bank"
        >
          <Text style={[styles.ctaText, { color: ink }]}>Connect your bank (Plus)</Text>
        </TouchableOpacity>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { paddingHorizontal: 16, paddingTop: 14 },
  sampleBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    alignSelf: "flex-start",
    borderWidth: 1,
    borderRadius: 999,
    paddingHorizontal: 10,
    paddingVertical: 4,
    marginBottom: 12,
  },
  sampleText: { fontSize: 11, fontFamily: "Inter_500Medium" },
  label: { fontSize: 13, fontFamily: "Inter_500Medium" },
  bigNumber: { fontSize: 52, fontFamily: "Inter_700Bold", letterSpacing: -1.5, marginTop: 2 },
  sub: { fontSize: 12, fontFamily: "Inter_400Regular", marginTop: 2, lineHeight: 17 },
  card: { padding: 16, marginTop: 12 },
  hero: { paddingHorizontal: 20, paddingVertical: 18 },
  cardTitle: { fontSize: 13, fontFamily: "Inter_600SemiBold", marginBottom: 6 },
  row: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", paddingVertical: 5 },
  rowText: { fontSize: 13, fontFamily: "Inter_400Regular" },
  more: { fontSize: 12, marginTop: 4 },
  track: { height: 8, borderRadius: 4, marginTop: 10, overflow: "hidden" },
  fill: { height: 8, borderRadius: 4 },
  cta: { marginTop: 12, paddingVertical: 13, alignItems: "center" },
  ctaOutline: { borderWidth: 1, backgroundColor: "rgba(255,255,255,0.55)" },
  ctaText: { fontSize: 14, fontFamily: "Inter_600SemiBold" },
});
