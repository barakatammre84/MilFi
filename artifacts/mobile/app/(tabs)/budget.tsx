import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import React, { useState } from "react";
import {
  Alert,
  FlatList,
  Platform,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { glassSurface } from "@/components/Glass";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { AddExpenseModal } from "@/components/AddExpenseModal";
import { BudgetCategoryRow } from "@/components/BudgetCategoryRow";
import { LoadingScreen, ErrorState, EmptyState } from "@/components/LoadingScreen";
import { BUDGET_CATEGORIES } from "@/constants/militaryData";
import { useBudget } from "@/context/BudgetContext";
import { useColors } from "@/hooks/useColors";

export default function BudgetScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { expenses, addExpense, removeExpense, isLoading, loadError, retryLoad } = useBudget();
  const [showAddModal, setShowAddModal] = useState(false);
  const [view, setView] = useState<"categories" | "recent">("categories");

  if (isLoading) {
    return <LoadingScreen message="Loading budget..." />;
  }

  if (loadError) {
    return <ErrorState message={loadError} onRetry={retryLoad} />;
  }

  const totalExpenses = expenses.reduce((sum, e) => sum + e.amount, 0);

  const categoryTotals = BUDGET_CATEGORIES.map((cat) => {
    const total = expenses
      .filter((e) => e.category === cat.id)
      .reduce((sum, e) => sum + e.amount, 0);
    return { ...cat, total };
  }).filter((c) => c.total > 0);

  const handleDelete = (id: string, label: string) => {
    Alert.alert("Delete Expense", `Remove "${label}"?`, [
      { text: "Cancel", style: "cancel" },
      {
        text: "Delete",
        style: "destructive",
        onPress: () => {
          Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
          removeExpense(id);
        },
      },
    ]);
  };

  const webTopPad = Platform.OS === "web" ? 67 : 0;

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <View style={[styles.header, { borderBottomColor: colors.border, paddingTop: Platform.OS === "web" ? webTopPad + 16 : insets.top + 16 }]}>
        <View>
          <Text style={[styles.eyebrow, { color: colors.mutedForeground }]}>EXPENSE TRACKING</Text>
          <Text style={[styles.title, { color: colors.foreground }]}>Budget</Text>
        </View>
        <TouchableOpacity
          style={[styles.addBtn, { backgroundColor: colors.gold, borderRadius: colors.radius }]}
          onPress={() => setShowAddModal(true)}
          accessibilityLabel="Add expense"
          accessibilityRole="button"
          accessibilityHint="Opens form to add a new expense"
        >
          <Feather name="plus" size={18} color={colors.onAccent} />
        </TouchableOpacity>
      </View>

      <View style={[styles.totalStrip, { backgroundColor: colors.goldFaint, borderColor: colors.gold + "2E" }]}>
        <Text style={[styles.totalLabel, { color: colors.mutedForeground }]}>TOTAL EXPENSES</Text>
        <Text style={[styles.totalAmount, { color: colors.gold }]}>${totalExpenses.toFixed(2)}</Text>
      </View>

      <View style={styles.tabs}>
        {(["categories", "recent"] as const).map((tab) => (
          <TouchableOpacity
            key={tab}
            style={[
              styles.tab,
              {
                backgroundColor: view === tab ? colors.gold : colors.secondary,
                borderRadius: 6,
              },
            ]}
            onPress={() => setView(tab)}
            accessibilityLabel={tab === "categories" ? "View by category" : "View recent expenses"}
            accessibilityRole="tab"
            accessibilityState={{ selected: view === tab }}
          >
            <Text
              style={[
                styles.tabText,
                {
                  color: view === tab ? colors.onAccent : colors.mutedForeground,
                },
              ]}
            >
              {tab === "categories" ? "BY CATEGORY" : "RECENT"}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      {view === "categories" ? (
        <View style={[styles.catList, { ...glassSurface, backgroundColor: colors.card, borderColor: colors.border, borderRadius: colors.radius }]}>
          {categoryTotals.length === 0 ? (
            <EmptyState
              icon="pie-chart"
              title="Build your budget"
              description="Track where your money goes each month — start with rent, groceries, or that auto-pay you keep forgetting about."
              actionLabel="Add First Expense"
              actionIcon="plus"
              onAction={() => setShowAddModal(true)}
            />
          ) : (
            categoryTotals.map((cat) => (
              <BudgetCategoryRow
                key={cat.id}
                icon={cat.icon}
                label={cat.label}
                amount={cat.total}
                percentage={totalExpenses > 0 ? (cat.total / totalExpenses) * 100 : 0}
              />
            ))
          )}
        </View>
      ) : (
        <FlatList
          data={expenses}
          keyExtractor={(item) => item.id}
          scrollEnabled={expenses.length > 0}
          contentContainerStyle={styles.recentList}
          ListEmptyComponent={
            <EmptyState
              icon="clock"
              title="Nothing logged yet"
              description="Your recent transactions will show up here as soon as you add one."
              actionLabel="Add Expense"
              actionIcon="plus"
              onAction={() => setShowAddModal(true)}
            />
          }
          renderItem={({ item }) => {
            const cat = BUDGET_CATEGORIES.find((c) => c.id === item.category);
            return (
              <TouchableOpacity
                style={[styles.expenseRow, { ...glassSurface, backgroundColor: colors.card, borderColor: colors.border, borderRadius: colors.radius }]}
                onLongPress={() => handleDelete(item.id, item.label)}
                activeOpacity={0.7}
                accessibilityLabel={`${item.label}, ${cat?.label || "Other"}, $${item.amount.toFixed(2)}`}
                accessibilityRole="button"
                accessibilityHint="Long press to delete"
              >
                <View style={[styles.expIcon, { backgroundColor: colors.primary + "14" }]}>
                  <Feather name={cat?.icon || "more-horizontal"} size={14} color={colors.primary} />
                </View>
                <View style={styles.expInfo}>
                  <Text style={[styles.expLabel, { color: colors.foreground }]}>{item.label}</Text>
                  <Text style={[styles.expCat, { color: colors.mutedForeground }]}>
                    {cat?.label || "Other"}
                    {item.isRecurring ? " (recurring)" : ""}
                  </Text>
                </View>
                <Text style={[styles.expAmount, { color: colors.destructive }]}>
                  -${item.amount.toFixed(2)}
                </Text>
              </TouchableOpacity>
            );
          }}
        />
      )}

      <AddExpenseModal
        visible={showAddModal}
        onClose={() => setShowAddModal(false)}
        onAdd={addExpense}
      />
    </View>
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
    paddingHorizontal: 16,
    paddingBottom: 14,
    borderBottomWidth: 1,
  },
  eyebrow: {
    fontSize: 9,
    fontFamily: "PlusJakartaSans_500Medium",
    letterSpacing: 2.5,
    textTransform: "uppercase",
    marginBottom: 4,
  },
  title: {
    fontSize: 22,
    fontFamily: "PlusJakartaSans_700Bold",
    letterSpacing: 0.5,
  },
  addBtn: {
    width: 40,
    height: 40,
    alignItems: "center",
    justifyContent: "center",
  },
  totalStrip: {
    marginHorizontal: 16,
    marginTop: 12,
    borderRadius: 8,
    borderWidth: 1,
    padding: 14,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  totalLabel: {
    fontSize: 8,
    fontFamily: "PlusJakartaSans_600SemiBold",
    letterSpacing: 2,
  },
  totalAmount: {
    fontSize: 18,
    fontFamily: "PlusJakartaSans_700Bold",
    letterSpacing: 0.5,
  },
  tabs: {
    flexDirection: "row",
    paddingHorizontal: 16,
    gap: 8,
    marginTop: 14,
    marginBottom: 14,
  },
  tab: {
    paddingHorizontal: 14,
    paddingVertical: 8,
  },
  tabText: {
    fontSize: 9,
    fontFamily: "PlusJakartaSans_600SemiBold",
    letterSpacing: 1.5,
  },
  catList: {
    marginHorizontal: 16,
    borderWidth: 1,
    overflow: "hidden",
  },
  recentList: {
    paddingHorizontal: 16,
    gap: 8,
    paddingBottom: 100,
  },
  expenseRow: {
    flexDirection: "row",
    alignItems: "center",
    padding: 14,
    gap: 12,
    borderWidth: 1,
  },
  expIcon: {
    width: 32,
    height: 32,
    borderRadius: 8,
    alignItems: "center",
    justifyContent: "center",
  },
  expInfo: {
    flex: 1,
    gap: 2,
  },
  expLabel: {
    fontSize: 14,
    fontFamily: "PlusJakartaSans_500Medium",
  },
  expCat: {
    fontSize: 11,
    fontFamily: "PlusJakartaSans_400Regular",
  },
  expAmount: {
    fontSize: 15,
    fontFamily: "PlusJakartaSans_600SemiBold",
  },
});
