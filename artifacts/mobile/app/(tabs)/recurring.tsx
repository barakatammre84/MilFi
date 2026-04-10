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

import { AddSubscriptionModal } from "@/components/AddSubscriptionModal";
import { SubscriptionCard } from "@/components/SubscriptionCard";
import { useBudget } from "@/context/BudgetContext";
import { useColors } from "@/hooks/useColors";

export default function RecurringScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { subscriptions, addSubscription, removeSubscription, toggleSubscription } = useBudget();
  const [showAdd, setShowAdd] = useState(false);

  const monthlyTotal = subscriptions
    .filter((s) => s.isActive)
    .reduce((sum, s) => sum + (s.billingCycle === "monthly" ? s.amount : s.amount / 12), 0);

  const yearlyTotal = monthlyTotal * 12;
  const activeCount = subscriptions.filter((s) => s.isActive).length;

  const handleDelete = (id: string, name: string) => {
    Alert.alert("Remove Subscription", `Remove "${name}"?`, [
      { text: "Cancel", style: "cancel" },
      {
        text: "Remove",
        style: "destructive",
        onPress: () => {
          Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
          removeSubscription(id);
        },
      },
    ]);
  };

  const webTopPad = Platform.OS === "web" ? 67 : 0;

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <View style={[styles.header, { borderBottomColor: colors.border, paddingTop: Platform.OS === "web" ? webTopPad + 16 : insets.top + 16 }]}>
        <View style={styles.headerLeft}>
          <Text style={[styles.eyebrow, { color: colors.mutedForeground }]}>TRACKING</Text>
          <Text style={[styles.title, { color: colors.foreground }]}>Recurring</Text>
        </View>
        <TouchableOpacity
          style={[styles.addBtn, { backgroundColor: colors.gold, borderRadius: colors.radius }]}
          onPress={() => setShowAdd(true)}
          accessibilityLabel="Add subscription"
          accessibilityRole="button"
          accessibilityHint="Opens form to add a new subscription"
        >
          <Feather name="plus" size={20} color={colors.background} />
        </TouchableOpacity>
      </View>

      <View style={styles.summaryRow}>
        <View style={[styles.summaryCard, { backgroundColor: colors.gold, borderRadius: colors.radius }]}>
          <Text style={[styles.summaryLabel, { color: colors.background + "CC" }]}>Monthly</Text>
          <Text style={[styles.summaryValue, { color: colors.background }]}>
            ${monthlyTotal.toFixed(2)}
          </Text>
        </View>
        <View style={[styles.summaryCard, { backgroundColor: colors.surfaceUp, borderColor: colors.border, borderRadius: colors.radius }]}>
          <Text style={[styles.summaryLabel, { color: colors.mutedForeground }]}>Yearly</Text>
          <Text style={[styles.summaryValue, { color: colors.foreground }]}>
            ${yearlyTotal.toFixed(2)}
          </Text>
        </View>
        <View style={[styles.summaryCard, { backgroundColor: colors.surfaceUp, borderColor: colors.border, borderRadius: colors.radius }]}>
          <Text style={[styles.summaryLabel, { color: colors.mutedForeground }]}>Active</Text>
          <Text style={[styles.summaryValue, { color: colors.foreground }]}>
            {activeCount}
          </Text>
        </View>
      </View>

      <FlatList
        data={subscriptions}
        keyExtractor={(item) => item.id}
        scrollEnabled={subscriptions.length > 0}
        contentContainerStyle={[styles.list, { paddingBottom: insets.bottom + 100 }]}
        ListEmptyComponent={
          <View style={styles.empty}>
            <View style={[styles.emptyIcon, { backgroundColor: colors.goldFaint }]}>
              <Feather name="repeat" size={32} color={colors.gold} />
            </View>
            <Text style={[styles.emptyTitle, { color: colors.foreground }]}>No subscriptions yet</Text>
            <Text style={[styles.emptyText, { color: colors.mutedForeground }]}>
              Track your recurring bills and subscriptions.{"\n"}Tap + to add one.
            </Text>
          </View>
        }
        renderItem={({ item }) => (
          <SubscriptionCard
            name={item.name}
            amount={item.amount}
            billingCycle={item.billingCycle}
            isActive={item.isActive}
            onToggle={() => toggleSubscription(item.id)}
            onDelete={() => handleDelete(item.id, item.name)}
          />
        )}
      />

      <AddSubscriptionModal
        visible={showAdd}
        onClose={() => setShowAdd(false)}
        onAdd={addSubscription}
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
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 16,
    paddingBottom: 14,
    borderBottomWidth: 1,
  },
  headerLeft: {
    flex: 1,
  },
  eyebrow: {
    fontSize: 9,
    fontFamily: "Inter_500Medium",
    letterSpacing: 2.5,
    textTransform: "uppercase",
    marginBottom: 2,
  },
  title: {
    fontSize: 22,
    fontFamily: "Inter_700Bold",
    letterSpacing: 0.5,
  },
  addBtn: {
    width: 40,
    height: 40,
    alignItems: "center",
    justifyContent: "center",
  },
  summaryRow: {
    flexDirection: "row",
    paddingHorizontal: 16,
    paddingTop: 14,
    gap: 8,
  },
  summaryCard: {
    flex: 1,
    padding: 14,
    gap: 4,
    borderWidth: 1,
    borderColor: "transparent",
  },
  summaryLabel: {
    fontSize: 9,
    fontFamily: "Inter_500Medium",
    letterSpacing: 1.5,
    textTransform: "uppercase",
  },
  summaryValue: {
    fontSize: 18,
    fontFamily: "Inter_700Bold",
  },
  list: {
    padding: 16,
    gap: 8,
  },
  empty: {
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 48,
    gap: 10,
  },
  emptyIcon: {
    width: 64,
    height: 64,
    borderRadius: 20,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 8,
  },
  emptyTitle: {
    fontSize: 16,
    fontFamily: "Inter_600SemiBold",
  },
  emptyText: {
    fontSize: 13,
    fontFamily: "Inter_400Regular",
    textAlign: "center",
    lineHeight: 20,
  },
});
