import { Feather } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import React from "react";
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

import { getListVerificationReviewsQueryKey, useListVerificationReviews } from "@workspace/api-client-react";

import { useBudget } from "@/context/BudgetContext";
import { useTheme } from "@/context/ThemeContext";
import { useColors } from "@/hooks/useColors";

interface MenuItemProps {
  icon: keyof typeof Feather.glyphMap;
  label: string;
  description: string;
  onPress: () => void;
  badge?: number;
  accentColor?: string;
}

function MenuItem({ icon, label, description, onPress, badge, accentColor }: MenuItemProps) {
  const colors = useColors();
  const iconColor = accentColor || colors.primary;
  return (
    <TouchableOpacity
      style={[styles.menuItem, { ...glassSurface, backgroundColor: colors.card, borderColor: colors.border, borderRadius: colors.radius }]}
      onPress={onPress}
      activeOpacity={0.7}
      accessibilityLabel={`${label}, ${description}`}
      accessibilityRole="button"
      accessibilityHint={`Opens ${label}`}
    >
      <View style={[styles.menuIcon, { backgroundColor: iconColor + "14" }]}>
        <Feather name={icon} size={18} color={iconColor} />
      </View>
      <View style={styles.menuContent}>
        <Text style={[styles.menuLabel, { color: colors.foreground }]}>{label}</Text>
        <Text style={[styles.menuDesc, { color: colors.mutedForeground }]}>{description}</Text>
      </View>
      {badge !== undefined && badge > 0 ? (
        <View style={[styles.badge, { backgroundColor: colors.gold }]}>
          <Text style={[styles.badgeText, { color: colors.onAccent }]}>{badge}</Text>
        </View>
      ) : null}
      <Feather name="chevron-right" size={16} color={colors.mutedForeground} />
    </TouchableOpacity>
  );
}

