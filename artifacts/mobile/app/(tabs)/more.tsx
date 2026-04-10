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
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { useBudget } from "@/context/BudgetContext";
import { useColors } from "@/hooks/useColors";

interface MenuItemProps {
  icon: keyof typeof Feather.glyphMap;
  label: string;
  description: string;
  onPress: () => void;
  badge?: number;
}

function MenuItem({ icon, label, description, onPress, badge }: MenuItemProps) {
  const colors = useColors();
  return (
    <TouchableOpacity
      style={[styles.menuItem, { backgroundColor: colors.card, borderColor: colors.border, borderRadius: colors.radius }]}
      onPress={onPress}
      activeOpacity={0.7}
    >
      <View style={[styles.menuIcon, { backgroundColor: colors.primary + "14" }]}>
        <Feather name={icon} size={18} color={colors.primary} />
      </View>
      <View style={styles.menuContent}>
        <Text style={[styles.menuLabel, { color: colors.foreground }]}>{label}</Text>
        <Text style={[styles.menuDesc, { color: colors.mutedForeground }]}>{description}</Text>
      </View>
      {badge !== undefined && badge > 0 ? (
        <View style={[styles.badge, { backgroundColor: colors.gold }]}>
          <Text style={[styles.badgeText, { color: colors.background }]}>{badge}</Text>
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

  const activeSubs = subscriptions.filter((s) => s.isActive).length;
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
        <Text style={[styles.sectionTitle, { color: colors.mutedForeground }]}>ALLOWANCES</Text>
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
          icon="repeat"
          label="Subscriptions"
          description="Manage recurring subscriptions"
          onPress={() => router.push("/subscriptions")}
          badge={activeSubs}
        />
      </View>

      <View style={styles.section}>
        <Text style={[styles.sectionTitle, { color: colors.mutedForeground }]}>RESOURCES</Text>
        <MenuItem
          icon="file-text"
          label="LES Guide"
          description="Understand your Leave & Earnings Statement"
          onPress={() => router.push("/les-guide")}
        />
        <MenuItem
          icon="shield"
          label="SCRA/MLA Info"
          description="Service member protections & benefits"
          onPress={() => router.push("/scra-info")}
        />
        <MenuItem
          icon="user"
          label="Profile"
          description="Update rank, location, and preferences"
          onPress={() => router.push("/profile")}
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
    fontFamily: "Inter_500Medium",
    letterSpacing: 2.5,
    textTransform: "uppercase",
    marginBottom: 4,
  },
  title: {
    fontSize: 22,
    fontFamily: "Inter_700Bold",
    letterSpacing: 0.5,
  },
  section: {
    paddingHorizontal: 16,
    paddingTop: 20,
    gap: 8,
  },
  sectionTitle: {
    fontSize: 9,
    fontFamily: "Inter_600SemiBold",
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
    fontFamily: "Inter_600SemiBold",
  },
  menuDesc: {
    fontSize: 11,
    fontFamily: "Inter_400Regular",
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
    fontFamily: "Inter_700Bold",
  },
});
