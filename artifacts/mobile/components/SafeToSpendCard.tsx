import { Feather } from "@expo/vector-icons";
import React, { useMemo } from "react";
import { StyleSheet, Text, TouchableOpacity, View } from "react-native";

import { SAMPLE_MONEY, computeSafeToSpend, type IsoDate } from "@workspace/shared";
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
  onConnectBank?: () => void;
}

/**
 * Home screen hero: "Safe to spend until payday".
 * Runs on the built-in sample household until a bank is connected.
 */
export function SafeToSpendCard({ today = localToday(), onConnectBank }: Props) {
  const colors = useColors();
  const sample = SAMPLE_MONEY;
  const result = useMemo(() => computeSafeToSpend({ today, ...sample }), [today, sample]);

  const numberColor =
    result.status === "short" ? colors.destructive : result.status === "tight" ? colors.warning : colors.success;
  const goalPct = Math.min(100, Math.round((sample.goal.saved / sample.goal.target) * 100));
  const cardStyle = [styles.card, { backgroundColor: colors.card, borderColor: colors.border, borderRadius: colors.radius }];

  return (
    <View style={styles.wrap} accessibilityLabel="Safe to spend until payday">
      <View style={[styles.sampleBadge, { backgroundColor: colors.tanFaint, borderColor: colors.border }]}>
        <Feather name="eye" size={12} color={colors.mutedForeground} />
        <Text style={[styles.sampleText, { color: colors.mutedForeground }]}>
          Sample data. Connect your bank to see your own number.
        </Text>
      </View>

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

      <View style={cardStyle}>
        <Text style={[styles.cardTitle, { color: colors.foreground }]}>Due before payday</Text>
        {result.billsDue.length === 0 ? (
          <Text style={[styles.rowText, { color: colors.mutedForeground }]}>No bills before payday.</Text>
        ) : (
          result.billsDue.slice(0, 3).map((b) => (
            <View key={b.name + b.dueDate} style={styles.row}>
              <Text style={[styles.rowText, { color: colors.foreground }]}>{b.name}</Text>
              <Text style={[styles.rowText, { color: colors.foreground }]}>
                {money(b.amount)} · {shortDay(b.dueDate)}
              </Text>
            </View>
          ))
        )}
        {result.billsDue.length > 3 ? (
          <Text style={[styles.more, { color: colors.mutedForeground }]}>+{result.billsDue.length - 3} more</Text>
        ) : null}
      </View>

      <View style={cardStyle}>
        <View style={styles.row}>
          <Text style={[styles.cardTitle, { color: colors.foreground, marginBottom: 0 }]}>{sample.goal.name}</Text>
          <Text style={[styles.rowText, { color: colors.mutedForeground }]}>
            {money(sample.goal.saved)} of {money(sample.goal.target)}
          </Text>
        </View>
        <View style={[styles.track, { backgroundColor: colors.surfaceUp }]}>
          <View style={[styles.fill, { width: `${goalPct}%`, backgroundColor: colors.success }]} />
        </View>
      </View>

      <View style={cardStyle}>
        <Text style={[styles.cardTitle, { color: colors.foreground }]}>Spent yesterday</Text>
        {sample.yesterday.map((t) => (
          <View key={t.id} style={styles.row}>
            <Text style={[styles.rowText, { color: colors.foreground }]}>
              {t.merchant} <Text style={{ color: colors.mutedForeground }}>· {t.category}</Text>
            </Text>
            <Text style={[styles.rowText, { color: colors.foreground }]}>{money(t.amount, true)}</Text>
          </View>
        ))}
      </View>

      {onConnectBank ? (
        <TouchableOpacity
          style={[styles.cta, { backgroundColor: colors.primary, borderRadius: colors.radius }]}
          onPress={onConnectBank}
          accessibilityRole="button"
          accessibilityLabel="Connect your bank"
        >
          <Text style={[styles.ctaText, { color: colors.primaryForeground }]}>Connect your bank</Text>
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
  card: { borderWidth: 1, padding: 14, marginTop: 12 },
  cardTitle: { fontSize: 13, fontFamily: "Inter_600SemiBold", marginBottom: 6 },
  row: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", paddingVertical: 5 },
  rowText: { fontSize: 13, fontFamily: "Inter_400Regular" },
  more: { fontSize: 12, marginTop: 4 },
  track: { height: 8, borderRadius: 4, marginTop: 10, overflow: "hidden" },
  fill: { height: 8, borderRadius: 4 },
  cta: { marginTop: 14, paddingVertical: 13, alignItems: "center" },
  ctaText: { fontSize: 14, fontFamily: "Inter_600SemiBold" },
});
