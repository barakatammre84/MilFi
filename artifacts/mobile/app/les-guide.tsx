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

import { ProFeatureGate } from "@/components/ProFeatureGate";
import { useBudget } from "@/context/BudgetContext";
import { useColors } from "@/hooks/useColors";
import { BASE_PAY_2024, BAS_RATES } from "@/constants/militaryData";

interface LESLineItem {
  code: string;
  name: string;
  description: string;
  amount: number;
  taxable: boolean;
}

interface LESSection {
  title: string;
  icon: keyof typeof Feather.glyphMap;
  description: string;
  items: LESLineItem[];
  isLeave?: boolean;
}

function getLesSections(payGrade: string, yearsOfService: number): LESSection[] {
  const isEnlisted = payGrade.startsWith("E");
  const isOfficer = payGrade.startsWith("O");

  const payTable = BASE_PAY_2024[payGrade] || {};
  const payKeys = Object.keys(payTable).map(Number).sort((a, b) => a - b);
  const matchedKey = payKeys.reduce((best, k) => (k <= yearsOfService ? k : best), payKeys[0] ?? 0);
  const basePay = payTable[matchedKey] ?? 3200;

  const bas = isEnlisted ? BAS_RATES.enlisted : BAS_RATES.officer;
  const bah = isOfficer ? 2100 : isEnlisted ? 1500 : 1800;

  return [
    {
      title: "Entitlements",
      icon: "plus-circle",
      description: "All pay and allowances you receive",
      items: [
        { code: "BASE PAY", name: "Basic Pay", description: "Monthly salary based on pay grade and years of service. Taxable income.", amount: basePay, taxable: true },
        { code: "BAH", name: "Basic Allowance for Housing", description: "Monthly allowance for housing costs. Rate depends on duty station, pay grade, and dependency status. Tax-free.", amount: bah, taxable: false },
        { code: "BAS", name: "Basic Allowance for Subsistence", description: "Monthly food allowance. Enlisted receive higher rate. Tax-free.", amount: bas, taxable: false },
        { code: "COLA", name: "Cost of Living Allowance", description: "Additional allowance for high-cost areas. Tax-free.", amount: 0, taxable: false },
        { code: "FSA", name: "Family Separation Allowance", description: "Paid when separated from dependents 30+ days. $250/month. Tax-free.", amount: 250, taxable: false },
        { code: "HDP", name: "Hardship Duty Pay", description: "Extra pay for hardship duty locations. $50-$150/month.", amount: 100, taxable: true },
        { code: "HFP/IDP", name: "Hostile Fire / Imminent Danger", description: "For service in designated hostile zones. $225/month. Tax-free under CZTE.", amount: 225, taxable: false },
      ],
    },
    {
      title: "Deductions",
      icon: "minus-circle",
      description: "Mandatory and voluntary withholdings",
      items: [
        { code: "FITW", name: "Federal Income Tax", description: "Federal income tax based on W-4. Only on taxable pay (base pay, special pays).", amount: -(basePay * 0.15), taxable: true },
        { code: "SITW", name: "State Income Tax", description: "Based on state of legal residence. Some states have no income tax.", amount: -(basePay * 0.04), taxable: true },
        { code: "FICA-SS", name: "Social Security (OASDI)", description: "6.2% of taxable wages up to annual cap.", amount: -(basePay * 0.062), taxable: true },
        { code: "FICA-MED", name: "Medicare Tax", description: "1.45% of all taxable wages, no cap.", amount: -(basePay * 0.0145), taxable: true },
        { code: "SGLI", name: "SGLI Premium", description: "Life insurance. Max $500K coverage at $25/month.", amount: -25, taxable: false },
        { code: "TSGLI", name: "Traumatic Injury Protection", description: "$1/month add-on to SGLI for qualifying injuries.", amount: -1, taxable: false },
        { code: "TSP", name: "TSP Contribution", description: "Retirement savings. Traditional or Roth. Gov matches up to 5% under BRS.", amount: -(basePay * 0.05), taxable: false },
        { code: "AFRDP", name: "Armed Forces Retirement", description: "Applies under certain retirement systems. Usually $0.", amount: 0, taxable: false },
      ],
    },
    {
      title: "Allotments",
      icon: "repeat",
      description: "Voluntary recurring payments",
      items: [
        { code: "DISCRETIONARY", name: "Discretionary Allotment", description: "Voluntary payments to bank accounts, family, or investments. Manage through myPay.", amount: -500, taxable: false },
        { code: "CHARITY", name: "Combined Federal Campaign", description: "Voluntary charitable donations through CFC.", amount: -20, taxable: false },
        { code: "REPAY", name: "Loan/Debt Repayment", description: "Allotments for military-related debts, advance pay, or excess leave.", amount: 0, taxable: false },
      ],
    },
    {
      title: "Leave",
      icon: "calendar",
      description: "Leave balance and usage tracking",
      isLeave: true,
      items: [
        { code: "BF BAL", name: "Brought Forward Balance", description: "Leave carried from previous fiscal year. Max 60 days (special rules: up to 120).", amount: 15, taxable: false },
        { code: "EARNED", name: "Leave Earned", description: "2.5 days per month (30/year). Accrues regardless of usage.", amount: 2.5, taxable: false },
        { code: "USED", name: "Leave Used", description: "Days taken this period. Includes regular, emergency, and convalescent leave.", amount: 0, taxable: false },
        { code: "CR BAL", name: "Current Balance", description: "Available leave. Use-or-lose above 60 days must be taken by Sep 30.", amount: 17.5, taxable: false },
        { code: "ETS BAL", name: "ETS Balance", description: "Projected leave at End of Term. Important for terminal leave planning.", amount: 45, taxable: false },
      ],
    },
  ];
}

