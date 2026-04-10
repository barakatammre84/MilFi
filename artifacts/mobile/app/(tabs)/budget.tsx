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
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { AddExpenseModal } from "@/components/AddExpenseModal";
import { BudgetCategoryRow } from "@/components/BudgetCategoryRow";
import { BUDGET_CATEGORIES } from "@/constants/militaryData";
import { useBudget } from "@/context/BudgetContext";
import { useColors } from "@/hooks/useColors";

export default function BudgetScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { expenses, addExpense, removeExpense } = useBudget();
  const [showAddModal, setShowAddModal] = useState(false);
  const [view, setView] = useState<"categories" | "recent">("categories");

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
      <View style={[styles.header, { paddingTop: Platform.OS === "web" ? webTopPad + 16 : insets.top + 16 }]}>
        <View>
          <Text style={[styles.title, { color: colors.foreground }]}>Budget</Text>
          <Text style={[styles.totalText, { color: colors.mutedForeground }]}>
            Total: ${totalExpenses.toFixed(2)}
          </Text>
        </View>
        <TouchableOpacity
          style={[styles.addBtn, { backgroundColor: colors.primary, borderRadius: colors.radius }]}
          onPress={() => setShowAddModal(true)}
        >
          <Feather name="plus" size={20} color={colors.primaryForeground} />
        </TouchableOpacity>
      </View>

      <View style={styles.tabs}>
        {(["categories", "recent"] as const).map((tab) => (
          <TouchableOpacity
            key={tab}
            style={[
              styles.tab,
              {
                backgroundColor: view === tab ? colors.primary : colors.secondary,
                borderRadius: colors.radius,
              },
            ]}
            onPress={() => setView(tab)}
          >
            <Text
              style={[
                styles.tabText,
                {
                  color: view === tab ? colors.primaryForeground : colors.secondaryForeground,
                },
              ]}
            >
              {tab === "categories" ? "By Category" : "Recent"}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      {view === "categories" ? (
        <View style={[styles.catList, { backgroundColor: colors.card, borderRadius: colors.radius }]}>
          {categoryTotals.length === 0 ? (
            <View style={styles.empty}>
              <Feather name="inbox" size={40} color={colors.mutedForeground} />
              <Text style={[styles.emptyText, { color: colors.mutedForeground }]}>
                No expenses yet. Tap + to add one.
              </Text>
            </View>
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
            <View style={styles.empty}>
              <Feather name="inbox" size={40} color={colors.mutedForeground} />
              <Text style={[styles.emptyText, { color: colors.mutedForeground }]}>
                No expenses recorded yet.
              </Text>
            </View>
          }
          renderItem={({ item }) => {
            const cat = BUDGET_CATEGORIES.find((c) => c.id === item.category);
            return (
              <TouchableOpacity
                style={[styles.expenseRow, { backgroundColor: colors.card, borderRadius: colors.radius }]}
                onLongPress={() => handleDelete(item.id, item.label)}
                activeOpacity={0.7}
              >
                <View style={[styles.expIcon, { backgroundColor: colors.primary + "12" }]}>
                  <Feather name={cat?.icon || "more-horizontal"} size={16} color={colors.primary} />
                </View>
                <View style={styles.expInfo}>
                  <Text style={[styles.expLabel, { color: colors.foreground }]}>{item.label}</Text>
                  <Text style={[styles.expCat, { color: colors.mutedForeground }]}>
                    {cat?.label || "Other"}
                    {item.isRecurring ? " (recurring)" : ""}
                  </Text>
                </View>
                <Text style={[styles.expAmount, { color: colors.foreground }]}>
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
    paddingHorizontal: 20,
    paddingBottom: 12,
  },
  title: {
    fontSize: 24,
    fontFamily: "Inter_700Bold",
  },
  totalText: {
    fontSize: 14,
    fontFamily: "Inter_500Medium",
    marginTop: 2,
  },
  addBtn: {
    width: 44,
    height: 44,
    alignItems: "center",
    justifyContent: "center",
  },
  tabs: {
    flexDirection: "row",
    paddingHorizontal: 20,
    gap: 10,
    marginBottom: 16,
  },
  tab: {
    paddingHorizontal: 16,
    paddingVertical: 10,
  },
  tabText: {
    fontSize: 14,
    fontFamily: "Inter_600SemiBold",
  },
  catList: {
    marginHorizontal: 20,
    overflow: "hidden",
  },
  recentList: {
    paddingHorizontal: 20,
    gap: 8,
    paddingBottom: 100,
  },
  empty: {
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 48,
    gap: 12,
  },
  emptyText: {
    fontSize: 14,
    fontFamily: "Inter_500Medium",
    textAlign: "center",
  },
  expenseRow: {
    flexDirection: "row",
    alignItems: "center",
    padding: 14,
    gap: 12,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.04,
    shadowRadius: 2,
    elevation: 1,
  },
  expIcon: {
    width: 36,
    height: 36,
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
  },
  expInfo: {
    flex: 1,
    gap: 2,
  },
  expLabel: {
    fontSize: 15,
    fontFamily: "Inter_500Medium",
  },
  expCat: {
    fontSize: 12,
    fontFamily: "Inter_400Regular",
  },
  expAmount: {
    fontSize: 16,
    fontFamily: "Inter_600SemiBold",
  },
});
