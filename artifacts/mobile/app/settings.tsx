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

import { useBudget } from "@/context/BudgetContext";
import { useColors } from "@/hooks/useColors";
import { ThemeMode, useTheme } from "@/context/ThemeContext";

const THEME_OPTIONS: { value: ThemeMode; label: string; icon: keyof typeof Feather.glyphMap }[] = [
  { value: "system", label: "System Default", icon: "smartphone" },
  { value: "light", label: "Light Mode", icon: "sun" },
  { value: "dark", label: "Dark Mode", icon: "moon" },
];

export default function SettingsScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { themeMode, setThemeMode, resolvedScheme } = useTheme();
  const { resetOnboarding } = useBudget();

  const handleReplayOnboarding = async () => {
    await resetOnboarding();
    router.back();
  };

  const webTopPad = Platform.OS === "web" ? 67 : 0;

  return (
    <ScrollView
      style={[styles.container, { backgroundColor: colors.background }]}
      contentContainerStyle={{
        paddingBottom: Platform.OS === "web" ? 34 : insets.bottom + 40,
        paddingTop: webTopPad,
      }}
      showsVerticalScrollIndicator={false}
    >
      <View style={[styles.header, { borderBottomColor: colors.border, paddingTop: Platform.OS === "web" ? 16 : insets.top + 16 }]}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
          <Feather name="arrow-left" size={22} color={colors.foreground} />
        </TouchableOpacity>
        <View style={styles.headerCenter}>
          <Text style={[styles.eyebrow, { color: colors.mutedForeground }]}>PREFERENCES</Text>
          <Text style={[styles.title, { color: colors.foreground }]}>Settings</Text>
        </View>
        <View style={styles.spacer} />
      </View>

      <View style={styles.section}>
        <Text style={[styles.sectionTitle, { color: colors.mutedForeground }]}>APPEARANCE</Text>
        <View style={[styles.themeCard, { ...glassSurface, backgroundColor: colors.card, borderColor: colors.border, borderRadius: colors.radius }]}>
          {THEME_OPTIONS.map((opt, i) => {
            const selected = themeMode === opt.value;
            return (
              <TouchableOpacity
                key={opt.value}
                style={[
                  styles.themeRow,
                  i < THEME_OPTIONS.length - 1 && { borderBottomWidth: 1, borderBottomColor: colors.border },
                ]}
                onPress={() => setThemeMode(opt.value)}
                activeOpacity={0.7}
              >
                <View style={[styles.themeIcon, { backgroundColor: selected ? colors.gold + "20" : colors.primary + "10" }]}>
                  <Feather name={opt.icon} size={16} color={selected ? colors.gold : colors.mutedForeground} />
                </View>
                <Text style={[styles.themeLabel, { color: colors.foreground }]}>{opt.label}</Text>
                {selected && (
                  <View style={[styles.checkCircle, { backgroundColor: colors.gold }]}>
                    <Feather name="check" size={12} color={colors.onAccent} />
                  </View>
                )}
              </TouchableOpacity>
            );
          })}
        </View>
        <Text style={[styles.themeHint, { color: colors.mutedForeground }]}>
          Currently using {resolvedScheme} mode{themeMode === "system" ? " (from device)" : ""}
        </Text>
      </View>

      <View style={styles.section}>
        <Text style={[styles.sectionTitle, { color: colors.mutedForeground }]}>ACCOUNT</Text>
        <TouchableOpacity
          style={[styles.menuRow, { ...glassSurface, backgroundColor: colors.card, borderColor: colors.border, borderRadius: colors.radius }]}
          onPress={() => router.push("/profile")}
          activeOpacity={0.7}
        >
          <View style={[styles.menuIcon, { backgroundColor: colors.primary + "14" }]}>
            <Feather name="user" size={16} color={colors.primary} />
          </View>
          <View style={styles.menuContent}>
            <Text style={[styles.menuLabel, { color: colors.foreground }]}>Military Profile</Text>
            <Text style={[styles.menuDesc, { color: colors.mutedForeground }]}>Rank, station, dependents</Text>
          </View>
          <Feather name="chevron-right" size={16} color={colors.mutedForeground} />
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.menuRow, { ...glassSurface, backgroundColor: colors.card, borderColor: colors.border, borderRadius: colors.radius, marginTop: 8 }]}
          onPress={handleReplayOnboarding}
          activeOpacity={0.7}
        >
          <View style={[styles.menuIcon, { backgroundColor: colors.gold + "18" }]}>
            <Feather name="play-circle" size={16} color={colors.gold} />
          </View>
          <View style={styles.menuContent}>
            <Text style={[styles.menuLabel, { color: colors.foreground }]}>Replay Onboarding</Text>
            <Text style={[styles.menuDesc, { color: colors.mutedForeground }]}>Walk through setup again</Text>
          </View>
          <Feather name="chevron-right" size={16} color={colors.mutedForeground} />
        </TouchableOpacity>
      </View>

      <View style={styles.section}>
        <Text style={[styles.sectionTitle, { color: colors.mutedForeground }]}>ABOUT</Text>
        <View style={[styles.aboutCard, { ...glassSurface, backgroundColor: colors.card, borderColor: colors.border, borderRadius: colors.radius }]}>
          <View style={[styles.brandRow]}>
            <View style={[styles.brandHex, { backgroundColor: colors.gold }]}>
              <Text style={[styles.brandHexText, { color: colors.onAccent }]}>MF</Text>
            </View>
            <View>
              <Text style={[styles.brandName, { color: colors.foreground }]}>
                Mil<Text style={{ color: colors.gold }}>Fi</Text>
              </Text>
              <Text style={[styles.versionText, { color: colors.mutedForeground }]}>Version 1.0.0</Text>
            </View>
          </View>
          <Text style={[styles.aboutText, { color: colors.mutedForeground }]}>
            Military Finance, Simplified. Built for service members and their families.
          </Text>
        </View>
      </View>
    </ScrollView>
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
  spacer: {
    width: 40,
  },
  section: {
    paddingHorizontal: 16,
    paddingTop: 22,
    gap: 8,
  },
  sectionTitle: {
    fontSize: 9,
    fontFamily: "PlusJakartaSans_600SemiBold",
    letterSpacing: 3,
    marginBottom: 4,
  },
  themeCard: {
    borderWidth: 1,
    overflow: "hidden",
  },
  themeRow: {
    flexDirection: "row",
    alignItems: "center",
    padding: 14,
    gap: 12,
  },
  themeIcon: {
    width: 34,
    height: 34,
    borderRadius: 9,
    alignItems: "center",
    justifyContent: "center",
  },
  themeLabel: {
    flex: 1,
    fontSize: 14,
    fontFamily: "PlusJakartaSans_500Medium",
  },
  checkCircle: {
    width: 22,
    height: 22,
    borderRadius: 11,
    alignItems: "center",
    justifyContent: "center",
  },
  themeHint: {
    fontSize: 11,
    fontFamily: "PlusJakartaSans_400Regular",
    paddingLeft: 4,
  },
  menuRow: {
    flexDirection: "row",
    alignItems: "center",
    padding: 14,
    gap: 12,
    borderWidth: 1,
  },
  menuIcon: {
    width: 34,
    height: 34,
    borderRadius: 9,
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
  aboutCard: {
    padding: 16,
    gap: 12,
    borderWidth: 1,
  },
  brandRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  brandHex: {
    width: 36,
    height: 36,
    borderRadius: 9,
    alignItems: "center",
    justifyContent: "center",
  },
  brandHexText: {
    fontSize: 11,
    fontFamily: "PlusJakartaSans_700Bold",
    letterSpacing: 0.5,
  },
  brandName: {
    fontSize: 18,
    fontFamily: "PlusJakartaSans_700Bold",
    letterSpacing: 2,
  },
  versionText: {
    fontSize: 10,
    fontFamily: "PlusJakartaSans_400Regular",
    letterSpacing: 0.5,
  },
  aboutText: {
    fontSize: 12,
    fontFamily: "PlusJakartaSans_400Regular",
    lineHeight: 18,
  },
});
