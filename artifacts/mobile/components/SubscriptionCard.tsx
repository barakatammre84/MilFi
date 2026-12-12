import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import React from "react";
import { StyleSheet, Text, TouchableOpacity, View } from "react-native";

import { glassSurface } from "@/components/Glass";
import { useColors } from "@/hooks/useColors";

interface SubscriptionCardProps {
  name: string;
  amount: number;
  billingCycle: "monthly" | "yearly";
  isActive: boolean;
  onToggle: () => void;
  onDelete: () => void;
}

export function SubscriptionCard({
  name,
  amount,
  billingCycle,
  isActive,
  onToggle,
  onDelete,
}: SubscriptionCardProps) {
  const colors = useColors();

  const handleToggle = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    onToggle();
  };

  const handleDelete = () => {
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
    onDelete();
  };

  return (
    <View
      style={[
        styles.card,
        {
          ...glassSurface, backgroundColor: colors.card,
          borderRadius: colors.radius,
          opacity: isActive ? 1 : 0.6,
        },
      ]}
    >
      <View style={styles.left}>
        <Text style={[styles.name, { color: colors.foreground }]}>{name}</Text>
        <Text style={[styles.cycle, { color: colors.mutedForeground }]}>
          ${amount.toFixed(2)} / {billingCycle === "monthly" ? "mo" : "yr"}
        </Text>
      </View>
      <View style={styles.actions}>
        <TouchableOpacity
          onPress={handleToggle}
          accessibilityLabel={isActive ? `Pause ${name}` : `Activate ${name}`}
          accessibilityRole="button"
          accessibilityHint={isActive ? "Pauses this subscription" : "Reactivates this subscription"}
          style={[
            styles.toggleBtn,
            {
              backgroundColor: isActive ? colors.success + "20" : colors.muted,
            },
          ]}
        >
          <Feather
            name={isActive ? "check-circle" : "pause-circle"}
            size={18}
            color={isActive ? colors.success : colors.mutedForeground}
          />
        </TouchableOpacity>
        <TouchableOpacity
          onPress={handleDelete}
          accessibilityLabel={`Delete ${name}`}
          accessibilityRole="button"
          accessibilityHint="Removes this subscription"
          style={[styles.deleteBtn, { backgroundColor: colors.destructive + "15" }]}
        >
          <Feather name="trash-2" size={16} color={colors.destructive} />
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: "row",
    alignItems: "center",
    padding: 16,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 3,
    elevation: 1,
  },
  left: {
    flex: 1,
    gap: 4,
  },
  name: {
    fontSize: 15,
    fontFamily: "PlusJakartaSans_600SemiBold",
  },
  cycle: {
    fontSize: 13,
    fontFamily: "PlusJakartaSans_400Regular",
  },
  actions: {
    flexDirection: "row",
    gap: 8,
  },
  toggleBtn: {
    width: 36,
    height: 36,
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
  },
  deleteBtn: {
    width: 36,
    height: 36,
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
  },
});
