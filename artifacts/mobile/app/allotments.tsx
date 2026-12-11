import { Feather } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import React, { useState } from "react";
import {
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

import { useColors } from "@/hooks/useColors";

interface AllotmentRow {
  id: string;
  name: string;
  amount: string;
  type: "savings" | "loan" | "insurance" | "other";
}

const TYPE_ICONS: Record<string, keyof typeof Feather.glyphMap> = {
  savings: "trending-up",
  loan: "credit-card",
  insurance: "shield",
  other: "more-horizontal",
};

export default function AllotmentsScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const router = useRouter();

  const [rows, setRows] = useState<AllotmentRow[]>([
    { id: "1", name: "", amount: "", type: "savings" },
  ]);

  const addRow = () => {
    if (rows.length >= 6) return;
    setRows((prev) => [
      ...prev,
      { id: Date.now().toString(), name: "", amount: "", type: "savings" },
    ]);
  };

  const updateRow = (id: string, field: "name" | "amount", value: string) => {
    setRows((prev) => prev.map((r) => (r.id === id ? { ...r, [field]: value } : r)));
  };

  const removeRow = (id: string) => {
    setRows((prev) => prev.filter((r) => r.id !== id));
  };

  const cycleType = (id: string) => {
    const types: AllotmentRow["type"][] = ["savings", "loan", "insurance", "other"];
    setRows((prev) =>
      prev.map((r) => {
        if (r.id !== id) return r;
        const idx = types.indexOf(r.type);
        return { ...r, type: types[(idx + 1) % types.length] };
      })
    );
  };

  const totalAllotments = rows.reduce((sum, r) => sum + (parseFloat(r.amount) || 0), 0);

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
          <Text style={[styles.eyebrow, { color: colors.mutedForeground }]}>LES ANALYSIS</Text>
          <Text style={[styles.title, { color: colors.foreground }]}>Allotment Auditor</Text>
        </View>
        <View style={styles.spacer} />
      </View>

      <View style={[styles.totalStrip, { backgroundColor: colors.goldFaint, borderColor: colors.gold + "2E" }]}>
        <Text style={[styles.totalLabel, { color: colors.mutedForeground }]}>TOTAL ALLOTMENTS</Text>
        <Text style={[styles.totalAmount, { color: colors.gold }]}>${totalAllotments.toFixed(2)}</Text>
      </View>

      <View style={[styles.infoCard, { ...glassSurface, backgroundColor: colors.card, borderColor: colors.border, borderRadius: colors.radius }]}>
        <Feather name="info" size={14} color={colors.primary} />
        <Text style={[styles.infoText, { color: colors.mutedForeground }]}>
          Enter each allotment from your LES. Tap the icon to change the type. MilFi will flag any potential issues.
        </Text>
      </View>

      <View style={styles.rowsSection}>
        <Text style={[styles.sectionLabel, { color: colors.mutedForeground }]}>YOUR ALLOTMENTS ({rows.length}/6)</Text>
        {rows.map((row) => (
          <View key={row.id} style={[styles.allotRow, { ...glassSurface, backgroundColor: colors.card, borderColor: colors.border, borderRadius: colors.radius }]}>
            <TouchableOpacity
              style={[styles.typeBtn, { backgroundColor: colors.primary + "14" }]}
              onPress={() => cycleType(row.id)}
            >
              <Feather name={TYPE_ICONS[row.type]} size={16} color={colors.primary} />
            </TouchableOpacity>
            <View style={styles.allotInputs}>
              <TextInput
                style={[styles.nameInput, { color: colors.foreground, borderBottomColor: colors.border }]}
                placeholder="Allotment name"
                placeholderTextColor={colors.mutedForeground}
                value={row.name}
                onChangeText={(v) => updateRow(row.id, "name", v)}
              />
              <View style={styles.amountRow}>
                <Text style={[styles.dollarSign, { color: colors.gold }]}>$</Text>
                <TextInput
                  style={[styles.amountInput, { color: colors.foreground }]}
                  placeholder="0.00"
                  placeholderTextColor={colors.mutedForeground}
                  keyboardType="numeric"
                  value={row.amount}
                  onChangeText={(v) => updateRow(row.id, "amount", v)}
                />
              </View>
            </View>
            <TouchableOpacity onPress={() => removeRow(row.id)} style={styles.removeBtn}>
              <Feather name="x" size={16} color={colors.destructive} />
            </TouchableOpacity>
          </View>
        ))}

        {rows.length < 6 && (
          <TouchableOpacity
            style={[styles.addRowBtn, { borderColor: colors.border, borderRadius: colors.radius }]}
            onPress={addRow}
          >
            <Feather name="plus" size={16} color={colors.gold} />
            <Text style={[styles.addRowText, { color: colors.gold }]}>Add Allotment</Text>
          </TouchableOpacity>
        )}
      </View>

      <View style={[styles.tipCard, { backgroundColor: colors.goldFaint, borderColor: colors.gold + "20", borderRadius: colors.radius }]}>
        <Feather name="zap" size={14} color={colors.gold} />
        <Text style={[styles.tipText, { color: colors.foreground }]}>
          Consider redirecting orphaned allotments to TSP, SDP, or a high-yield savings account for better returns.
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
  totalStrip: {
    marginHorizontal: 16,
    marginTop: 12,
    borderRadius: 8,
    borderWidth: 1,
    padding: 14,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  totalLabel: { fontSize: 8, fontFamily: "PlusJakartaSans_600SemiBold", letterSpacing: 2 },
  totalAmount: { fontSize: 18, fontFamily: "PlusJakartaSans_700Bold", letterSpacing: 0.5 },
  infoCard: {
    marginHorizontal: 16,
    marginTop: 12,
    padding: 14,
    flexDirection: "row",
    gap: 10,
    borderWidth: 1,
    alignItems: "flex-start",
  },
  infoText: { flex: 1, fontSize: 12, fontFamily: "PlusJakartaSans_400Regular", lineHeight: 18 },
  rowsSection: { paddingHorizontal: 16, paddingTop: 18, gap: 8 },
  sectionLabel: { fontSize: 9, fontFamily: "PlusJakartaSans_600SemiBold", letterSpacing: 3, marginBottom: 4 },
  allotRow: {
    flexDirection: "row",
    alignItems: "center",
    padding: 12,
    gap: 10,
    borderWidth: 1,
  },
  typeBtn: { width: 38, height: 38, borderRadius: 10, alignItems: "center", justifyContent: "center" },
  allotInputs: { flex: 1, gap: 6 },
  nameInput: { fontSize: 14, fontFamily: "PlusJakartaSans_500Medium", borderBottomWidth: 1, paddingBottom: 4 },
  amountRow: { flexDirection: "row", alignItems: "center", gap: 4 },
  dollarSign: { fontSize: 16, fontFamily: "PlusJakartaSans_700Bold" },
  amountInput: { flex: 1, fontSize: 16, fontFamily: "PlusJakartaSans_600SemiBold" },
  removeBtn: { width: 30, height: 30, alignItems: "center", justifyContent: "center" },
  addRowBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    padding: 14,
    gap: 8,
    borderWidth: 1,
    borderStyle: "dashed",
  },
  addRowText: { fontSize: 12, fontFamily: "PlusJakartaSans_600SemiBold", letterSpacing: 1 },
  tipCard: {
    marginHorizontal: 16,
    marginTop: 18,
    padding: 14,
    flexDirection: "row",
    gap: 10,
    borderWidth: 1,
    alignItems: "flex-start",
  },
  tipText: { flex: 1, fontSize: 12, fontFamily: "PlusJakartaSans_400Regular", lineHeight: 18 },
});
