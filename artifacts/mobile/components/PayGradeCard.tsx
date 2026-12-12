import { Feather } from "@expo/vector-icons";
import React from "react";
import { StyleSheet, Text, View } from "react-native";

import { glassSurface } from "@/components/Glass";
import { useColors } from "@/hooks/useColors";

interface PayGradeCardProps {
  title: string;
  amount: number;
  subtitle?: string;
  icon: keyof typeof Feather.glyphMap;
  accentColor?: string;
}

export function PayGradeCard({ title, amount, subtitle, icon, accentColor }: PayGradeCardProps) {
  const colors = useColors();
  const accent = accentColor || colors.primary;

  return (
    <View
      style={[styles.card, { ...glassSurface, backgroundColor: colors.card, borderColor: colors.border, borderRadius: colors.radius }]}
      accessibilityLabel={`${title}, $${amount.toLocaleString("en-US", { minimumFractionDigits: 2 })}${subtitle ? `, ${subtitle}` : ""}`}
      accessibilityRole="summary"
    >
      <View style={[styles.iconContainer, { backgroundColor: accent + "14" }]}>
        <Feather name={icon} size={18} color={accent} />
      </View>
      <View style={styles.content}>
        <Text style={[styles.title, { color: colors.mutedForeground }]}>{title}</Text>
        <Text style={[styles.amount, { color: colors.foreground }]}>
          ${amount.toLocaleString("en-US", { minimumFractionDigits: 2 })}
        </Text>
        {subtitle ? (
          <Text style={[styles.subtitle, { color: colors.mutedForeground }]}>{subtitle}</Text>
        ) : null}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: "row",
    alignItems: "center",
    padding: 14,
    gap: 14,
    borderWidth: 1,
  },
  iconContainer: {
    width: 42,
    height: 42,
    borderRadius: 11,
    alignItems: "center",
    justifyContent: "center",
  },
  content: {
    flex: 1,
  },
  title: {
    fontSize: 9,
    fontFamily: "PlusJakartaSans_600SemiBold",
    letterSpacing: 2,
    textTransform: "uppercase",
    marginBottom: 2,
  },
  amount: {
    fontSize: 20,
    fontFamily: "PlusJakartaSans_700Bold",
  },
  subtitle: {
    fontSize: 11,
    fontFamily: "PlusJakartaSans_400Regular",
    marginTop: 2,
  },
});
