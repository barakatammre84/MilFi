import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { useRouter } from "expo-router";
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

export default function SubscriptionsScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { subscriptions, addSubscription, removeSubscription, toggleSubscription } = useBudget();
  const [showAdd, setShowAdd] = useState(false);

  const monthlyTotal = subscriptions
    .filter((s) => s.isActive)
    .reduce((sum, s) => sum + (s.billingCycle === "monthly" ? s.amount : s.amount / 12), 0);

  const yearlyTotal = monthlyTotal * 12;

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
        <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
          <Feather name="arrow-left" size={22} color={colors.foreground} />
        </TouchableOpacity>
        <View style={styles.headerCenter}>
          <Text style={[styles.eyebrow, { color: colors.mutedForeground }]}>TRACKING</Text>
          <Text style={[styles.title, { color: colors.foreground }]}>Subscriptions</Text>
        </View>
        <TouchableOpacity
          style={[styles.addBtn, { backgroundColor: colors.gold, borderRadius: colors.radius }]}
          onPress={() => setShowAdd(true)}
        >
          <Feather name="plus" size={20} color={colors.onAccent} />
        </TouchableOpacity>
      </View>

      <View style={[styles.summaryRow, { marginHorizontal: 20, gap: 10 }]}>
        <View style={[styles.summaryCard, { backgroundColor: colors.primary, borderRadius: colors.radius }]}>
          <Text style={[styles.summaryLabel, { color: colors.primaryForeground + "CC" }]}>Monthly</Text>
          <Text style={[styles.summaryValue, { color: colors.primaryForeground }]}>
            ${monthlyTotal.toFixed(2)}
          </Text>
        </View>
        <View style={[styles.summaryCard, { backgroundColor: colors.accent, borderRadius: colors.radius }]}>
          <Text style={[styles.summaryLabel, { color: colors.accentForeground + "CC" }]}>Yearly</Text>
          <Text style={[styles.summaryValue, { color: colors.accentForeground }]}>
            ${yearlyTotal.toFixed(2)}
          </Text>
        </View>
      </View>

      <FlatList
        data={subscriptions}
        keyExtractor={(item) => item.id}
        scrollEnabled={subscriptions.length > 0}
        contentContainerStyle={[styles.list, { paddingBottom: insets.bottom + 20 }]}
        ListEmptyComponent={
          <View style={styles.empty}>
            <Feather name="repeat" size={40} color={colors.mutedForeground} />
            <Text style={[styles.emptyText, { color: colors.mutedForeground }]}>
              No subscriptions tracked yet.{"\n"}Tap + to add one.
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
  addBtn: {
    width: 40,
    height: 40,
    alignItems: "center",
    justifyContent: "center",
  },
  summaryRow: {
    flexDirection: "row",
  },
  summaryCard: {
    flex: 1,
    padding: 16,
    gap: 4,
  },
  summaryLabel: {
    fontSize: 12,
    fontFamily: "PlusJakartaSans_500Medium",
  },
  summaryValue: {
    fontSize: 22,
    fontFamily: "PlusJakartaSans_700Bold",
  },
  list: {
    padding: 20,
    gap: 10,
  },
  empty: {
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 48,
    gap: 12,
  },
  emptyText: {
    fontSize: 14,
    fontFamily: "PlusJakartaSans_500Medium",
    textAlign: "center",
    lineHeight: 22,
  },
});
