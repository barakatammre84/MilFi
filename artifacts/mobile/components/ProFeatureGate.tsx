import { Feather } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import React from "react";
import {
  Platform,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";

import { useBudget } from "@/context/BudgetContext";
import { useColors } from "@/hooks/useColors";

interface ProFeatureGateProps {
  featureName: string;
  children: React.ReactNode;
}

export function ProFeatureGate({ featureName, children }: ProFeatureGateProps) {
  const { isPro } = useBudget();

  if (isPro) {
    return <>{children}</>;
  }

  return <ProUpgradePrompt featureName={featureName} />;
}

function ProUpgradePrompt({ featureName }: { featureName: string }) {
  const colors = useColors();
  const router = useRouter();

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <View style={styles.content}>
        <View
          style={[
            styles.iconContainer,
            { backgroundColor: colors.primary + "14", borderColor: colors.primary + "30" },
          ]}
        >
          <Feather name="lock" size={32} color={colors.primary} />
        </View>

        <Text style={[styles.title, { color: colors.foreground }]}>
          {featureName}
        </Text>

        <Text style={[styles.description, { color: colors.mutedForeground }]}>
          This is a MilFi Pro feature. Upgrade to unlock{" "}
          {featureName.toLowerCase()} and all other premium tools.
        </Text>

        <TouchableOpacity
          style={[styles.upgradeButton, { backgroundColor: colors.primary }]}
          onPress={() => router.push("/upgrade")}
          activeOpacity={0.8}
        >
          <Feather name="star" size={16} color={colors.primaryForeground} />
          <Text style={[styles.upgradeText, { color: colors.primaryForeground }]}>
            Upgrade to Pro
          </Text>
        </TouchableOpacity>

        <Text style={[styles.priceText, { color: colors.mutedForeground }]}>
          Starting at $9.99/month
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: 32,
  },
  content: {
    alignItems: "center",
    maxWidth: 320,
  },
  iconContainer: {
    width: 72,
    height: 72,
    borderRadius: 16,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
    marginBottom: 24,
  },
  title: {
    fontSize: 22,
    fontFamily: "PlusJakartaSans_700Bold",
    marginBottom: 8,
    textAlign: "center",
  },
  description: {
    fontSize: 14,
    fontFamily: "PlusJakartaSans_400Regular",
    lineHeight: 22,
    textAlign: "center",
    marginBottom: 24,
  },
  upgradeButton: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    paddingHorizontal: 32,
    paddingVertical: 14,
    borderRadius: 10,
  },
  upgradeText: {
    fontSize: 15,
    fontFamily: "PlusJakartaSans_600SemiBold",
  },
  priceText: {
    fontSize: 12,
    fontFamily: "PlusJakartaSans_400Regular",
    marginTop: 12,
  },
});
