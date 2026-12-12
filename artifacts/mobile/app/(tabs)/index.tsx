import { Feather } from "@expo/vector-icons";
import { useFocusEffect, useRouter } from "expo-router";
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
import { glassSurface } from "@/components/Glass";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { CustomizeDashboardModal, type DashboardCardConfig } from "@/components/CustomizeDashboardModal";
import { LoadingScreen, ErrorState } from "@/components/LoadingScreen";
import { SafeToSpendCard } from "@/components/SafeToSpendCard";
import { loadMoneySetup } from "@/lib/moneySetupStore";
import type { MoneySetup } from "@workspace/shared";
import { SectionHeader } from "@/components/SectionHeader";
import { BUDGET_CATEGORIES, getBasePay, getBAS, getBAH } from "@/constants/militaryData";
import { isMilitaryRole } from "@workspace/shared";
import { EntryCard, MilitaryEntryCard } from "@/components/MilitaryEntryCard";
import { useBudget } from "@/context/BudgetContext";
import { useColors } from "@/hooks/useColors";

const DASHBOARD_PREFS_KEY = "@milfi_dashboard_prefs";

const DEFAULT_CARD_PREFS: Record<string, boolean> = {
  accounts: true,
  syncRow: true,
  completeSetup: true,
  quickActions: true,
  payBreakdown: true,
  topExpenses: true,
};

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
  const [cardPrefs, setCardPrefs] = useState<Record<string, boolean>>(DEFAULT_CARD_PREFS);
  const [showCustomize, setShowCustomize] = useState(false);
  const [moneySetup, setMoneySetup] = useState<MoneySetup | null>(null);

  // Re-read the person's numbers whenever the dashboard comes back into view
  // (e.g. after saving them on the setup screen).
  useFocusEffect(
    useCallback(() => {
      loadMoneySetup().then(setMoneySetup);
    }, []),
  );

  useEffect(() => {
    (async () => {
      try {
        const [dti, allot, prefs] = await Promise.all([
          AsyncStorage.getItem(SETUP_KEYS.dti),
          AsyncStorage.getItem(SETUP_KEYS.allotments),
          AsyncStorage.getItem(DASHBOARD_PREFS_KEY),
        ]);
        if (dti === "true") setDtiVisited(true);
        if (allot === "true") setAllotmentsVisited(true);
        if (prefs) {
          try {
            const parsed = JSON.parse(prefs);
            if (parsed && typeof parsed === "object" && !Array.isArray(parsed)) {
              setCardPrefs({ ...DEFAULT_CARD_PREFS, ...parsed });
            } else {
              AsyncStorage.removeItem(DASHBOARD_PREFS_KEY).catch(() => {});
            }
          } catch {
            AsyncStorage.removeItem(DASHBOARD_PREFS_KEY).catch(() => {});
          }
        }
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

  const prefsWriteRef = React.useRef<NodeJS.Timeout | null>(null);
  const latestPrefsRef = React.useRef(cardPrefs);

  const handleToggleCard = useCallback((id: string) => {
    setCardPrefs((prev) => {
      const updated = { ...prev, [id]: !prev[id] };
      latestPrefsRef.current = updated;
      if (prefsWriteRef.current) clearTimeout(prefsWriteRef.current);
      prefsWriteRef.current = setTimeout(() => {
        AsyncStorage.setItem(DASHBOARD_PREFS_KEY, JSON.stringify(latestPrefsRef.current)).catch(() => {});
      }, 300);
      return updated;
    });
  }, []);

  const hasMilitaryProfile =
    !!profile && isMilitaryRole(profile.role ?? "service_member") && !!profile.rank;
  const basePay = hasMilitaryProfile ? getBasePay(profile!.rank, profile!.yearsOfService) : 0;
  const bas = hasMilitaryProfile ? getBAS(profile!.rank) : 0;
  const bah = hasMilitaryProfile ? (getBAH(profile!.location, profile!.rank, profile!.hasDependents) || 0) : 0;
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

  const topCategories = BUDGET_CATEGORIES.map((cat) => {
    const catTotal = expenses
      .filter((e) => e.category === cat.id)
      .reduce((sum, e) => sum + e.amount, 0);
    return { ...cat, total: catTotal };
  })
    .filter((c) => c.total > 0)
    .sort((a, b) => b.total - a.total)
    .slice(0, 4);

  const customizeCards: DashboardCardConfig[] = [
    { id: "accounts", label: "Accounts", section: "insights", enabled: cardPrefs.accounts },
    { id: "syncRow", label: "Sync Status", section: "insights", enabled: cardPrefs.syncRow },
    { id: "payBreakdown", label: "Pay Breakdown", section: "insights", enabled: cardPrefs.payBreakdown },
    { id: "completeSetup", label: "Complete Setup", section: "cards", enabled: cardPrefs.completeSetup },
    { id: "quickActions", label: "Quick Actions", section: "cards", enabled: cardPrefs.quickActions },
    { id: "topExpenses", label: "Top Expenses", section: "cards", enabled: cardPrefs.topExpenses },
  ];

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
    <View style={{ flex: 1, backgroundColor: colors.background }}>
    <ScrollView
      style={[styles.container, { backgroundColor: "transparent" }]}
      contentContainerStyle={{
        paddingBottom: Platform.OS === "web" ? 120 : insets.bottom + 110,
        paddingTop: webTopPad,
      }}
      showsVerticalScrollIndicator={false}
    >
      <View style={[styles.topBar, { borderBottomColor: "transparent", paddingTop: Platform.OS === "web" ? 16 : insets.top + 8 }]}>
        <TouchableOpacity
          style={[styles.settingsBtn, { backgroundColor: "rgba(255,255,255,0.7)" }]}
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
          <Feather name="user" size={16} color={colors.onAccent} />
        </TouchableOpacity>
      </View>

      <SafeToSpendCard
        setup={moneySetup}
        onEditNumbers={() => router.push("/money-setup")}
        onConnectBank={() => router.push("/connected-accounts")}
      />

      <EntryCard
        onPress={() => router.push("/your-money-your-vote")}
        icon="flag"
        title="Your Money, Your Vote"
        body="Where this paycheck's taxes go, and bills that could hit your wallet"
      />

      {profile?.role !== "civilian" && (
        <MilitaryEntryCard onPress={() => router.push("/military")} />
      )}

      {cardPrefs.accounts && (
        <View style={styles.accountsSection}>
          <View style={styles.accountsHeader}>
            <Text style={[styles.accountsTitle, { color: colors.foreground }]}>ACCOUNTS</Text>
          </View>

          <View style={[styles.accountsCard, { ...glassSurface, backgroundColor: colors.card, borderColor: colors.border, borderRadius: colors.radius }]}>
            <AccountRow
              icon="dollar-sign"
              iconBg={colors.gold + "18"}
              iconColor={colors.gold}
              label="Base Pay"
              amount={basePay}
              detail={hasMilitaryProfile ? `${profile!.rank} / ${profile!.yearsOfService}+ years of service` : "Set up profile to calculate"}
            />
            <View style={[styles.accountDivider, { backgroundColor: colors.border }]} />
            <AccountRow
              icon="home"
              iconBg={colors.primary + "14"}
              iconColor={colors.primary}
              label="BAH"
              amount={bah}
              detail={hasMilitaryProfile ? `${profile!.location} / ${profile!.hasDependents ? "With" : "Without"} dependents` : "Set up profile to calculate"}
            />
            <View style={[styles.accountDivider, { backgroundColor: colors.border }]} />
            <AccountRow
              icon="shopping-bag"
              iconBg={colors.success + "14"}
              iconColor={colors.success}
              label="BAS"
              amount={bas}
              detail={hasMilitaryProfile ? (profile!.rank.startsWith("E-") ? "Enlisted rate" : "Officer rate") : undefined}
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
        </View>
      )}

      {cardPrefs.syncRow && (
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
      )}

      {cardPrefs.payBreakdown && totalIncome > 0 && (
        <>
          <SectionHeader title="PAY BREAKDOWN" />
          <View style={[styles.payStripRow, { marginHorizontal: 16 }]}>
            <View style={[styles.payStripCard, { backgroundColor: colors.goldFaint, borderColor: colors.gold + "2E", borderRadius: colors.radius }]}>
              <Text style={[styles.payStripLabel, { color: colors.mutedForeground }]}>GROSS INCOME</Text>
              <Text style={[styles.payStripAmount, { color: colors.gold }]}>${totalIncome.toLocaleString()}</Text>
            </View>
            <View style={[styles.payStripCard, { ...glassSurface, backgroundColor: colors.card, borderColor: colors.border, borderRadius: colors.radius }]}>
              <Text style={[styles.payStripLabel, { color: colors.mutedForeground }]}>SPENDING</Text>
              <Text style={[styles.payStripAmount, { color: colors.destructive }]}>${totalSpending.toFixed(0)}</Text>
            </View>
          </View>
        </>
      )}

      {cardPrefs.completeSetup && completedCount < totalTasks ? (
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

      {cardPrefs.topExpenses && topCategories.length > 0 ? (
        <>
          <SectionHeader title="TOP EXPENSES" actionLabel="See All" onAction={() => router.push("/(tabs)/budget")} />
          <View style={[styles.expenseCard, { ...glassSurface, backgroundColor: colors.card, borderColor: colors.border, borderRadius: colors.radius }]}>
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

      {cardPrefs.quickActions && (
        <>
          <SectionHeader title="QUICK ACTIONS" />
          <View style={styles.actionsGrid}>
            {[
              { label: "Pay Calc", icon: "dollar-sign" as const, route: "/(tabs)/pay" },
              { label: "Budget", icon: "pie-chart" as const, route: "/(tabs)/budget" },
              { label: "BAH", icon: "map-pin" as const, route: "/bah-lookup" },
              { label: "DTI", icon: "percent" as const, route: "/dti-calculator" },
              { label: "LES", icon: "file-text" as const, route: "/les-guide" },
              { label: "Allotments", icon: "list" as const, route: "/allotments" },
              { label: "Accounts", icon: "link" as const, route: "/connected-accounts" as any },
              { label: "Settings", icon: "settings" as const, route: "/settings" },
            ].map((action) => (
              <TouchableOpacity
                key={action.label}
                style={[styles.actionCell, {
                  ...glassSurface, backgroundColor: colors.card,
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
        </>
      )}

      <TouchableOpacity
        style={[styles.customizeBtn, { borderColor: colors.border, borderRadius: colors.radius }]}
        onPress={() => setShowCustomize(true)}
        activeOpacity={0.7}
        accessibilityLabel="Customize Dashboard"
        accessibilityRole="button"
        accessibilityHint="Opens dashboard customization options"
      >
        <Feather name="sliders" size={16} color={colors.mutedForeground} />
        <Text style={[styles.customizeBtnText, { color: colors.mutedForeground }]}>Customize Dashboard</Text>
      </TouchableOpacity>

      <CustomizeDashboardModal
        visible={showCustomize}
        onClose={() => setShowCustomize(false)}
        cards={customizeCards}
        onToggle={handleToggleCard}
      />
    </ScrollView>
    </View>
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
    fontFamily: "PlusJakartaSans_600SemiBold",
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
    fontFamily: "PlusJakartaSans_600SemiBold",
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
    fontFamily: "PlusJakartaSans_500Medium",
  },
  accountAmount: {
    fontSize: 15,
    fontFamily: "PlusJakartaSans_600SemiBold",
    letterSpacing: 0.3,
  },
  accountDetail: {
    width: "100%",
    paddingLeft: 48,
    paddingTop: 4,
  },
  accountDetailText: {
    fontSize: 12,
    fontFamily: "PlusJakartaSans_400Regular",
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
    fontFamily: "PlusJakartaSans_400Regular",
  },
  syncSep: {
    fontSize: 11,
  },
  syncLink: {
    fontSize: 11,
    fontFamily: "PlusJakartaSans_500Medium",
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
    fontFamily: "PlusJakartaSans_600SemiBold",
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
    fontFamily: "PlusJakartaSans_600SemiBold",
  },
  setupTaskDesc: {
    fontSize: 12,
    fontFamily: "PlusJakartaSans_400Regular",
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
    fontFamily: "PlusJakartaSans_500Medium",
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
    fontFamily: "PlusJakartaSans_400Regular",
    textDecorationLine: "line-through",
  },
  payStripRow: {
    flexDirection: "row",
    gap: 10,
  },
  payStripCard: {
    flex: 1,
    borderWidth: 1,
    paddingVertical: 14,
    paddingHorizontal: 14,
    gap: 4,
  },
  payStripLabel: {
    fontSize: 9,
    fontFamily: "PlusJakartaSans_600SemiBold",
    letterSpacing: 1.5,
  },
  payStripAmount: {
    fontSize: 20,
    fontFamily: "PlusJakartaSans_700Bold",
    letterSpacing: 0.3,
  },
  expenseCard: {
    marginHorizontal: 16,
    borderWidth: 1,
    overflow: "hidden",
  },
  expenseRow: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 13,
    paddingHorizontal: 14,
    gap: 12,
  },
  expenseIcon: {
    width: 30,
    height: 30,
    borderRadius: 8,
    alignItems: "center",
    justifyContent: "center",
  },
  expenseName: {
    flex: 1,
    fontSize: 14,
    fontFamily: "PlusJakartaSans_500Medium",
  },
  expenseAmt: {
    fontSize: 14,
    fontFamily: "PlusJakartaSans_600SemiBold",
  },
  customizeBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    marginHorizontal: 16,
    marginTop: 24,
    marginBottom: 8,
    paddingVertical: 14,
    borderWidth: 1,
    borderStyle: "dashed",
  },
  customizeBtnText: {
    fontSize: 14,
    fontFamily: "PlusJakartaSans_500Medium",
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
    fontFamily: "PlusJakartaSans_500Medium",
    letterSpacing: 0.5,
    textTransform: "uppercase",
    textAlign: "center",
  },
});