export default function MoreScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { subscriptions } = useBudget();
  const { resolvedScheme } = useTheme();

  const activeSubs = subscriptions.filter((s) => s.isActive).length;
  // Only the owner gets a list back; everyone else gets "not allowed" and sees nothing.
  const reviews = useListVerificationReviews({
    query: { queryKey: getListVerificationReviewsQueryKey(), retry: false, staleTime: 60_000 },
  });
  const webTopPad = Platform.OS === "web" ? 67 : 0;

  return (
    <ScrollView
      style={[styles.container, { backgroundColor: colors.background }]}
      contentContainerStyle={{
        paddingBottom: Platform.OS === "web" ? 34 : insets.bottom + 90,
        paddingTop: webTopPad,
      }}
      showsVerticalScrollIndicator={false}
    >
      <View style={[styles.header, { borderBottomColor: colors.border, paddingTop: Platform.OS === "web" ? 16 : insets.top + 16 }]}>
        <Text style={[styles.eyebrow, { color: colors.mutedForeground }]}>MILITARY RESOURCES</Text>
        <Text style={[styles.title, { color: colors.foreground }]}>Tools</Text>
      </View>

      <View style={styles.section}>
        <Text style={[styles.sectionTitle, { color: colors.mutedForeground }]}>YOUR MONEY, YOUR VOTE</Text>
        <MenuItem
          icon="flag"
          label="Your Money, Your Vote"
          description="Your payday tax receipt and bills that could become law"
          onPress={() => router.push("/your-money-your-vote")}
          accentColor="#BF0A30"
        />
      </View>

      <View style={styles.section}>
        <Text style={[styles.sectionTitle, { color: colors.mutedForeground }]}>MILITARY</Text>
        <MenuItem
          icon="star"
          label="Military section"
          description="Free tools for service members, spouses, kids and veterans"
          onPress={() => router.push("/military")}
          accentColor="#BF0A30"
        />
        {reviews.data ? (
          <MenuItem
            icon="inbox"
            label="Review uploads (owner)"
            description="Approve or deny military status uploads"
            onPress={() => router.push("/verify-review")}
            badge={reviews.data.length}
          />
        ) : null}
      </View>

      <View style={styles.section}>
        <Text style={[styles.sectionTitle, { color: colors.mutedForeground }]}>PRO TOOLS</Text>
        <MenuItem
          icon="zap"
          label="Deployment Optimizer"
          description="CZTE, SDP & TSP savings strategies"
          onPress={() => router.push("/deployment-optimizer")}
          accentColor={colors.gold}
        />
        <MenuItem
          icon="truck"
          label="PCS Calculator"
          description="DLA, TLE, MALT & PPM estimates"
          onPress={() => router.push("/pcs-calculator")}
          accentColor={colors.gold}
        />
        <MenuItem
          icon="file-text"
          label="LES Decoder"
          description="Interactive pay breakdown by grade"
          onPress={() => router.push("/les-guide")}
          accentColor={colors.gold}
        />
        <MenuItem
          icon="shield"
          label="SCRA Monitor"
          description="Action checklist & progress tracking"
          onPress={() => router.push("/scra-info")}
          accentColor={colors.gold}
        />
      </View>

      <View style={styles.section}>
        <Text style={[styles.sectionTitle, { color: colors.mutedForeground }]}>CALCULATORS</Text>
        <MenuItem
          icon="percent"
          label="DTI Calculator"
          description="Debt-to-Income ratio analysis"
          onPress={() => router.push("/dti-calculator")}
        />
        <MenuItem
          icon="map-pin"
          label="BAH Lookup"
          description="Look up housing allowance by location"
          onPress={() => router.push("/bah-lookup")}
        />
      </View>

      <View style={styles.section}>
        <Text style={[styles.sectionTitle, { color: colors.mutedForeground }]}>TRACKING</Text>
        <MenuItem
          icon="link"
          label="Connected Accounts"
          description="Link bank accounts via Plaid"
          onPress={() => router.push("/connected-accounts")}
          accentColor={colors.success}
        />
        <MenuItem
          icon="list"
          label="Allotment Auditor"
          description="Review and optimize LES allotments"
          onPress={() => router.push("/allotments")}
        />
      </View>

      <View style={styles.section}>
        <Text style={[styles.sectionTitle, { color: colors.mutedForeground }]}>APP</Text>
        <MenuItem
          icon="star"
          label="Upgrade to Pro"
          description="Unlock all premium military finance tools"
          onPress={() => router.push("/upgrade")}
          accentColor={colors.gold}
        />
        <MenuItem
          icon="user"
          label="Profile"
          description="Update rank, location, and preferences"
          onPress={() => router.push("/profile")}
        />
        <MenuItem
          icon={resolvedScheme === "dark" ? "moon" : "sun"}
          label="Settings"
          description="Appearance, theme, and preferences"
          onPress={() => router.push("/settings")}
        />
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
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
  section: {
    paddingHorizontal: 16,
    paddingTop: 20,
    gap: 8,
  },
  sectionTitle: {
    fontSize: 9,
    fontFamily: "PlusJakartaSans_600SemiBold",
    letterSpacing: 3,
    marginBottom: 4,
  },
  menuItem: {
    flexDirection: "row",
    alignItems: "center",
    padding: 14,
    gap: 12,
    borderWidth: 1,
  },
  menuIcon: {
    width: 38,
    height: 38,
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
  },
  menuContent: {
    flex: 1,
    gap: 2,
  },
  menuLabel: {
    fontSize: 14,
    fontFamily: "PlusJakartaSans_600SemiBold",
  },
  menuDesc: {
    fontSize: 11,
    fontFamily: "PlusJakartaSans_400Regular",
  },
  badge: {
    minWidth: 20,
    height: 20,
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 6,
  },
  badgeText: {
    fontSize: 10,
    fontFamily: "PlusJakartaSans_700Bold",
  },
});
