import { Feather } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import React, { useCallback, useState } from "react";
import {
  ActivityIndicator,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { glassSurface } from "@/components/Glass";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { useBudget } from "@/context/BudgetContext";
import { useColors } from "@/hooks/useColors";
import { fetchLiabilities } from "@/lib/api";

export default function DTICalculatorScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { profile } = useBudget();

  const [grossIncome, setGrossIncome] = useState("");
  const [housingPayment, setHousingPayment] = useState("");
  const [carPayment, setCarPayment] = useState("");
  const [studentLoans, setStudentLoans] = useState("");
  const [creditCards, setCreditCards] = useState("");
  const [otherDebts, setOtherDebts] = useState("");
  const [importingPlaid, setImportingPlaid] = useState(false);
  const [plaidImported, setPlaidImported] = useState(false);

  const importFromPlaid = useCallback(async () => {
    setImportingPlaid(true);
    try {
      const liabilities = await fetchLiabilities();
      let mortgageTotal = 0;
      let studentTotal = 0;
      let creditTotal = 0;
      let otherTotal = 0;

      for (const l of liabilities) {
        const payment = l.minimumPayment ?? 0;
        if (l.type === "mortgage") {
          mortgageTotal += payment;
        } else if (l.type === "student_loan") {
          studentTotal += payment;
        } else if (l.type === "credit_card") {
          creditTotal += payment;
        } else {
          otherTotal += payment;
        }
      }

      if (mortgageTotal > 0) setHousingPayment(mortgageTotal.toFixed(0));
      if (studentTotal > 0) setStudentLoans(studentTotal.toFixed(0));
      if (creditTotal > 0) setCreditCards(creditTotal.toFixed(0));
      if (otherTotal > 0) setOtherDebts(otherTotal.toFixed(0));
      setPlaidImported(true);
    } catch {
      console.warn("Failed to import Plaid liabilities");
    } finally {
      setImportingPlaid(false);
    }
  }, []);

  const income = parseFloat(grossIncome) || 0;
  const totalDebt =
    (parseFloat(housingPayment) || 0) +
    (parseFloat(carPayment) || 0) +
    (parseFloat(studentLoans) || 0) +
    (parseFloat(creditCards) || 0) +
    (parseFloat(otherDebts) || 0);
  const dtiRatio = income > 0 ? (totalDebt / income) * 100 : 0;

  const getRating = () => {
    if (dtiRatio === 0) return { label: "ENTER DATA", color: colors.mutedForeground };
    if (dtiRatio < 20) return { label: "EXCELLENT", color: colors.success };
    if (dtiRatio < 36) return { label: "GOOD", color: colors.gold };
    if (dtiRatio < 43) return { label: "CAUTION", color: colors.warning };
    return { label: "HIGH RISK", color: colors.destructive };
  };
  const rating = getRating();

  const webTopPad = Platform.OS === "web" ? 67 : 0;

  return (
    <ScrollView
      style={[styles.container, { backgroundColor: colors.background }]}
      contentContainerStyle={{
        paddingBottom: Platform.OS === "web" ? 34 : insets.bottom + 40,
        paddingTop: webTopPad,
      }}
      showsVerticalScrollIndicator={false}
      keyboardShouldPersistTaps="handled"
    >
      <View style={[styles.header, { borderBottomColor: colors.border, paddingTop: Platform.OS === "web" ? 16 : insets.top + 16 }]}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
          <Feather name="arrow-left" size={22} color={colors.foreground} />
        </TouchableOpacity>
        <View style={styles.headerCenter}>
          <Text style={[styles.eyebrow, { color: colors.mutedForeground }]}>DEBT ANALYSIS</Text>
          <Text style={[styles.title, { color: colors.foreground }]}>DTI Calculator</Text>
        </View>
        <View style={styles.spacer} />
      </View>

      <View style={[styles.resultCard, { backgroundColor: colors.surfaceUp, borderColor: rating.color + "40", borderRadius: colors.radius }]}>
        <View style={[styles.resultAccent, { backgroundColor: rating.color }]} />
        <Text style={[styles.resultLabel, { color: colors.mutedForeground }]}>DEBT-TO-INCOME RATIO</Text>
        <Text style={[styles.resultValue, { color: rating.color }]}>
          {dtiRatio.toFixed(1)}%
        </Text>
        <View style={[styles.ratingBadge, { backgroundColor: rating.color + "20" }]}>
          <Text style={[styles.ratingText, { color: rating.color }]}>{rating.label}</Text>
        </View>
      </View>

      <View style={styles.formSection}>
        <Text style={[styles.sectionLabel, { color: colors.mutedForeground }]}>MONTHLY INCOME</Text>
        <View style={[styles.inputRow, { ...glassSurface, backgroundColor: colors.card, borderColor: colors.border, borderRadius: colors.radius }]}>
          <Feather name="dollar-sign" size={16} color={colors.gold} />
          <TextInput
            style={[styles.input, { color: colors.foreground }]}
            placeholder="Gross monthly income"
            placeholderTextColor={colors.mutedForeground}
            keyboardType="numeric"
            value={grossIncome}
            onChangeText={setGrossIncome}
          />
        </View>
      </View>

      <View style={styles.formSection}>
        <View style={styles.debtHeader}>
          <Text style={[styles.sectionLabel, { color: colors.mutedForeground }]}>MONTHLY DEBTS</Text>
          <TouchableOpacity
            onPress={importFromPlaid}
            disabled={importingPlaid}
            style={[styles.importBtn, { borderColor: colors.primary + "40", borderRadius: colors.radius }]}
            activeOpacity={0.7}
          >
            {importingPlaid ? (
              <ActivityIndicator size="small" color={colors.primary} />
            ) : (
              <Feather name="download" size={14} color={colors.primary} />
            )}
            <Text style={[styles.importBtnText, { color: colors.primary }]}>
              {plaidImported ? "Imported" : importingPlaid ? "Importing..." : "Import from Plaid"}
            </Text>
          </TouchableOpacity>
        </View>
        {[
          { label: "Housing / Rent", value: housingPayment, setter: setHousingPayment, icon: "home" as const },
          { label: "Car payment", value: carPayment, setter: setCarPayment, icon: "truck" as const },
          { label: "Student loans", value: studentLoans, setter: setStudentLoans, icon: "book" as const },
          { label: "Credit cards (min)", value: creditCards, setter: setCreditCards, icon: "credit-card" as const },
          { label: "Other debts", value: otherDebts, setter: setOtherDebts, icon: "more-horizontal" as const },
        ].map((field) => (
          <View key={field.label} style={[styles.inputRow, { ...glassSurface, backgroundColor: colors.card, borderColor: colors.border, borderRadius: colors.radius }]}>
            <Feather name={field.icon} size={16} color={colors.primary} />
            <TextInput
              style={[styles.input, { color: colors.foreground }]}
              placeholder={field.label}
              placeholderTextColor={colors.mutedForeground}
              keyboardType="numeric"
              value={field.value}
              onChangeText={field.setter}
            />
          </View>
        ))}
      </View>

      <View style={[styles.infoCard, { ...glassSurface, backgroundColor: colors.card, borderColor: colors.border, borderRadius: colors.radius }]}>
        <Text style={[styles.infoEyebrow, { color: colors.mutedForeground }]}>DTI GUIDELINES</Text>
        <View style={styles.infoRows}>
          {[
            { range: "Under 20%", status: "Excellent", color: colors.success },
            { range: "20-36%", status: "Good", color: colors.gold },
            { range: "36-43%", status: "Caution", color: colors.warning },
            { range: "Over 43%", status: "High Risk", color: colors.destructive },
          ].map((item) => (
            <View key={item.range} style={styles.infoRow}>
              <View style={[styles.infoDot, { backgroundColor: item.color }]} />
              <Text style={[styles.infoRange, { color: colors.foreground }]}>{item.range}</Text>
              <Text style={[styles.infoStatus, { color: colors.mutedForeground }]}>{item.status}</Text>
            </View>
          ))}
        </View>
        <Text style={[styles.infoNote, { color: colors.mutedForeground }]}>
          VA loans typically require a DTI of 41% or less. Conventional loans generally require under 43%.
        </Text>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 16,
    paddingBottom: 14,
    borderBottomWidth: 1,
    gap: 12,
  },
  backBtn: { width: 40, height: 40, alignItems: "center", justifyContent: "center" },
  headerCenter: { flex: 1 },
  eyebrow: { fontSize: 9, fontFamily: "PlusJakartaSans_500Medium", letterSpacing: 2.5 },
  title: { fontSize: 22, fontFamily: "PlusJakartaSans_700Bold", letterSpacing: 0.5 },
  spacer: { width: 40 },
  resultCard: {
    marginHorizontal: 16,
    marginTop: 16,
    padding: 24,
    alignItems: "center",
    gap: 6,
    borderWidth: 1,
    overflow: "hidden",
    position: "relative",
  },
  resultAccent: { position: "absolute", top: 0, left: 0, right: 0, height: 2, opacity: 0.6 },
  resultLabel: { fontSize: 9, fontFamily: "PlusJakartaSans_600SemiBold", letterSpacing: 2.5 },
  resultValue: { fontSize: 44, fontFamily: "PlusJakartaSans_700Bold", letterSpacing: -1 },
  ratingBadge: { paddingHorizontal: 12, paddingVertical: 4, borderRadius: 6 },
  ratingText: { fontSize: 9, fontFamily: "PlusJakartaSans_700Bold", letterSpacing: 2 },
  formSection: { paddingHorizontal: 16, paddingTop: 18, gap: 8 },
  sectionLabel: { fontSize: 9, fontFamily: "PlusJakartaSans_600SemiBold", letterSpacing: 3, marginBottom: 2 },
  debtHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  importBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingVertical: 6,
    paddingHorizontal: 10,
    borderWidth: 1,
  },
  importBtnText: {
    fontSize: 12,
    fontFamily: "PlusJakartaSans_500Medium",
  },
  inputRow: {
    flexDirection: "row",
    alignItems: "center",
    padding: 14,
    gap: 10,
    borderWidth: 1,
  },
  input: { flex: 1, fontSize: 15, fontFamily: "PlusJakartaSans_500Medium" },
  infoCard: { marginHorizontal: 16, marginTop: 20, padding: 16, gap: 12, borderWidth: 1 },
  infoEyebrow: { fontSize: 9, fontFamily: "PlusJakartaSans_600SemiBold", letterSpacing: 2 },
  infoRows: { gap: 8 },
  infoRow: { flexDirection: "row", alignItems: "center", gap: 8 },
  infoDot: { width: 8, height: 8, borderRadius: 4 },
  infoRange: { fontSize: 13, fontFamily: "PlusJakartaSans_600SemiBold", width: 80 },
  infoStatus: { fontSize: 13, fontFamily: "PlusJakartaSans_400Regular" },
  infoNote: { fontSize: 11, fontFamily: "PlusJakartaSans_400Regular", lineHeight: 16 },
});