function formatAmount(amount: number, isLeave?: boolean): string {
  if (isLeave) return amount.toFixed(1);
  if (amount === 0) return "$0.00";
  const abs = Math.abs(amount);
  const formatted = "$" + abs.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  return amount < 0 ? `-${formatted}` : formatted;
}

function LesDecoderContent() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { profile } = useBudget();

  const payGrade = profile?.rank || "E-5";
  const yos = profile?.yearsOfService ?? 2;
  const sections = getLesSections(payGrade, yos);

  const [expanded, setExpanded] = useState<string | null>(null);

  const totalEntitlements = sections[0].items.reduce((s, i) => s + i.amount, 0);
  const totalDeductions = sections[1].items.reduce((s, i) => s + i.amount, 0);
  const totalAllotments = sections[2].items.reduce((s, i) => s + i.amount, 0);
  const netPay = totalEntitlements + totalDeductions + totalAllotments;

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
          <Text style={[styles.eyebrow, { color: colors.mutedForeground }]}>PRO TOOL</Text>
          <Text style={[styles.title, { color: colors.foreground }]}>LES Decoder</Text>
        </View>
        <View style={styles.spacer} />
      </View>

      <View style={[styles.infoCard, { backgroundColor: colors.goldFaint, borderColor: colors.gold + "20", borderRadius: colors.radius }]}>
        <Feather name="file-text" size={16} color={colors.primary} />
        <Text style={[styles.infoText, { color: colors.foreground }]}>
          Every LES line item explained in plain English. Showing example amounts for {payGrade} with {yos}+ years of service.
        </Text>
      </View>

      <View style={[styles.summaryCard, { backgroundColor: colors.primary + "10", borderColor: colors.primary + "30", borderRadius: colors.radius }]}>
        <View style={styles.summaryRow}>
          <View style={styles.summaryItem}>
            <Text style={[styles.summaryLabel, { color: colors.mutedForeground }]}>Entitlements</Text>
            <Text style={[styles.summaryAmount, { color: colors.primary }]}>{formatAmount(totalEntitlements)}</Text>
          </View>
          <View style={styles.summaryItem}>
            <Text style={[styles.summaryLabel, { color: colors.mutedForeground }]}>Deductions</Text>
            <Text style={[styles.summaryAmount, { color: colors.destructive }]}>{formatAmount(totalDeductions)}</Text>
          </View>
        </View>
        <View style={styles.summaryRow}>
          <View style={styles.summaryItem}>
            <Text style={[styles.summaryLabel, { color: colors.mutedForeground }]}>Allotments</Text>
            <Text style={[styles.summaryAmount, { color: colors.destructive }]}>{formatAmount(totalAllotments)}</Text>
          </View>
          <View style={styles.summaryItem}>
            <Text style={[styles.summaryLabel, { color: colors.mutedForeground }]}>Net Pay</Text>
            <Text style={[styles.summaryAmount, { color: colors.foreground }]}>{formatAmount(netPay)}</Text>
          </View>
        </View>
      </View>

      {sections.map((section) => {
        const isExpanded = expanded === section.title;
        const sectionTotal = section.items.reduce((s, i) => s + i.amount, 0);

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
              <View style={{ flex: 1 }}>
                <Text style={[styles.sectionTitle, { color: colors.foreground }]}>{section.title}</Text>
                <Text style={[styles.sectionDesc, { color: colors.mutedForeground }]}>{section.description}</Text>
              </View>
              {!section.isLeave && (
                <Text style={[styles.sectionAmount, { color: sectionTotal >= 0 ? colors.primary : colors.destructive }]}>
                  {formatAmount(sectionTotal)}
                </Text>
              )}
              <Feather
                name={isExpanded ? "chevron-up" : "chevron-down"}
                size={18}
                color={colors.mutedForeground}
              />
            </TouchableOpacity>

            {isExpanded && (
              <View style={[styles.sectionContent, { backgroundColor: colors.card, borderColor: colors.border, borderRadius: colors.radius }]}>
                {section.items.map((item, idx) => (
                  <View
                    key={item.code}
                    style={[
                      styles.lineItem,
                      { borderBottomColor: colors.border, borderBottomWidth: idx < section.items.length - 1 ? 1 : 0 },
                    ]}
                  >
                    <View style={styles.lineItemHeader}>
                      <View style={styles.lineItemLeft}>
                        <View style={[styles.codeBadge, { backgroundColor: colors.secondary }]}>
                          <Text style={[styles.codeText, { color: colors.mutedForeground }]}>{item.code}</Text>
                        </View>
                        <Text style={[styles.itemName, { color: colors.foreground }]}>{item.name}</Text>
                      </View>
                      <View style={styles.lineItemRight}>
                        <Text style={[styles.itemAmount, { color: item.amount < 0 ? colors.destructive : colors.foreground }]}>
                          {section.isLeave ? `${formatAmount(item.amount, true)} days` : formatAmount(item.amount)}
                        </Text>
                        {!section.isLeave && (
                          <Text style={[styles.taxBadge, { color: item.taxable ? colors.destructive : colors.primary }]}>
                            {item.taxable ? "Taxable" : "Tax-free"}
                          </Text>
                        )}
                      </View>
                    </View>
                    <Text style={[styles.itemDesc, { color: colors.mutedForeground }]}>{item.description}</Text>
                  </View>
                ))}
              </View>
            )}
          </View>
        );
      })}

      <View style={[styles.tipsCard, { backgroundColor: colors.card, borderColor: colors.border, borderRadius: colors.radius }]}>
        <Text style={[styles.tipsTitle, { color: colors.foreground }]}>Understanding Your LES</Text>
        {[
          "Your LES is produced on the 1st and 15th of each month on myPay.",
          "Review every LES for accuracy -- errors can cost you thousands.",
          "Tax-free allowances (BAH, BAS) are a significant benefit not on your W-2.",
          `Amounts shown are examples for ${payGrade}. Your actual amounts may vary.`,
        ].map((tip, i) => (
          <View key={i} style={styles.tipItem}>
            <Feather name="check-circle" size={12} color={colors.primary} style={{ marginTop: 2 }} />
            <Text style={[styles.tipText, { color: colors.mutedForeground }]}>{tip}</Text>
          </View>
        ))}
      </View>
    </ScrollView>
  );
}

