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
import { useSafeAreaInsets } from "react-native-safe-area-context";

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
  const [balanceVisible, setBalanceVisible] = useState(true);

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

  const dollars = Math.floor(Math.abs(remaining));
  const cents = Math.abs(remaining % 1).toFixed(2).slice(1);

  return (
    <ScrollView
      style={[styles.container, { backgroundColor: colors.background }]}
      contentContainerStyle={{
        paddingBottom: Platform.OS === "web" ? 34 : insets.bottom + 90,
        paddingTop: webTopPad,
      }}
      showsVerticalScrollIndicator={false}
    >
      <View style={[styles.topBar, { backgroundColor: colors.surface, borderBottomColor: colors.border, paddingTop: Platform.OS === "web" ? 16 : insets.top + 8 }]}>
        <View style={styles.brandRow}>
          <View style={[styles.brandHex, { backgroundColor: colors.gold }]}>
            <Text style={[styles.brandHexText, { color: colors.background }]}>MF</Text>
          </View>
          <View>
            <Text style={[styles.brandName, { color: colors.foreground }]}>
              Mil<Text style={{ color: colors.gold }}>Fi</Text>
            </Text>
          </View>
        </View>
        <TouchableOpacity
          style={[styles.profileBtn, { backgroundColor: colors.primary }]}
          onPress={() => router.push("/profile")}
        >
          <Feather name="user" size={16} color={colors.primaryForeground} />
        </TouchableOpacity>
      </View>

      <View style={[styles.hero, { backgroundColor: colors.surfaceUp, borderBottomColor: colors.border }]}>
        <View style={[styles.heroAccent, { backgroundColor: colors.gold }]} />
        <Text style={[styles.heroEyebrow, { color: colors.mutedForeground }]}>
          {profile ? `${profile.rank} · MONTHLY TAKE-HOME` : "MONTHLY TAKE-HOME"}
        </Text>

        <TouchableOpacity
          style={styles.balanceRow}
          onPress={() => setBalanceVisible((v) => !v)}
          activeOpacity={0.7}
        >
          {balanceVisible ? (
            <View style={styles.balanceNumbers}>
              <Text style={[styles.balanceDollar, { color: colors.foreground }]}>
                {remaining < 0 ? "-" : ""}${dollars.toLocaleString()}
              </Text>
              <Text style={[styles.balanceCents, { color: colors.accent }]}>{cents}</Text>
            </View>
          ) : (
            <Text style={[styles.balanceDollar, { color: colors.foreground }]}>* * * *</Text>
          )}
          <Feather
            name={balanceVisible ? "eye" : "eye-off"}
            size={14}
            color={colors.mutedForeground}
            style={{ marginLeft: 8, marginBottom: 6 }}
          />
        </TouchableOpacity>

        {totalIncome > 0 && (
          <Text style={[styles.heroDelta, { color: colors.success }]}>
            +${totalIncome.toLocaleString()} gross this period
          </Text>
        )}

        <View style={[styles.heroDivider, { backgroundColor: colors.border }]} />

        <View style={styles.heroStats}>
          <View style={styles.heroStat}>
            <Text style={[styles.statLabel, { color: colors.mutedForeground }]}>INCOME</Text>
            <Text style={[styles.statVal, { color: colors.gold }]}>${totalIncome.toLocaleString()}</Text>
          </View>
          <View style={[styles.heroStatDivider, { backgroundColor: colors.border }]} />
          <View style={styles.heroStat}>
            <Text style={[styles.statLabel, { color: colors.mutedForeground }]}>SPENT</Text>
            <Text style={[styles.statVal, { color: colors.destructive }]}>${totalSpending.toFixed(0)}</Text>
          </View>
          <View style={[styles.heroStatDivider, { backgroundColor: colors.border }]} />
          <View style={styles.heroStat}>
            <Text style={[styles.statLabel, { color: colors.mutedForeground }]}>SUBS</Text>
            <Text style={[styles.statVal, { color: colors.foreground }]}>${activeSubTotal.toFixed(0)}</Text>
          </View>
        </View>
      </View>

      <View style={[styles.payStrip, { backgroundColor: colors.goldFaint, borderColor: colors.gold + "2E" }]}>
        <View>
          <Text style={[styles.payLabel, { color: colors.mutedForeground }]}>BASE PAY</Text>
          <Text style={[styles.payAmount, { color: colors.gold }]}>${basePay.toLocaleString()}</Text>
        </View>
        <View style={{ alignItems: "flex-end" }}>
          <Text style={[styles.payLabel, { color: colors.mutedForeground }]}>BAS</Text>
          <Text style={[styles.payAmount, { color: colors.gold }]}>${bas.toFixed(0)}</Text>
        </View>
      </View>

      {!profile ? (
        <TouchableOpacity
          style={[styles.setupCard, {
            backgroundColor: colors.goldFaint,
            borderRadius: colors.radius,
            borderColor: colors.gold + "30",
          }]}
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

      <SectionHeader title="QUICK ACTIONS" />
      <View style={styles.actionsGrid}>
        {[
          { label: "Pay Calc", icon: "dollar-sign" as const, route: "/(tabs)/pay" },
          { label: "Budget", icon: "pie-chart" as const, route: "/(tabs)/budget" },
          { label: "BAH", icon: "map-pin" as const, route: "/bah-lookup" },
          { label: "DTI", icon: "percent" as const, route: "/dti-calculator" },
          { label: "LES", icon: "file-text" as const, route: "/les-guide" },
          { label: "Allotments", icon: "list" as const, route: "/allotments" },
          { label: "Subs", icon: "repeat" as const, route: "/subscriptions" },
          { label: "Settings", icon: "settings" as const, route: "/settings" },
        ].map((action) => (
          <TouchableOpacity
            key={action.label}
            style={[styles.actionCell, {
              backgroundColor: colors.card,
              borderColor: colors.border,
              borderRadius: colors.radius,
            }]}
            onPress={() => router.push(action.route as any)}
            activeOpacity={0.7}
          >
            <View style={[styles.actionIcon, { backgroundColor: colors.primary + "14" }]}>
              <Feather name={action.icon} size={17} color={colors.primary} />
            </View>
            <Text style={[styles.actionLabel, { color: colors.mutedForeground }]}>{action.label}</Text>
          </TouchableOpacity>
        ))}
      </View>

      {topCategories.length > 0 ? (
        <>
          <SectionHeader title="TOP EXPENSES" actionLabel="See All" onAction={() => router.push("/(tabs)/budget")} />
          <View style={[styles.expenseCard, { backgroundColor: colors.card, borderColor: colors.border, borderRadius: colors.radius }]}>
            {topCategories.map((cat, i) => (
              <View
                key={cat.id}
                style={[
                  styles.expenseRow,
                  i < topCategories.length - 1 && { borderBottomWidth: 1, borderBottomColor: colors.border },
                ]}
              >
                <View style={[styles.expenseIcon, { backgroundColor: colors.primary + "12" }]}>
                  <Feather name={cat.icon} size={14} color={colors.primary} />
                </View>
                <Text style={[styles.expenseName, { color: colors.foreground }]}>{cat.label}</Text>
                <Text style={[styles.expenseAmt, { color: colors.accent }]}>${cat.total.toFixed(0)}</Text>
              </View>
            ))}
          </View>
        </>
      ) : null}

      <SectionHeader title="PAY BREAKDOWN" />
      <View style={styles.payCards}>
        <View style={[styles.payCard, { backgroundColor: colors.card, borderColor: colors.border, borderRadius: colors.radius }]}>
          <View style={[styles.payCardIcon, { backgroundColor: colors.primary + "14" }]}>
            <Feather name="dollar-sign" size={18} color={colors.primary} />
          </View>
          <View style={styles.payCardContent}>
            <Text style={[styles.payCardLabel, { color: colors.mutedForeground }]}>BASE PAY</Text>
            <Text style={[styles.payCardAmount, { color: colors.foreground }]}>
              ${basePay.toLocaleString("en-US", { minimumFractionDigits: 2 })}
            </Text>
            <Text style={[styles.payCardSub, { color: colors.mutedForeground }]}>
              {profile ? `${profile.rank} / ${profile.yearsOfService}+ yrs` : "Set profile"}
            </Text>
          </View>
        </View>
        <View style={[styles.payCard, { backgroundColor: colors.card, borderColor: colors.border, borderRadius: colors.radius }]}>
          <View style={[styles.payCardIcon, { backgroundColor: colors.success + "14" }]}>
            <Feather name="shopping-bag" size={18} color={colors.success} />
          </View>
          <View style={styles.payCardContent}>
            <Text style={[styles.payCardLabel, { color: colors.mutedForeground }]}>BAS</Text>
            <Text style={[styles.payCardAmount, { color: colors.foreground }]}>
              ${bas.toLocaleString("en-US", { minimumFractionDigits: 2 })}
            </Text>
            <Text style={[styles.payCardSub, { color: colors.mutedForeground }]}>
              Basic Allowance for Subsistence
            </Text>
          </View>
        </View>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  topBar: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 20,
    paddingBottom: 14,
    borderBottomWidth: 1,
  },
  brandRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  brandHex: {
    width: 32,
    height: 32,
    borderRadius: 8,
    alignItems: "center",
    justifyContent: "center",
  },
  brandHexText: {
    fontSize: 10,
    fontFamily: "Inter_700Bold",
    letterSpacing: 0.5,
  },
  brandName: {
    fontSize: 19,
    fontFamily: "Inter_700Bold",
    letterSpacing: 2,
  },
  profileBtn: {
    width: 34,
    height: 34,
    borderRadius: 17,
    alignItems: "center",
    justifyContent: "center",
  },
  hero: {
    padding: 24,
    paddingTop: 20,
    borderBottomWidth: 1,
    position: "relative",
    overflow: "hidden",
  },
  heroAccent: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    height: 2,
    opacity: 0.4,
  },
  heroEyebrow: {
    fontSize: 9,
    fontFamily: "Inter_500Medium",
    letterSpacing: 2.5,
    textTransform: "uppercase",
    marginBottom: 10,
  },
  balanceRow: {
    flexDirection: "row",
    alignItems: "flex-end",
    marginBottom: 6,
  },
  balanceNumbers: {
    flexDirection: "row",
    alignItems: "flex-end",
  },
  balanceDollar: {
    fontSize: 46,
    fontFamily: "Inter_700Bold",
    lineHeight: 50,
    letterSpacing: -1,
  },
  balanceCents: {
    fontSize: 22,
    fontFamily: "Inter_400Regular",
    paddingBottom: 4,
  },
  heroDelta: {
    fontSize: 10,
    fontFamily: "Inter_500Medium",
    letterSpacing: 1,
    marginBottom: 18,
  },
  heroDivider: {
    height: 1,
    marginBottom: 16,
  },
  heroStats: {
    flexDirection: "row",
    alignItems: "center",
  },
  heroStat: {
    flex: 1,
    alignItems: "center",
  },
  heroStatDivider: {
    width: 1,
    height: 28,
  },
  statLabel: {
    fontSize: 8,
    fontFamily: "Inter_600SemiBold",
    letterSpacing: 2,
    textTransform: "uppercase",
    marginBottom: 4,
  },
  statVal: {
    fontSize: 16,
    fontFamily: "Inter_700Bold",
  },
  payStrip: {
    marginHorizontal: 16,
    marginTop: 12,
    borderRadius: 8,
    borderWidth: 1,
    padding: 14,
    paddingHorizontal: 16,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  payLabel: {
    fontSize: 8,
    fontFamily: "Inter_600SemiBold",
    letterSpacing: 2,
    textTransform: "uppercase",
    marginBottom: 3,
  },
  payAmount: {
    fontSize: 18,
    fontFamily: "Inter_700Bold",
    letterSpacing: 0.5,
  },
  setupCard: {
    flexDirection: "row",
    alignItems: "center",
    marginHorizontal: 16,
    marginTop: 12,
    padding: 14,
    gap: 12,
    borderWidth: 1,
  },
  setupText: {
    flex: 1,
  },
  setupTitle: {
    fontSize: 14,
    fontFamily: "Inter_600SemiBold",
  },
  setupDesc: {
    fontSize: 12,
    fontFamily: "Inter_400Regular",
    marginTop: 2,
  },
  actionsGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    paddingHorizontal: 16,
    gap: 8,
  },
  actionCell: {
    width: "22.5%",
    borderWidth: 1,
    paddingVertical: 13,
    paddingHorizontal: 4,
    alignItems: "center",
    gap: 7,
  },
  actionIcon: {
    width: 34,
    height: 34,
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
  },
  actionLabel: {
    fontSize: 9,
    fontFamily: "Inter_500Medium",
    letterSpacing: 0.5,
    textTransform: "uppercase",
    textAlign: "center",
  },
  expenseCard: {
    marginHorizontal: 16,
    borderWidth: 1,
    overflow: "hidden",
  },
  expenseRow: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 12,
    paddingHorizontal: 14,
    gap: 10,
  },
  expenseIcon: {
    width: 28,
    height: 28,
    borderRadius: 7,
    alignItems: "center",
    justifyContent: "center",
  },
  expenseName: {
    flex: 1,
    fontSize: 13,
    fontFamily: "Inter_500Medium",
  },
  expenseAmt: {
    fontSize: 13,
    fontFamily: "Inter_600SemiBold",
  },
  payCards: {
    paddingHorizontal: 16,
    gap: 8,
  },
  payCard: {
    flexDirection: "row",
    alignItems: "center",
    padding: 14,
    gap: 14,
    borderWidth: 1,
  },
  payCardIcon: {
    width: 42,
    height: 42,
    borderRadius: 11,
    alignItems: "center",
    justifyContent: "center",
  },
  payCardContent: {
    flex: 1,
  },
  payCardLabel: {
    fontSize: 9,
    fontFamily: "Inter_600SemiBold",
    letterSpacing: 2,
    textTransform: "uppercase",
    marginBottom: 2,
  },
  payCardAmount: {
    fontSize: 20,
    fontFamily: "Inter_700Bold",
  },
  payCardSub: {
    fontSize: 11,
    fontFamily: "Inter_400Regular",
    marginTop: 2,
  },
});
