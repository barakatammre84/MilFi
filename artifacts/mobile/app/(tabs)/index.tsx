import { Feather } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import AsyncStorage from "@react-native-async-storage/async-storage";
import React, { useCallback, useEffect, useState } from "react";
import {
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { LoadingScreen, ErrorState } from "@/components/LoadingScreen";
import { SectionHeader } from "@/components/SectionHeader";
import { BUDGET_CATEGORIES, getBasePay, getBAS, getBAH } from "@/constants/militaryData";
import { useBudget } from "@/context/BudgetContext";
import { useColors } from "@/hooks/useColors";

interface AccountRowProps {
  icon: keyof typeof Feather.glyphMap;
  iconBg: string;
  iconColor: string;
  label: string;
  amount: number;
  negative?: boolean;
  detail?: string;
  infoIcon?: boolean;
}

function AccountRow({ icon, iconBg, iconColor, label, amount, negative, detail, infoIcon }: AccountRowProps) {
  const colors = useColors();
  const [expanded, setExpanded] = useState(false);

  return (
    <TouchableOpacity
      style={[styles.accountRow, expanded && detail && { paddingBottom: 4 }]}
      onPress={() => detail && setExpanded(!expanded)}
      activeOpacity={detail ? 0.7 : 1}
      accessibilityLabel={`${label}, ${negative ? "-" : ""}$${Math.abs(amount).toLocaleString("en-US", { minimumFractionDigits: 0, maximumFractionDigits: 0 })}`}
      accessibilityRole={detail ? "button" : "text"}
      accessibilityHint={detail ? "Double tap to show details" : undefined}
      accessibilityState={detail ? { expanded } : undefined}
    >
      <View style={[styles.accountIcon, { backgroundColor: iconBg }]}>
        <Feather name={icon} size={16} color={iconColor} />
      </View>
      <Text style={[styles.accountLabel, { color: colors.foreground }]}>{label}</Text>
      <Text style={[styles.accountAmount, { color: negative ? colors.destructive : colors.foreground }]}>
        {negative ? "-" : ""}${Math.abs(amount).toLocaleString("en-US", { minimumFractionDigits: 0, maximumFractionDigits: 0 })}
      </Text>
      {infoIcon ? (
        <Feather name="info" size={14} color={colors.mutedForeground} style={{ marginLeft: 4 }} />
      ) : null}
      {detail ? (
        <Feather
          name={expanded ? "chevron-up" : "chevron-down"}
          size={14}
          color={colors.mutedForeground}
          style={{ marginLeft: 4 }}
        />
      ) : (
        <Feather name="chevron-down" size={14} color={colors.mutedForeground} style={{ marginLeft: 4 }} />
      )}
      {expanded && detail ? (
        <View style={styles.accountDetail}>
          <Text style={[styles.accountDetailText, { color: colors.mutedForeground }]}>{detail}</Text>
        </View>
      ) : null}
    </TouchableOpacity>
  );
}

interface SetupTaskProps {
  icon: keyof typeof Feather.glyphMap;
  title: string;
  description: string;
  completed: boolean;
  onPress: () => void;
}

function SetupTask({ icon, title, description, completed, onPress }: SetupTaskProps) {
  const colors = useColors();

  if (completed) return null;

  return (
    <TouchableOpacity
      style={[styles.setupTask, { borderColor: colors.gold + "30" }]}
      onPress={onPress}
      activeOpacity={0.7}
      accessibilityLabel={`${title}, ${description}`}
      accessibilityRole="button"
      accessibilityHint="Opens this setup step"
    >
      <View style={[styles.setupTaskIcon, { backgroundColor: colors.goldFaint }]}>
        <Feather name={icon} size={16} color={colors.gold} />
      </View>
      <View style={styles.setupTaskContent}>
        <Text style={[styles.setupTaskTitle, { color: colors.foreground }]}>{title}</Text>
        <Text style={[styles.setupTaskDesc, { color: colors.mutedForeground }]}>{description}</Text>
      </View>
      <Feather name="chevron-right" size={16} color={colors.mutedForeground} />
    </TouchableOpacity>
  );
}

const SETUP_KEYS = {
  dti: "@milfi_setup_dti",
  allotments: "@milfi_setup_allotments",
};

export default function DashboardScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { profile, expenses, subscriptions, isLoading, loadError, retryLoad } = useBudget();
  const router = useRouter();
  const [showCompleted, setShowCompleted] = useState(false);
  const [dtiVisited, setDtiVisited] = useState(false);
  const [allotmentsVisited, setAllotmentsVisited] = useState(false);
  const [lastRefresh, setLastRefresh] = useState<Date>(new Date());

  useEffect(() => {
    (async () => {
      try {
        const [dti, allot] = await Promise.all([
          AsyncStorage.getItem(SETUP_KEYS.dti),
          AsyncStorage.getItem(SETUP_KEYS.allotments),
        ]);
        if (dti === "true") setDtiVisited(true);
        if (allot === "true") setAllotmentsVisited(true);
      } catch {}
    })();
  }, []);

  const markSetupDone = useCallback(async (key: string, setter: (v: boolean) => void) => {
    setter(true);
    await AsyncStorage.setItem(key, "true");
  }, []);

  const handleRefresh = useCallback(() => {
    setLastRefresh(new Date());
  }, []);

  const basePay = profile ? getBasePay(profile.rank, profile.yearsOfService) : 0;
  const bas = profile ? getBAS(profile.rank) : 0;
  const bah = profile ? (getBAH(profile.location, profile.rank, profile.hasDependents) || 0) : 0;
  const totalIncome = basePay + bas + bah;

  const totalExpenses = expenses.reduce((sum, e) => sum + e.amount, 0);
  const activeSubTotal = subscriptions
    .filter((s) => s.isActive)
    .reduce((sum, s) => sum + (s.billingCycle === "monthly" ? s.amount : s.amount / 12), 0);
  const totalSpending = totalExpenses + activeSubTotal;
  const takeHome = totalIncome - totalSpending;

  const setupTasks = [
    { id: "profile", icon: "user" as const, title: "Set up your profile", desc: "Add your rank and duty station", done: !!profile, route: "/profile" },
    { id: "budget", icon: "pie-chart" as const, title: "Set up Budgeting", desc: "Take control of your spending", done: expenses.length > 0, route: "/(tabs)/budget" },
    { id: "subs", icon: "repeat" as const, title: "Track Subscriptions", desc: "Add your recurring bills", done: subscriptions.length > 0, route: "/(tabs)/recurring" },
    { id: "dti", icon: "percent" as const, title: "Check your DTI", desc: "Know your debt-to-income ratio", done: dtiVisited, route: "/dti-calculator" },
    { id: "allotments", icon: "list" as const, title: "Review Allotments", desc: "Audit your LES allotments", done: allotmentsVisited, route: "/allotments" },
  ];

  const completedCount = setupTasks.filter((t) => t.done).length;
  const totalTasks = setupTasks.length;
  const pendingTasks = setupTasks.filter((t) => !t.done);
  const completedTasks = setupTasks.filter((t) => t.done);
  const progressPct = totalTasks > 0 ? (completedCount / totalTasks) * 100 : 0;

  const refreshTimeStr = lastRefresh.toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" }).toLowerCase();
  const now = new Date();
  const dateStr = now.toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric" });

  const webTopPad = Platform.OS === "web" ? 67 : 0;

  if (isLoading) {
    return <LoadingScreen message="Loading your dashboard..." />;
  }

  if (loadError) {
    return <ErrorState message={loadError} onRetry={retryLoad} />;
  }

  return (
    <ScrollView
      style={[styles.container, { backgroundColor: colors.background }]}
      contentContainerStyle={{
        paddingBottom: Platform.OS === "web" ? 34 : insets.bottom + 100,
        paddingTop: webTopPad,
      }}
      showsVerticalScrollIndicator={false}
    >
      <View style={[styles.topBar, { borderBottomColor: colors.border, paddingTop: Platform.OS === "web" ? 16 : insets.top + 8 }]}>
        <TouchableOpacity
          style={[styles.settingsBtn, { backgroundColor: colors.surfaceUp }]}
          onPress={() => router.push("/settings")}
          accessibilityLabel="Settings"
          accessibilityRole="button"
          accessibilityHint="Opens app settings"
        >
          <Feather name="settings" size={18} color={colors.foreground} />
        </TouchableOpacity>
        <Text style={[styles.dateText, { color: colors.foreground }]}>{dateStr}</Text>
        <TouchableOpacity
          style={[styles.profileBtn, { backgroundColor: colors.gold }]}
          onPress={() => router.push("/profile")}
          accessibilityLabel="Profile"
          accessibilityRole="button"
          accessibilityHint="Opens your profile"
        >
          <Feather name="user" size={16} color={colors.background} />
        </TouchableOpacity>
      </View>

      <View style={styles.accountsSection}>
        <View style={styles.accountsHeader}>
          <Text style={[styles.accountsTitle, { color: colors.foreground }]}>ACCOUNTS</Text>
        </View>

        <View style={[styles.accountsCard, { backgroundColor: colors.card, borderColor: colors.border, borderRadius: colors.radius }]}>
          <AccountRow
            icon="dollar-sign"
            iconBg={colors.gold + "18"}
            iconColor={colors.gold}
            label="Base Pay"
            amount={basePay}
            detail={profile ? `${profile.rank} / ${profile.yearsOfService}+ years of service` : "Set up profile to calculate"}
          />
          <View style={[styles.accountDivider, { backgroundColor: colors.border }]} />
          <AccountRow
            icon="home"
            iconBg={colors.primary + "14"}
            iconColor={colors.primary}
            label="BAH"
            amount={bah}
            detail={profile ? `${profile.location} / ${profile.hasDependents ? "With" : "Without"} dependents` : "Set up profile to calculate"}
          />
          <View style={[styles.accountDivider, { backgroundColor: colors.border }]} />
          <AccountRow
            icon="shopping-bag"
            iconBg={colors.success + "14"}
            iconColor={colors.success}
            label="BAS"
            amount={bas}
            detail={profile ? (profile.rank.startsWith("E-") ? "Enlisted rate" : "Officer rate") : undefined}
          />
          <View style={[styles.accountDivider, { backgroundColor: colors.border }]} />
          <AccountRow
            icon="trending-up"
            iconBg={takeHome >= 0 ? colors.success + "14" : colors.destructive + "14"}
            iconColor={takeHome >= 0 ? colors.success : colors.destructive}
            label="Net Take-Home"
            amount={takeHome}
            negative={takeHome < 0}
            infoIcon
          />
          <View style={[styles.accountDivider, { backgroundColor: colors.border }]} />
          <AccountRow
            icon="repeat"
            iconBg={colors.warning + "14"}
            iconColor={colors.warning}
            label="Subscriptions"
            amount={activeSubTotal}
            negative={activeSubTotal > 0}
            detail={`${subscriptions.filter(s => s.isActive).length} active subscriptions`}
          />
        </View>

        <View style={styles.syncRow}>
          <Feather name="clock" size={12} color={colors.mutedForeground} />
          <Text style={[styles.syncText, { color: colors.mutedForeground }]}>
            Updated at {refreshTimeStr}
          </Text>
          <Text style={[styles.syncSep, { color: colors.mutedForeground }]}>|</Text>
          <TouchableOpacity
            onPress={handleRefresh}
            accessibilityLabel="Refresh data"
            accessibilityRole="button"
          >
            <Text style={[styles.syncLink, { color: colors.foreground }]}>Refresh</Text>
          </TouchableOpacity>
        </View>
      </View>

      {completedCount < totalTasks ? (
        <View style={styles.setupSection}>
          <View style={styles.setupHeader}>
            <Text style={[styles.setupHeaderLabel, { color: colors.mutedForeground }]}>
              COMPLETE SETUP ({completedCount}/{totalTasks})
            </Text>
            <View style={[styles.progressTrack, { backgroundColor: colors.border }]}>
              <View style={[styles.progressFill, { backgroundColor: colors.primary, width: `${progressPct}%` as any }]} />
            </View>
          </View>

          {pendingTasks.map((task) => (
            <SetupTask
              key={task.id}
              icon={task.icon}
              title={task.title}
              description={task.desc}
              completed={task.done}
              onPress={() => {
                if (task.id === "dti") markSetupDone(SETUP_KEYS.dti, setDtiVisited);
                if (task.id === "allotments") markSetupDone(SETUP_KEYS.allotments, setAllotmentsVisited);
                router.push(task.route as any);
              }}
            />
          ))}

          {completedCount > 0 ? (
            <TouchableOpacity
              style={[styles.completedHeader, { borderColor: colors.border }]}
              onPress={() => setShowCompleted(!showCompleted)}
              activeOpacity={0.7}
              accessibilityLabel="Completed tasks"
              accessibilityRole="button"
              accessibilityHint={showCompleted ? "Hides completed tasks" : "Shows completed tasks"}
              accessibilityState={{ expanded: showCompleted }}
            >
              <View style={[styles.completedCheck, { backgroundColor: colors.success + "18" }]}>
                <Feather name="check-circle" size={16} color={colors.success} />
              </View>
              <Text style={[styles.completedLabel, { color: colors.foreground }]}>
                Completed tasks
              </Text>
              <Feather
                name={showCompleted ? "chevron-up" : "chevron-down"}
                size={16}
                color={colors.mutedForeground}
              />
            </TouchableOpacity>
          ) : null}

          {showCompleted ? (
            <View style={styles.completedList}>
              {completedTasks.map((task) => (
                <View key={task.id} style={styles.completedRow}>
                  <Feather name="check" size={14} color={colors.success} />
                  <Text style={[styles.completedText, { color: colors.mutedForeground }]}>{task.title}</Text>
                </View>
              ))}
            </View>
          ) : null}
        </View>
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
          { label: "SCRA", icon: "shield" as const, route: "/scra-info" },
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
            accessibilityLabel={action.label}
            accessibilityRole="button"
            accessibilityHint={`Opens ${action.label}`}
          >
            <View style={[styles.actionIcon, { backgroundColor: colors.primary + "14" }]}>
              <Feather name={action.icon} size={17} color={colors.primary} />
            </View>
            <Text style={[styles.actionLabel, { color: colors.mutedForeground }]}>{action.label}</Text>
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
  topBar: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 16,
    paddingBottom: 14,
    borderBottomWidth: 1,
  },
  settingsBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: "center",
    justifyContent: "center",
  },
  dateText: {
    fontSize: 15,
    fontFamily: "Inter_600SemiBold",
    letterSpacing: 0.3,
  },
  profileBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: "center",
    justifyContent: "center",
  },
  accountsSection: {
    paddingTop: 16,
  },
  accountsHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 16,
    marginBottom: 10,
  },
  accountsTitle: {
    fontSize: 11,
    fontFamily: "Inter_600SemiBold",
    letterSpacing: 2,
  },
  accountsCard: {
    marginHorizontal: 16,
    borderWidth: 1,
    overflow: "hidden",
  },
  accountRow: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 14,
    paddingHorizontal: 16,
    gap: 12,
    flexWrap: "wrap",
  },
  accountIcon: {
    width: 36,
    height: 36,
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
  },
  accountLabel: {
    flex: 1,
    fontSize: 15,
    fontFamily: "Inter_500Medium",
  },
  accountAmount: {
    fontSize: 15,
    fontFamily: "Inter_600SemiBold",
    letterSpacing: 0.3,
  },
  accountDetail: {
    width: "100%",
    paddingLeft: 48,
    paddingTop: 4,
  },
  accountDetailText: {
    fontSize: 12,
    fontFamily: "Inter_400Regular",
    lineHeight: 16,
  },
  accountDivider: {
    height: 1,
    marginLeft: 64,
  },
  syncRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 10,
    gap: 6,
  },
  syncText: {
    fontSize: 11,
    fontFamily: "Inter_400Regular",
  },
  syncSep: {
    fontSize: 11,
  },
  syncLink: {
    fontSize: 11,
    fontFamily: "Inter_500Medium",
    textDecorationLine: "underline",
  },
  setupSection: {
    paddingHorizontal: 16,
    paddingTop: 8,
    paddingBottom: 8,
  },
  setupHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    marginBottom: 12,
  },
  setupHeaderLabel: {
    fontSize: 10,
    fontFamily: "Inter_600SemiBold",
    letterSpacing: 1.5,
    flexShrink: 0,
  },
  progressTrack: {
    flex: 1,
    height: 5,
    borderRadius: 3,
    overflow: "hidden",
  },
  progressFill: {
    height: "100%",
    borderRadius: 3,
  },
  setupTask: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 14,
    paddingHorizontal: 14,
    gap: 12,
    borderWidth: 1,
    borderStyle: "dashed",
    borderRadius: 10,
    marginBottom: 6,
  },
  setupTaskIcon: {
    width: 36,
    height: 36,
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
  },
  setupTaskContent: {
    flex: 1,
    gap: 2,
  },
  setupTaskTitle: {
    fontSize: 14,
    fontFamily: "Inter_600SemiBold",
  },
  setupTaskDesc: {
    fontSize: 12,
    fontFamily: "Inter_400Regular",
  },
  completedHeader: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 12,
    gap: 10,
    borderTopWidth: 1,
    marginTop: 4,
  },
  completedCheck: {
    width: 28,
    height: 28,
    borderRadius: 14,
    alignItems: "center",
    justifyContent: "center",
  },
  completedLabel: {
    flex: 1,
    fontSize: 14,
    fontFamily: "Inter_500Medium",
  },
  completedList: {
    paddingLeft: 38,
    gap: 8,
    paddingBottom: 8,
  },
  completedRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  completedText: {
    fontSize: 13,
    fontFamily: "Inter_400Regular",
    textDecorationLine: "line-through",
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
});
