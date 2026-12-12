import { Feather } from "@expo/vector-icons";
import AsyncStorage from "@react-native-async-storage/async-storage";
import * as Haptics from "expo-haptics";
import { useRouter } from "expo-router";
import React, { useCallback, useEffect, useState } from "react";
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

import { ProFeatureGate } from "@/components/ProFeatureGate";
import { useColors } from "@/hooks/useColors";

const STORAGE_KEY = "@milfi_scra_checklist";

interface ChecklistItem {
  id: string;
  title: string;
  description: string;
  category: string;
}

const CHECKLIST_ITEMS: ChecklistItem[] = [
  { id: "verify_eligibility", title: "Verify SCRA Eligibility", description: "Confirm your active duty status and obtain copies of your military orders.", category: "Getting Started" },
  { id: "get_orders", title: "Get Certified Military Orders", description: "Request certified copies of your orders from your unit S-1/admin office.", category: "Getting Started" },
  { id: "list_debts", title: "List All Pre-Service Debts", description: "Compile all debts (mortgages, auto loans, credit cards, student loans) originated before activation.", category: "Getting Started" },

  { id: "mortgage_rate", title: "Request Mortgage Rate Cap", description: "Send written request to your mortgage servicer with copy of orders to reduce rate to 6%.", category: "Interest Rate Cap (6%)" },
  { id: "auto_rate", title: "Request Auto Loan Rate Cap", description: "Contact your auto lender's military benefits department to invoke the SCRA 6% rate cap.", category: "Interest Rate Cap (6%)" },
  { id: "credit_card_rate", title: "Request Credit Card Rate Cap", description: "Contact each credit card company to cap interest at 6% on pre-service balances.", category: "Interest Rate Cap (6%)" },
  { id: "student_loan_rate", title: "Request Student Loan Rate Cap", description: "Contact your student loan servicer for SCRA rate reduction on pre-service loans.", category: "Interest Rate Cap (6%)" },

  { id: "review_leases", title: "Review Lease Termination Rights", description: "Identify any leases you may need to terminate (residential, vehicle, equipment).", category: "Lease & Contract Protections" },
  { id: "cell_contracts", title: "Review Cell Phone Contracts", description: "You can terminate cell contracts without fees if deploying or PCSing where service unavailable.", category: "Lease & Contract Protections" },
  { id: "storage_protection", title: "Set Up Property Storage", description: "Place personal property in storage with SCRA protections if deploying.", category: "Lease & Contract Protections" },

  { id: "tax_residency", title: "Verify Tax Residency Status", description: "Confirm your state of legal residence for tax purposes. Spouses may use service member's SLR under MSRRA.", category: "Tax & Legal" },
  { id: "foreclosure_check", title: "Check Foreclosure Protections", description: "Ensure your mortgage company is aware of your active duty status for foreclosure protection.", category: "Tax & Legal" },
  { id: "default_judgment", title: "Review Default Judgment Protections", description: "Courts must appoint an attorney before entering default judgments against active duty members.", category: "Tax & Legal" },

  { id: "document_savings", title: "Document All Savings", description: "Track all rate reductions and savings for your records.", category: "Documentation" },
  { id: "keep_copies", title: "Keep Copies of All Correspondence", description: "Save copies of all letters sent to lenders and their responses.", category: "Documentation" },
  { id: "legal_consultation", title: "Visit Legal Assistance Office", description: "Schedule consultation with installation JAG for personalized SCRA guidance.", category: "Documentation" },
];

