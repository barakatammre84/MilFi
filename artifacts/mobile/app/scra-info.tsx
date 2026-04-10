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

import { useColors } from "@/hooks/useColors";

const PROTECTIONS = [
  {
    title: "Interest Rate Cap (6%)",
    icon: "percent" as const,
    description:
      "The SCRA caps interest rates at 6% on pre-service debts, including credit cards, auto loans, and mortgages. Contact your lender in writing with a copy of your military orders.",
  },
  {
    title: "Lease Termination",
    icon: "home" as const,
    description:
      "You can terminate residential and vehicle leases without early termination fees if you receive PCS orders, deployment orders of 90+ days, or are entering military service.",
  },
  {
    title: "Foreclosure Protection",
    icon: "shield" as const,
    description:
      "Courts cannot foreclose on your property during active duty and for one year after, without a court order. This applies to pre-service mortgages.",
  },
  {
    title: "Default Judgments",
    icon: "alert-triangle" as const,
    description:
      "Courts must appoint an attorney to represent service members before entering a default judgment. This prevents legal actions from proceeding without your knowledge.",
  },
  {
    title: "Tax Relief",
    icon: "file-text" as const,
    description:
      "Your state of legal residence (not duty station) determines your state tax obligations. Spouses may also use the service member's state of legal residence under MSRRA.",
  },
  {
    title: "Cell Phone Contracts",
    icon: "phone" as const,
    description:
      "You can terminate cell phone contracts without fees if you receive deployment or PCS orders to locations where the service cannot be used.",
  },
];

const MLA_ITEMS = [
  {
    title: "Covered Loans",
    description:
      "Payday loans, vehicle title loans, refund anticipation loans, and certain consumer credit products are covered under the MLA.",
  },
  {
    title: "36% MAPR Cap",
    description:
      "The Military Annual Percentage Rate (MAPR) is capped at 36% for covered loans. This includes interest, fees, and charges.",
  },
  {
    title: "Prohibited Practices",
    description:
      "Lenders cannot require allotment repayment, mandatory arbitration, unreasonable legal notices, or prepayment penalties on covered loans.",
  },
];

export default function SCRAInfoScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const router = useRouter();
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
          <Text style={[styles.eyebrow, { color: colors.mutedForeground }]}>LEGAL PROTECTIONS</Text>
          <Text style={[styles.title, { color: colors.foreground }]}>SCRA / MLA</Text>
        </View>
        <View style={styles.spacer} />
      </View>

      <View style={[styles.banner, { backgroundColor: colors.primary, borderRadius: colors.radius * 1.5 }]}>
        <Feather name="shield" size={28} color={colors.primaryForeground} />
        <View style={styles.bannerText}>
          <Text style={[styles.bannerTitle, { color: colors.primaryForeground }]}>
            Your Financial Protections
          </Text>
          <Text style={[styles.bannerDesc, { color: colors.primaryForeground + "CC" }]}>
            The SCRA and MLA provide important financial protections for active duty service members and their families.
          </Text>
        </View>
      </View>

      <Text style={[styles.sectionLabel, { color: colors.mutedForeground }]}>
        SERVICEMEMBERS CIVIL RELIEF ACT (SCRA)
      </Text>

      {PROTECTIONS.map((item) => (
        <View
          key={item.title}
          style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border, borderRadius: colors.radius }]}
        >
          <View style={[styles.cardIcon, { backgroundColor: colors.primary + "12" }]}>
            <Feather name={item.icon} size={18} color={colors.primary} />
          </View>
          <View style={styles.cardContent}>
            <Text style={[styles.cardTitle, { color: colors.foreground }]}>{item.title}</Text>
            <Text style={[styles.cardDesc, { color: colors.mutedForeground }]}>
              {item.description}
            </Text>
          </View>
        </View>
      ))}

      <Text style={[styles.sectionLabel, { color: colors.mutedForeground, marginTop: 24 }]}>
        MILITARY LENDING ACT (MLA)
      </Text>

      {MLA_ITEMS.map((item) => (
        <View
          key={item.title}
          style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border, borderRadius: colors.radius }]}
        >
          <View style={styles.cardContent}>
            <Text style={[styles.cardTitle, { color: colors.foreground }]}>{item.title}</Text>
            <Text style={[styles.cardDesc, { color: colors.mutedForeground }]}>
              {item.description}
            </Text>
          </View>
        </View>
      ))}

      <View style={[styles.disclaimer, { backgroundColor: colors.warning + "15", borderRadius: colors.radius }]}>
        <Feather name="alert-triangle" size={16} color={colors.warning} />
        <Text style={[styles.disclaimerText, { color: colors.foreground }]}>
          This information is for educational purposes only and does not constitute legal advice. Consult with your installation's legal assistance office for specific guidance.
        </Text>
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
  banner: {
    flexDirection: "row",
    marginHorizontal: 20,
    padding: 20,
    gap: 16,
    alignItems: "flex-start",
    marginBottom: 20,
  },
  bannerText: {
    flex: 1,
    gap: 6,
  },
  bannerTitle: {
    fontSize: 18,
    fontFamily: "Inter_700Bold",
  },
  bannerDesc: {
    fontSize: 13,
    fontFamily: "Inter_400Regular",
    lineHeight: 20,
  },
  sectionLabel: {
    fontSize: 12,
    fontFamily: "Inter_600SemiBold",
    letterSpacing: 1,
    paddingHorizontal: 20,
    marginBottom: 12,
  },
  card: {
    flexDirection: "row",
    marginHorizontal: 16,
    padding: 16,
    gap: 14,
    marginBottom: 8,
    alignItems: "flex-start",
    borderWidth: 1,
  },
  cardIcon: {
    width: 38,
    height: 38,
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
  },
  cardContent: {
    flex: 1,
    gap: 4,
  },
  cardTitle: {
    fontSize: 15,
    fontFamily: "Inter_600SemiBold",
  },
  cardDesc: {
    fontSize: 13,
    fontFamily: "Inter_400Regular",
    lineHeight: 20,
  },
  disclaimer: {
    flexDirection: "row",
    marginHorizontal: 20,
    marginTop: 16,
    padding: 16,
    gap: 12,
    alignItems: "flex-start",
  },
  disclaimerText: {
    flex: 1,
    fontSize: 12,
    fontFamily: "Inter_400Regular",
    lineHeight: 18,
  },
});
