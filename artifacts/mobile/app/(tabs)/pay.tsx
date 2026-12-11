import React, { useState } from "react";
import {
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { glassSurface } from "@/components/Glass";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { LoadingScreen, ErrorState } from "@/components/LoadingScreen";
import { PayGradeCard } from "@/components/PayGradeCard";
import { PickerSelect } from "@/components/PickerSelect";
import { ALL_RANKS, getBasePay, getBAS } from "@/constants/militaryData";
import { useBudget } from "@/context/BudgetContext";
import { useColors } from "@/hooks/useColors";

export default function PayCalculatorScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { profile, isLoading, loadError, retryLoad } = useBudget();

  const [rank, setRank] = useState(profile?.rank || "E-4");
  const [years, setYears] = useState(String(profile?.yearsOfService || 0));
  const [hasDep, setHasDep] = useState(profile?.hasDependents ?? false);

  if (isLoading) {
    return <LoadingScreen message="Loading pay data..." />;
  }

  if (loadError) {
    return <ErrorState message={loadError} onRetry={retryLoad} />;
  }

  const basePay = getBasePay(rank, parseInt(years));
  const bas = getBAS(rank);
  const totalMonthly = basePay + bas;
  const totalAnnual = totalMonthly * 12;

  const rankItems = ALL_RANKS.map((r) => ({
    label: `${r.code} - ${r.abbr}`,
    value: r.code,
  }));

  const yearItems = [0, 2, 3, 4, 6, 8, 10, 12, 14, 16, 18, 20, 22, 24, 26].map((y) => ({
    label: y === 0 ? "Under 2 years" : `${y}+ years`,
    value: String(y),
  }));

  const webTopPad = Platform.OS === "web" ? 67 : 0;

  return (
    <ScrollView
      style={[styles.container, { backgroundColor: colors.background }]}
      contentContainerStyle={{
        paddingBottom: Platform.OS === "web" ? 34 : insets.bottom + 90,
        paddingTop: webTopPad,
      }}
      showsVerticalScrollIndicator={false}
    >
      <View style={[styles.headerArea, { borderBottomColor: colors.border, paddingTop: Platform.OS === "web" ? 16 : insets.top + 16 }]}>
        <Text style={[styles.eyebrow, { color: colors.mutedForeground }]}>2024 MILITARY PAY TABLES</Text>
        <Text style={[styles.title, { color: colors.foreground }]}>Pay Calculator</Text>
      </View>

      <View style={styles.controls}>
        <PickerSelect
          label="Pay Grade"
          value={rank}
          items={rankItems}
          onValueChange={setRank}
        />
        <PickerSelect
          label="Years of Service"
          value={years}
          items={yearItems}
          onValueChange={setYears}
        />
        <TouchableOpacity
          style={styles.depToggle}
          onPress={() => setHasDep(!hasDep)}
          activeOpacity={0.7}
          accessibilityLabel={`With Dependents, ${hasDep ? "on" : "off"}`}
          accessibilityRole="switch"
          accessibilityState={{ checked: hasDep }}
          accessibilityHint="Toggle dependency status"
        >
          <Text style={[styles.depLabel, { color: colors.foreground }]}>With Dependents</Text>
          <View
            style={[
              styles.toggle,
              { backgroundColor: hasDep ? colors.gold : colors.muted },
            ]}
          >
            <View
              style={[
                styles.toggleKnob,
                {
                  backgroundColor: "#fff",
                  transform: [{ translateX: hasDep ? 18 : 2 }],
                },
              ]}
            />
          </View>
        </TouchableOpacity>
      </View>

      <View style={[styles.totalCard, { backgroundColor: colors.surfaceUp, borderColor: colors.gold + "40", borderRadius: colors.radius }]}>
        <View style={[styles.totalAccent, { backgroundColor: colors.gold }]} />
        <Text style={[styles.totalLabel, { color: colors.mutedForeground }]}>
          TOTAL MONTHLY PAY
        </Text>
        <Text style={[styles.totalAmount, { color: colors.gold }]}>
          ${totalMonthly.toLocaleString("en-US", { minimumFractionDigits: 2 })}
        </Text>
        <Text style={[styles.totalAnnual, { color: colors.mutedForeground }]}>
          ${totalAnnual.toLocaleString("en-US", { minimumFractionDigits: 2 })} / year
        </Text>
      </View>

      <View style={styles.breakdown}>
        <PayGradeCard
          title="Base Pay"
          amount={basePay}
          subtitle={`${rank} with ${years}+ years`}
          icon="dollar-sign"
        />
        <PayGradeCard
          title="BAS"
          amount={bas}
          subtitle={rank.startsWith("E-") ? "Enlisted rate" : "Officer rate"}
          icon="shopping-bag"
          accentColor={colors.success}
        />
      </View>

      <View style={[styles.infoCard, { ...glassSurface, backgroundColor: colors.card, borderColor: colors.border, borderRadius: colors.radius }]}>
        <Text style={[styles.infoEyebrow, { color: colors.mutedForeground }]}>ABOUT MILITARY PAY</Text>
        <Text style={[styles.infoText, { color: colors.mutedForeground }]}>
          Base pay is determined by rank and years of service. BAS (Basic Allowance for Subsistence) helps offset the cost of meals. BAH (Basic Allowance for Housing) varies by location and dependency status. Use the BAH Lookup tool for location-specific rates.
        </Text>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  headerArea: {
    paddingHorizontal: 16,
    paddingBottom: 14,
    borderBottomWidth: 1,
  },
  eyebrow: {
    fontSize: 9,
    fontFamily: "PlusJakartaSans_500Medium",
    letterSpacing: 2.5,
    textTransform: "uppercase",
    marginBottom: 6,
  },
  title: {
    fontSize: 22,
    fontFamily: "PlusJakartaSans_700Bold",
    letterSpacing: 0.5,
  },
  controls: {
    paddingHorizontal: 16,
    gap: 14,
    paddingVertical: 16,
  },
  depToggle: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingVertical: 4,
  },
  depLabel: {
    fontSize: 14,
    fontFamily: "PlusJakartaSans_500Medium",
  },
  toggle: {
    width: 44,
    height: 26,
    borderRadius: 13,
    justifyContent: "center",
  },
  toggleKnob: {
    width: 22,
    height: 22,
    borderRadius: 11,
  },
  totalCard: {
    marginHorizontal: 16,
    padding: 24,
    alignItems: "center",
    gap: 4,
    borderWidth: 1,
    overflow: "hidden",
    position: "relative",
  },
  totalAccent: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    height: 2,
    opacity: 0.6,
  },
  totalLabel: {
    fontSize: 9,
    fontFamily: "PlusJakartaSans_600SemiBold",
    letterSpacing: 2.5,
  },
  totalAmount: {
    fontSize: 38,
    fontFamily: "PlusJakartaSans_700Bold",
    letterSpacing: -0.5,
  },
  totalAnnual: {
    fontSize: 12,
    fontFamily: "PlusJakartaSans_400Regular",
    letterSpacing: 0.5,
  },
  breakdown: {
    padding: 16,
    gap: 8,
  },
  infoCard: {
    marginHorizontal: 16,
    padding: 18,
    gap: 8,
    borderWidth: 1,
  },
  infoEyebrow: {
    fontSize: 9,
    fontFamily: "PlusJakartaSans_600SemiBold",
    letterSpacing: 2,
  },
  infoText: {
    fontSize: 13,
    fontFamily: "PlusJakartaSans_400Regular",
    lineHeight: 20,
  },
});
