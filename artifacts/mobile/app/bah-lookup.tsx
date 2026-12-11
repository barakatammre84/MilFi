import { Feather } from "@expo/vector-icons";
import { useRouter } from "expo-router";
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

import { PayGradeCard } from "@/components/PayGradeCard";
import { PickerSelect } from "@/components/PickerSelect";
import { ALL_RANKS, BAH_LOCATIONS, BAH_RATES, getBAH } from "@/constants/militaryData";
import { useBudget } from "@/context/BudgetContext";
import { useColors } from "@/hooks/useColors";

export default function BAHLookupScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { profile } = useBudget();

  const [location, setLocation] = useState(profile?.location || BAH_LOCATIONS[0]);
  const [rank, setRank] = useState(profile?.rank || "E-5");
  const [hasDep, setHasDep] = useState(profile?.hasDependents ?? false);

  const bahRate = getBAH(location, rank, hasDep);

  const locationItems = BAH_LOCATIONS.map((loc) => ({
    label: loc,
    value: loc,
  }));

  const availableRanks = BAH_RATES[location] ? Object.keys(BAH_RATES[location]) : [];
  const rankItems = ALL_RANKS
    .filter((r) => availableRanks.includes(r.code))
    .map((r) => ({
      label: `${r.code} - ${r.abbr}`,
      value: r.code,
    }));

  const webTopPad = Platform.OS === "web" ? 67 : 0;

  return (
    <ScrollView
      style={[styles.container, { backgroundColor: colors.background }]}
      contentContainerStyle={{
        paddingBottom: Platform.OS === "web" ? 34 : insets.bottom + 40,
        paddingTop: webTopPad,
      }}
      showsVerticalScrollIndicator={false}
    >
      <View style={[styles.header, { borderBottomColor: colors.border, paddingTop: Platform.OS === "web" ? 16 : insets.top + 16 }]}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
          <Feather name="arrow-left" size={22} color={colors.foreground} />
        </TouchableOpacity>
        <View style={styles.headerCenter}>
          <Text style={[styles.eyebrow, { color: colors.mutedForeground }]}>HOUSING ALLOWANCE</Text>
          <Text style={[styles.title, { color: colors.foreground }]}>BAH Lookup</Text>
        </View>
        <View style={styles.spacer} />
      </View>

      <View style={[styles.card, { ...glassSurface, backgroundColor: colors.card, borderColor: colors.border, borderRadius: colors.radius }]}>
        <PickerSelect
          label="Duty Station"
          value={location}
          items={locationItems}
          onValueChange={(val) => {
            setLocation(val);
            const newRanks = BAH_RATES[val] ? Object.keys(BAH_RATES[val]) : [];
            if (!newRanks.includes(rank) && newRanks.length > 0) {
              setRank(newRanks[0]);
            }
          }}
        />
        <PickerSelect
          label="Pay Grade"
          value={rank}
          items={rankItems}
          onValueChange={setRank}
        />
        <TouchableOpacity
          style={styles.depToggle}
          onPress={() => setHasDep(!hasDep)}
          activeOpacity={0.7}
        >
          <Text style={[styles.depLabel, { color: colors.foreground }]}>With Dependents</Text>
          <View
            style={[
              styles.toggle,
              { backgroundColor: hasDep ? colors.primary : colors.muted },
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

      {bahRate !== null ? (
        <View style={styles.result}>
          <PayGradeCard
            title="BAH Rate"
            amount={bahRate}
            subtitle={`${location} / ${rank} / ${hasDep ? "With" : "Without"} dependents`}
            icon="home"
            accentColor={colors.accent}
          />
          <PayGradeCard
            title="Annual BAH"
            amount={bahRate * 12}
            subtitle="Estimated yearly allowance"
            icon="calendar"
            accentColor={colors.success}
          />
        </View>
      ) : (
        <View style={styles.noData}>
          <Feather name="alert-circle" size={32} color={colors.mutedForeground} />
          <Text style={[styles.noDataText, { color: colors.mutedForeground }]}>
            BAH data not available for this rank/location combination.
          </Text>
        </View>
      )}

      <View style={[styles.infoCard, { ...glassSurface, backgroundColor: colors.card, borderColor: colors.border, borderRadius: colors.radius }]}>
        <Text style={[styles.infoTitle, { color: colors.foreground }]}>About BAH</Text>
        <Text style={[styles.infoText, { color: colors.mutedForeground }]}>
          Basic Allowance for Housing (BAH) is a U.S. military benefit that offsets housing costs for service members. Rates are based on local civilian housing costs, pay grade, and dependency status. BAH is non-taxable income.
        </Text>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 16,
    paddingBottom: 14,
    borderBottomWidth: 1,
    gap: 12,
  },
  backBtn: {
    width: 40,
    height: 40,
    alignItems: "center",
    justifyContent: "center",
  },
  headerCenter: {
    flex: 1,
  },
  eyebrow: {
    fontSize: 9,
    fontFamily: "PlusJakartaSans_500Medium",
    letterSpacing: 2.5,
    textTransform: "uppercase",
    marginBottom: 2,
  },
  title: {
    fontSize: 22,
    fontFamily: "PlusJakartaSans_700Bold",
    letterSpacing: 0.5,
  },
  spacer: {
    width: 40,
  },
  card: {
    marginHorizontal: 16,
    marginTop: 16,
    padding: 18,
    gap: 18,
    borderWidth: 1,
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
  result: {
    padding: 20,
    gap: 10,
  },
  noData: {
    alignItems: "center",
    paddingVertical: 32,
    gap: 12,
    paddingHorizontal: 40,
  },
  noDataText: {
    fontSize: 14,
    fontFamily: "PlusJakartaSans_500Medium",
    textAlign: "center",
  },
  infoCard: {
    marginHorizontal: 16,
    padding: 16,
    gap: 8,
    borderWidth: 1,
  },
  infoTitle: {
    fontSize: 16,
    fontFamily: "PlusJakartaSans_600SemiBold",
  },
  infoText: {
    fontSize: 14,
    fontFamily: "PlusJakartaSans_400Regular",
    lineHeight: 22,
  },
});