function ScraMonitorContent() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const router = useRouter();

  const [completedItems, setCompletedItems] = useState<Set<string>>(new Set());

  useEffect(() => {
    AsyncStorage.getItem(STORAGE_KEY).then((data) => {
      if (data) setCompletedItems(new Set(JSON.parse(data)));
    });
  }, []);

  const toggleItem = useCallback((id: string) => {
    if (Platform.OS !== "web") Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    setCompletedItems((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      AsyncStorage.setItem(STORAGE_KEY, JSON.stringify([...next]));
      return next;
    });
  }, []);

  const categories = [...new Set(CHECKLIST_ITEMS.map((i) => i.category))];
  const totalItems = CHECKLIST_ITEMS.length;
  const completedCount = completedItems.size;
  const progress = totalItems > 0 ? completedCount / totalItems : 0;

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
          <Text style={[styles.title, { color: colors.foreground }]}>SCRA Monitor</Text>
        </View>
        <View style={styles.spacer} />
      </View>

      <View style={[styles.banner, { backgroundColor: colors.primary, borderRadius: colors.radius * 1.5 }]}>
        <Feather name="shield" size={28} color={colors.primaryForeground} />
        <View style={styles.bannerText}>
          <Text style={[styles.bannerTitle, { color: colors.primaryForeground }]}>
            SCRA Action Tracker
          </Text>
          <Text style={[styles.bannerDesc, { color: colors.primaryForeground + "CC" }]}>
            Track your progress claiming SCRA protections. Check off each item as you complete it.
          </Text>
        </View>
      </View>

      <View style={[styles.progressCard, { ...glassSurface, backgroundColor: colors.card, borderColor: colors.border, borderRadius: colors.radius }]}>
        <View style={styles.progressHeader}>
          <Text style={[styles.progressTitle, { color: colors.foreground }]}>Overall Progress</Text>
          <Text style={[styles.progressCount, { color: colors.primary }]}>
            {completedCount}/{totalItems}
          </Text>
        </View>
        <View style={[styles.progressBar, { backgroundColor: colors.secondary }]}>
          <View style={[styles.progressFill, { backgroundColor: colors.primary, width: `${progress * 100}%` }]} />
        </View>
        <Text style={[styles.progressPercent, { color: colors.mutedForeground }]}>
          {Math.round(progress * 100)}% complete
        </Text>
      </View>

      {categories.map((category) => {
        const items = CHECKLIST_ITEMS.filter((i) => i.category === category);
        const catCompleted = items.filter((i) => completedItems.has(i.id)).length;

        return (
          <View key={category} style={styles.categorySection}>
            <View style={styles.categoryHeader}>
              <Text style={[styles.categoryTitle, { color: colors.mutedForeground }]}>
                {category.toUpperCase()}
              </Text>
              <Text style={[styles.categoryCount, { color: colors.mutedForeground }]}>
                {catCompleted}/{items.length}
              </Text>
            </View>

            {items.map((item) => {
              const isCompleted = completedItems.has(item.id);
              return (
                <TouchableOpacity
                  key={item.id}
                  style={[
                    styles.checklistItem,
                    {
                      ...glassSurface, backgroundColor: colors.card,
                      borderColor: isCompleted ? colors.success + "30" : colors.border,
                      borderRadius: colors.radius,
                    },
                  ]}
                  onPress={() => toggleItem(item.id)}
                  activeOpacity={0.7}
                >
                  <View
                    style={[
                      styles.checkbox,
                      {
                        backgroundColor: isCompleted ? colors.success : "transparent",
                        borderColor: isCompleted ? colors.success : colors.mutedForeground,
                      },
                    ]}
                  >
                    {isCompleted && <Feather name="check" size={12} color={colors.successForeground} />}
                  </View>
                  <View style={styles.checklistContent}>
                    <Text
                      style={[
                        styles.checklistTitle,
                        {
                          color: isCompleted ? colors.mutedForeground : colors.foreground,
                          textDecorationLine: isCompleted ? "line-through" : "none",
                        },
                      ]}
                    >
                      {item.title}
                    </Text>
                    <Text style={[styles.checklistDesc, { color: colors.mutedForeground }]}>
                      {item.description}
                    </Text>
                  </View>
                </TouchableOpacity>
              );
            })}
          </View>
        );
      })}

      <View style={[styles.disclaimer, { backgroundColor: colors.warning + "15", borderRadius: colors.radius }]}>
        <Feather name="alert-triangle" size={16} color={colors.warning} />
        <Text style={[styles.disclaimerText, { color: colors.foreground }]}>
          This information is for educational purposes only and does not constitute legal advice. Consult with your installation's legal assistance office for specific guidance.
        </Text>
      </View>
    </ScrollView>
  );
}

export default function SCRAMonitorScreen() {
  return (
    <ProFeatureGate featureName="SCRA Monitor">
      <ScraMonitorContent />
    </ProFeatureGate>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: { flexDirection: "row", alignItems: "center", paddingHorizontal: 16, paddingBottom: 14, borderBottomWidth: 1, gap: 12 },
  backBtn: { width: 40, height: 40, alignItems: "center", justifyContent: "center" },
  headerCenter: { flex: 1 },
  eyebrow: { fontSize: 9, fontFamily: "PlusJakartaSans_500Medium", letterSpacing: 2.5, textTransform: "uppercase", marginBottom: 2 },
  title: { fontSize: 22, fontFamily: "PlusJakartaSans_700Bold", letterSpacing: 0.5 },
  spacer: { width: 40 },
  banner: { flexDirection: "row", marginHorizontal: 16, marginTop: 16, padding: 20, gap: 16, alignItems: "flex-start" },
  bannerText: { flex: 1, gap: 6 },
  bannerTitle: { fontSize: 18, fontFamily: "PlusJakartaSans_700Bold" },
  bannerDesc: { fontSize: 13, fontFamily: "PlusJakartaSans_400Regular", lineHeight: 20 },
  progressCard: { marginHorizontal: 16, marginTop: 12, padding: 16, borderWidth: 1, gap: 8 },
  progressHeader: { flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
  progressTitle: { fontSize: 14, fontFamily: "PlusJakartaSans_600SemiBold" },
  progressCount: { fontSize: 14, fontFamily: "PlusJakartaSans_700Bold" },
  progressBar: { height: 8, borderRadius: 4, overflow: "hidden" },
  progressFill: { height: "100%", borderRadius: 4 },
  progressPercent: { fontSize: 12, fontFamily: "PlusJakartaSans_400Regular" },
  categorySection: { paddingHorizontal: 16, paddingTop: 20, gap: 8 },
  categoryHeader: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: 4 },
  categoryTitle: { fontSize: 9, fontFamily: "PlusJakartaSans_600SemiBold", letterSpacing: 3 },
  categoryCount: { fontSize: 11, fontFamily: "PlusJakartaSans_500Medium" },
  checklistItem: { flexDirection: "row", padding: 14, gap: 12, alignItems: "flex-start", borderWidth: 1 },
  checkbox: { width: 22, height: 22, borderRadius: 6, borderWidth: 2, alignItems: "center", justifyContent: "center", marginTop: 1 },
  checklistContent: { flex: 1, gap: 4 },
  checklistTitle: { fontSize: 14, fontFamily: "PlusJakartaSans_600SemiBold" },
  checklistDesc: { fontSize: 12, fontFamily: "PlusJakartaSans_400Regular", lineHeight: 18 },
  disclaimer: { flexDirection: "row", marginHorizontal: 16, marginTop: 20, padding: 16, gap: 12, alignItems: "flex-start" },
  disclaimerText: { flex: 1, fontSize: 12, fontFamily: "PlusJakartaSans_400Regular", lineHeight: 18 },
});
