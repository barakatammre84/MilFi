import { Feather } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import React, { useState } from "react";
import {
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { useColors } from "@/hooks/useColors";

interface LESSection {
  title: string;
  icon: keyof typeof Feather.glyphMap;
  items: { label: string; description: string }[];
}

const LES_SECTIONS: LESSection[] = [
  {
    title: "Entitlements (Left Column)",
    icon: "plus-circle",
    items: [
      { label: "Base Pay", description: "Monthly pay based on rank and years of service." },
      { label: "BAS", description: "Basic Allowance for Subsistence - helps offset food costs." },
      { label: "BAH", description: "Basic Allowance for Housing - varies by location and dependency status." },
      { label: "Special Pay", description: "Hazardous duty, flight pay, dive pay, etc." },
      { label: "Incentive Pay", description: "Bonuses like reenlistment, SDAP, or foreign language proficiency." },
    ],
  },
  {
    title: "Deductions (Middle Column)",
    icon: "minus-circle",
    items: [
      { label: "FITW", description: "Federal Income Tax Withholding." },
      { label: "FICA", description: "Social Security and Medicare taxes." },
      { label: "SITW", description: "State Income Tax Withholding (varies by state)." },
      { label: "SGLI", description: "Servicemembers' Group Life Insurance premium." },
      { label: "TSP", description: "Thrift Savings Plan contributions (retirement)." },
      { label: "AFRDBA", description: "Armed Forces Retirement and Disability Benefit Act." },
    ],
  },
  {
    title: "Allotments",
    icon: "repeat",
    items: [
      { label: "Discretionary", description: "Voluntary payments to savings, family, or investments." },
      { label: "Non-Discretionary", description: "Court-ordered or mandatory allotments." },
    ],
  },
  {
    title: "Summary (Right Side)",
    icon: "bar-chart-2",
    items: [
      { label: "Total Entitlements", description: "Sum of all pay and allowances for the period." },
      { label: "Total Deductions", description: "Sum of all taxes, insurance, and withholdings." },
      { label: "Total Allotments", description: "Sum of all voluntary and mandatory allotments." },
      { label: "Net Pay", description: "Your actual take-home pay after all deductions." },
    ],
  },
  {
    title: "Leave Balance",
    icon: "calendar",
    items: [
      { label: "Leave Earned", description: "2.5 days per month accrued." },
      { label: "Leave Used", description: "Days of leave taken this period." },
      { label: "Leave Balance", description: "Total accumulated leave days available." },
      { label: "Use/Lose", description: "Leave that will expire if not used (over 60 days)." },
    ],
  },
];

export default function LESGuideScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const [expanded, setExpanded] = useState<string | null>(LES_SECTIONS[0].title);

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
          <Text style={[styles.eyebrow, { color: colors.mutedForeground }]}>PAY REFERENCE</Text>
          <Text style={[styles.title, { color: colors.foreground }]}>LES Guide</Text>
        </View>
        <View style={styles.spacer} />
      </View>

      <View style={[styles.introCard, { backgroundColor: colors.goldFaint, borderColor: colors.gold + "20", borderRadius: colors.radius }]}>
        <Feather name="info" size={18} color={colors.primary} />
        <Text style={[styles.introText, { color: colors.foreground }]}>
          Your Leave and Earnings Statement (LES) is your military paycheck stub. Understanding each section helps you manage your finances effectively.
        </Text>
      </View>

      {LES_SECTIONS.map((section) => {
        const isExpanded = expanded === section.title;
        return (
          <View key={section.title} style={styles.section}>
            <TouchableOpacity
              style={[styles.sectionHeader, { backgroundColor: colors.card, borderColor: colors.border, borderRadius: colors.radius }]}
              onPress={() => setExpanded(isExpanded ? null : section.title)}
              activeOpacity={0.7}
            >
              <View style={[styles.sectionIcon, { backgroundColor: colors.primary + "12" }]}>
                <Feather name={section.icon} size={18} color={colors.primary} />
              </View>
              <Text style={[styles.sectionTitle, { color: colors.foreground }]}>{section.title}</Text>
              <Feather
                name={isExpanded ? "chevron-up" : "chevron-down"}
                size={18}
                color={colors.mutedForeground}
              />
            </TouchableOpacity>
            {isExpanded ? (
              <View style={[styles.sectionContent, { backgroundColor: colors.card, borderColor: colors.border, borderRadius: colors.radius }]}>
                {section.items.map((item, idx) => (
                  <View
                    key={item.label}
                    style={[
                      styles.lesItem,
                      {
                        borderBottomColor: colors.border,
                        borderBottomWidth: idx < section.items.length - 1 ? 1 : 0,
                      },
                    ]}
                  >
                    <Text style={[styles.itemLabel, { color: colors.foreground }]}>{item.label}</Text>
                    <Text style={[styles.itemDesc, { color: colors.mutedForeground }]}>
                      {item.description}
                    </Text>
                  </View>
                ))}
              </View>
            ) : null}
          </View>
        );
      })}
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
  spacer: {
    width: 40,
  },
  introCard: {
    flexDirection: "row",
    marginHorizontal: 16,
    marginTop: 16,
    padding: 14,
    gap: 12,
    alignItems: "flex-start",
    marginBottom: 8,
    borderWidth: 1,
  },
  introText: {
    flex: 1,
    fontSize: 14,
    fontFamily: "Inter_400Regular",
    lineHeight: 22,
  },
  section: {
    paddingHorizontal: 20,
    paddingTop: 8,
    gap: 4,
  },
  sectionHeader: {
    flexDirection: "row",
    alignItems: "center",
    padding: 16,
    gap: 12,
    borderWidth: 1,
  },
  sectionIcon: {
    width: 36,
    height: 36,
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
  },
  sectionTitle: {
    flex: 1,
    fontSize: 15,
    fontFamily: "Inter_600SemiBold",
  },
  sectionContent: {
    marginTop: 4,
    overflow: "hidden",
    borderWidth: 1,
  },
  lesItem: {
    padding: 16,
    gap: 4,
  },
  itemLabel: {
    fontSize: 14,
    fontFamily: "Inter_600SemiBold",
  },
  itemDesc: {
    fontSize: 13,
    fontFamily: "Inter_400Regular",
    lineHeight: 20,
  },
});