export default function LESDecoderScreen() {
  return (
    <ProFeatureGate featureName="LES Decoder">
      <LesDecoderContent />
    </ProFeatureGate>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: { flexDirection: "row", alignItems: "center", paddingHorizontal: 16, paddingBottom: 14, borderBottomWidth: 1, gap: 12 },
  backBtn: { width: 40, height: 40, alignItems: "center", justifyContent: "center" },
  headerCenter: { flex: 1 },
  eyebrow: { fontSize: 9, fontFamily: "Inter_500Medium", letterSpacing: 2.5, textTransform: "uppercase", marginBottom: 2 },
  title: { fontSize: 22, fontFamily: "Inter_700Bold", letterSpacing: 0.5 },
  spacer: { width: 40 },
  infoCard: { flexDirection: "row", marginHorizontal: 16, marginTop: 16, padding: 14, gap: 12, alignItems: "flex-start", borderWidth: 1 },
  infoText: { flex: 1, fontSize: 13, fontFamily: "Inter_400Regular", lineHeight: 20 },
  summaryCard: { marginHorizontal: 16, marginTop: 12, padding: 16, gap: 12, borderWidth: 1 },
  summaryRow: { flexDirection: "row", gap: 12 },
  summaryItem: { flex: 1, alignItems: "center", gap: 2 },
  summaryLabel: { fontSize: 10, fontFamily: "Inter_500Medium", textTransform: "uppercase", letterSpacing: 1 },
  summaryAmount: { fontSize: 16, fontFamily: "Inter_700Bold" },
  section: { paddingHorizontal: 16, paddingTop: 8, gap: 4 },
  sectionHeader: { flexDirection: "row", alignItems: "center", padding: 14, gap: 10, borderWidth: 1 },
  sectionIcon: { width: 36, height: 36, borderRadius: 10, alignItems: "center", justifyContent: "center" },
  sectionTitle: { fontSize: 15, fontFamily: "Inter_600SemiBold" },
  sectionDesc: { fontSize: 11, fontFamily: "Inter_400Regular" },
  sectionAmount: { fontSize: 14, fontFamily: "Inter_700Bold", marginRight: 4 },
  sectionContent: { marginTop: 4, overflow: "hidden", borderWidth: 1 },
  lineItem: { padding: 14, gap: 6 },
  lineItemHeader: { flexDirection: "row", justifyContent: "space-between", alignItems: "flex-start" },
  lineItemLeft: { flexDirection: "row", alignItems: "center", gap: 6, flex: 1 },
  codeBadge: { paddingHorizontal: 6, paddingVertical: 2, borderRadius: 4 },
  codeText: { fontSize: 10, fontFamily: "Inter_600SemiBold" },
  itemName: { fontSize: 13, fontFamily: "Inter_600SemiBold", flexShrink: 1 },
  lineItemRight: { alignItems: "flex-end", gap: 2, marginLeft: 8 },
  itemAmount: { fontSize: 13, fontFamily: "Inter_700Bold" },
  taxBadge: { fontSize: 9, fontFamily: "Inter_500Medium" },
  itemDesc: { fontSize: 12, fontFamily: "Inter_400Regular", lineHeight: 18 },
  tipsCard: { marginHorizontal: 16, marginTop: 16, padding: 16, borderWidth: 1, gap: 8 },
  tipsTitle: { fontSize: 15, fontFamily: "Inter_600SemiBold", marginBottom: 4 },
  tipItem: { flexDirection: "row", gap: 8, alignItems: "flex-start" },
  tipText: { flex: 1, fontSize: 12, fontFamily: "Inter_400Regular", lineHeight: 18 },
});
