import { Feather } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import React from "react";
import {
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { PayGradeCard } from "@/components/PayGradeCard";
import { SectionHeader } from "@/components/SectionHeader";
import { BUDGET_CATEGORIES } from "@/constants/militaryData";
import { getBasePay, getBAS } from "@/constants/militaryData";
import { useBudget } from "@/context/BudgetContext";
import { useColors } from "@/hooks/useColors";

export default function DashboardScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { profile, expenses, subscriptions } = useBudget();
  const router = useRouter();

  const basePay = profile ? getBasePay(profile.rank, profile.yearsOfService) : 0;
  const bas = profile ? getBAS(profile.rank) : 0;
  const totalIncome = basePay + bas;

  const totalExpenses = expenses.reduce((sum, e) => sum + e.amount, 0);
  const activeSubTotal = subscriptions
    .filter((s) => s.isActive)
    .reduce((sum, s) => {
      return sum + (s.billingCycle === "monthly" ? s.amount : s.amount / 12);
    }, 0);
  const totalSpending = totalExpenses + activeSubTotal;
  const remaining = totalIncome - totalSpending;

  const topCategories = BUDGET_CATEGORIES.map((cat) => {
    const catTotal = expenses
      .filter((e) => e.category === cat.id)
      .reduce((sum, e) => sum + e.amount, 0);
    return { ...cat, total: catTotal };
  })
    .filter((c) => c.total > 0)
    .sort((a, b) => b.total - a.total)
    .slice(0, 4);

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
      <View style={[styles.header, { paddingTop: Platform.OS === "web" ? 16 : insets.top + 16 }]}>
        <View>
          <Text style={[styles.greeting, { color: colors.mutedForeground }]}>
            {profile ? `${profile.rank}` : "Welcome"}
          </Text>
          <Text style={[styles.headerTitle, { color: colors.foreground }]}>Financial Overview</Text>
        </View>
        <TouchableOpacity
          style={[styles.profileBtn, { backgroundColor: colors.primary }]}
          onPress={() => router.push("/profile")}
        >
          <Feather name="user" size={18} color={colors.primaryForeground} />
        </TouchableOpacity>
      </View>

      <View style={[styles.summaryCard, { backgroundColor: colors.primary, borderRadius: colors.radius * 1.5 }]}>
        <Text style={[styles.summaryLabel, { color: colors.primaryForeground + "CC" }]}>
          Monthly Take-Home
        </Text>
        <Text style={[styles.summaryAmount, { color: colors.primaryForeground }]}>
          ${remaining >= 0 ? remaining.toFixed(2) : `(${Math.abs(remaining).toFixed(2)})`}
        </Text>
        <View style={styles.summaryRow}>
          <View style={styles.summaryItem}>
            <Text style={[styles.summaryItemLabel, { color: colors.primaryForeground + "99" }]}>Income</Text>
            <Text style={[styles.summaryItemValue, { color: colors.primaryForeground }]}>
              ${totalIncome.toFixed(0)}
            </Text>
          </View>
          <View style={[styles.summaryDivider, { backgroundColor: colors.primaryForeground + "33" }]} />
          <View style={styles.summaryItem}>
            <Text style={[styles.summaryItemLabel, { color: colors.primaryForeground + "99" }]}>Spending</Text>
            <Text style={[styles.summaryItemValue, { color: colors.primaryForeground }]}>
              ${totalSpending.toFixed(0)}
            </Text>
          </View>
          <View style={[styles.summaryDivider, { backgroundColor: colors.primaryForeground + "33" }]} />
          <View style={styles.summaryItem}>
            <Text style={[styles.summaryItemLabel, { color: colors.primaryForeground + "99" }]}>Subs</Text>
            <Text style={[styles.summaryItemValue, { color: colors.primaryForeground }]}>
              ${activeSubTotal.toFixed(0)}
            </Text>
          </View>
        </View>
      </View>

      {!profile ? (
        <TouchableOpacity
          style={[styles.setupCard, { backgroundColor: colors.accent + "15", borderRadius: colors.radius, borderColor: colors.accent + "30" }]}
          onPress={() => router.push("/profile")}
          activeOpacity={0.7}
        >
          <Feather name="alert-circle" size={20} color={colors.accent} />
          <View style={styles.setupText}>
            <Text style={[styles.setupTitle, { color: colors.foreground }]}>Set up your profile</Text>
            <Text style={[styles.setupDesc, { color: colors.mutedForeground }]}>
              Add your rank and duty station to see your pay breakdown
            </Text>
          </View>
          <Feather name="chevron-right" size={18} color={colors.accent} />
        </TouchableOpacity>
      ) : null}

      <SectionHeader title="Pay Breakdown" />
      <View style={styles.payCards}>
        <PayGradeCard
          title="Base Pay"
          amount={basePay}
          subtitle={profile ? `${profile.rank} / ${profile.yearsOfService}+ yrs` : "Set profile"}
          icon="dollar-sign"
        />
        <PayGradeCard
          title="BAS"
          amount={bas}
          subtitle="Basic Allowance for Subsistence"
          icon="shopping-bag"
          accentColor={colors.success}
        />
      </View>

      {topCategories.length > 0 ? (
        <>
          <SectionHeader title="Top Expenses" actionLabel="See All" onAction={() => router.push("/(tabs)/budget")} />
          <View style={[styles.catCard, { backgroundColor: colors.card, borderRadius: colors.radius }]}>
            {topCategories.map((cat) => (
              <View key={cat.id} style={[styles.catRow, { borderBottomColor: colors.border }]}>
                <View style={[styles.catIcon, { backgroundColor: colors.primary + "12" }]}>
                  <Feather name={cat.icon} size={16} color={colors.primary} />
                </View>
                <Text style={[styles.catLabel, { color: colors.foreground }]}>{cat.label}</Text>
                <Text style={[styles.catAmount, { color: colors.foreground }]}>${cat.total.toFixed(0)}</Text>
              </View>
            ))}
          </View>
        </>
      ) : null}

      <SectionHeader title="Quick Actions" />
      <View style={styles.quickActions}>
        {[
          { label: "Pay Calc", icon: "dollar-sign" as const, route: "/(tabs)/pay" },
          { label: "Budget", icon: "pie-chart" as const, route: "/(tabs)/budget" },
          { label: "BAH Lookup", icon: "map-pin" as const, route: "/bah-lookup" },
          { label: "LES Guide", icon: "file-text" as const, route: "/les-guide" },
        ].map((action) => (
          <TouchableOpacity
            key={action.label}
            style={[styles.quickAction, { backgroundColor: colors.card, borderRadius: colors.radius }]}
            onPress={() => router.push(action.route as any)}
            activeOpacity={0.7}
          >
            <View style={[styles.quickIcon, { backgroundColor: colors.primary + "12" }]}>
              <Feather name={action.icon} size={20} color={colors.primary} />
            </View>
            <Text style={[styles.quickLabel, { color: colors.foreground }]}>{action.label}</Text>
          </TouchableOpacity>
        ))}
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
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 20,
    paddingBottom: 16,
  },
  greeting: {
    fontSize: 13,
    fontFamily: "Inter_500Medium",
    marginBottom: 2,
  },
  headerTitle: {
    fontSize: 24,
    fontFamily: "Inter_700Bold",
  },
  profileBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: "center",
    justifyContent: "center",
  },
  summaryCard: {
    marginHorizontal: 20,
    padding: 24,
    gap: 4,
  },
  summaryLabel: {
    fontSize: 13,
    fontFamily: "Inter_500Medium",
  },
  summaryAmount: {
    fontSize: 36,
    fontFamily: "Inter_700Bold",
    marginBottom: 16,
  },
  summaryRow: {
    flexDirection: "row",
    alignItems: "center",
  },
  summaryItem: {
    flex: 1,
    alignItems: "center",
    gap: 2,
  },
  summaryItemLabel: {
    fontSize: 11,
    fontFamily: "Inter_500Medium",
  },
  summaryItemValue: {
    fontSize: 16,
    fontFamily: "Inter_600SemiBold",
  },
  summaryDivider: {
    width: 1,
    height: 30,
  },
  setupCard: {
    flexDirection: "row",
    alignItems: "center",
    marginHorizontal: 20,
    marginTop: 16,
    padding: 16,
    gap: 12,
    borderWidth: 1,
  },
  setupText: {
    flex: 1,
  },
  setupTitle: {
    fontSize: 15,
    fontFamily: "Inter_600SemiBold",
  },
  setupDesc: {
    fontSize: 12,
    fontFamily: "Inter_400Regular",
    marginTop: 2,
  },
  payCards: {
    paddingHorizontal: 20,
    gap: 10,
  },
  catCard: {
    marginHorizontal: 20,
    overflow: "hidden",
  },
  catRow: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 13,
    paddingHorizontal: 16,
    borderBottomWidth: 1,
    gap: 12,
  },
  catIcon: {
    width: 32,
    height: 32,
    borderRadius: 8,
    alignItems: "center",
    justifyContent: "center",
  },
  catLabel: {
    flex: 1,
    fontSize: 14,
    fontFamily: "Inter_500Medium",
  },
  catAmount: {
    fontSize: 15,
    fontFamily: "Inter_600SemiBold",
  },
  quickActions: {
    flexDirection: "row",
    flexWrap: "wrap",
    paddingHorizontal: 20,
    gap: 10,
  },
  quickAction: {
    width: "47%",
    padding: 16,
    alignItems: "center",
    gap: 10,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 3,
    elevation: 1,
  },
  quickIcon: {
    width: 44,
    height: 44,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
  },
  quickLabel: {
    fontSize: 14,
    fontFamily: "Inter_600SemiBold",
  },
});
