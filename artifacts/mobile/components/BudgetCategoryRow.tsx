import { Feather } from "@expo/vector-icons";
import React from "react";
import { StyleSheet, Text, TouchableOpacity, View } from "react-native";

import { useColors } from "@/hooks/useColors";

interface BudgetCategoryRowProps {
  icon: keyof typeof Feather.glyphMap;
  label: string;
  amount: number;
  percentage: number;
  onPress?: () => void;
}

export function BudgetCategoryRow({ icon, label, amount, percentage, onPress }: BudgetCategoryRowProps) {
  const colors = useColors();

  return (
    <TouchableOpacity
      style={[styles.row, { borderBottomColor: colors.border }]}
      onPress={onPress}
      activeOpacity={0.7}
      accessibilityLabel={`${label}, $${amount.toFixed(0)}, ${percentage.toFixed(0)}% of total`}
      accessibilityRole="button"
    >
      <View style={[styles.iconWrap, { backgroundColor: colors.primary + "12" }]}>
        <Feather name={icon} size={16} color={colors.primary} />
      </View>
      <View style={styles.info}>
        <Text style={[styles.label, { color: colors.foreground }]}>{label}</Text>
        <View style={[styles.bar, { backgroundColor: colors.muted }]}>
          <View
            style={[
              styles.barFill,
              {
                backgroundColor: colors.primary,
                width: `${Math.min(percentage, 100)}%`,
              },
            ]}
          />
        </View>
      </View>
      <Text style={[styles.amount, { color: colors.foreground }]}>
        ${amount.toFixed(0)}
      </Text>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 12,
    paddingHorizontal: 14,
    gap: 10,
    borderBottomWidth: 1,
  },
  iconWrap: {
    width: 32,
    height: 32,
    borderRadius: 8,
    alignItems: "center",
    justifyContent: "center",
  },
  info: {
    flex: 1,
    gap: 6,
  },
  label: {
    fontSize: 14,
    fontFamily: "PlusJakartaSans_500Medium",
  },
  bar: {
    height: 4,
    borderRadius: 2,
    overflow: "hidden",
  },
  barFill: {
    height: 4,
    borderRadius: 2,
  },
  amount: {
    fontSize: 15,
    fontFamily: "PlusJakartaSans_600SemiBold",
  },
});
