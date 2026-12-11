import { Feather } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import React, { useEffect, useMemo, useState } from "react";
import { Platform, ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import {
  computeSafeToSpend,
  parseMoneySetupForm,
  setupToForm,
  type MoneySetupErrors,
  type MoneySetupForm,
  type PayKind,
} from "@workspace/shared";
import { BLUE, DEEP, FONT, GlassBackground, GlassCard, RED } from "@/components/Glass";
import { localToday } from "@/components/SafeToSpendCard";
import { useColors } from "@/hooks/useColors";
import { clearMoneySetup, loadMoneySetup, saveMoneySetup } from "@/lib/moneySetupStore";

const PAY_OPTIONS: { value: PayKind; label: string }[] = [
  { value: "semimonthly", label: "1st and 15th" },
  { value: "biweekly", label: "Every 2 weeks" },
  { value: "weekly", label: "Every week" },
  { value: "monthly", label: "Once a month" },
];

const EMPTY_BILL = { name: "", amount: "", dueDay: "" };

const EMPTY_FORM: MoneySetupForm = {
  balance: "",
  payKind: "semimonthly",
  bills: [
    { name: "Rent", amount: "", dueDay: "1" },
    { name: "Phone", amount: "", dueDay: "" },
    { ...EMPTY_BILL },
  ],
  goalSetAside: "",
  cushion: "100",
};

/** The last 14 days (today first) as YYYY-MM-DD, for "when was your last payday?". */
function recentDays(today: string): string[] {
  const [y, m, d] = today.split("-").map(Number);
  return Array.from({ length: 14 }, (_, i) => new Date(Date.UTC(y, m - 1, d - i)).toISOString().slice(0, 10));
}

function dayLabel(iso: string): string {
  const [y, m, d] = iso.split("-").map(Number);
  return new Date(Date.UTC(y, m - 1, d)).toLocaleDateString("en-US", {
    timeZone: "UTC",
    weekday: "short",
    month: "short",
    day: "numeric",
  });
}

export default function MoneySetupScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const today = localToday();
  const [form, setForm] = useState<MoneySetupForm>(EMPTY_FORM);
  const [errors, setErrors] = useState<MoneySetupErrors>({});
  const [hasSaved, setHasSaved] = useState(false);

  useEffect(() => {
    loadMoneySetup().then((saved) => {
      if (saved) {
        const f = setupToForm(saved);
        setForm({ ...f, bills: [...f.bills, { ...EMPTY_BILL }] });
        setHasSaved(true);
      }
    });
  }, []);

  const set = (patch: Partial<MoneySetupForm>) => setForm((f) => ({ ...f, ...patch }));
  const setBill = (i: number, patch: Partial<(typeof EMPTY_BILL)>) =>
    setForm((f) => ({ ...f, bills: f.bills.map((b, j) => (j === i ? { ...b, ...patch } : b)) }));

  // Live preview of the number while typing (only when everything parses).
  const preview = useMemo(() => {
    const r = parseMoneySetupForm(form);
    return r.ok ? computeSafeToSpend({ today, ...r.setup }) : null;
  }, [form, today]);

  const onSave = async () => {
    const r = parseMoneySetupForm(form);
    if (!r.ok) {
      setErrors(r.errors);
      return;
    }
    setErrors({});
    await saveMoneySetup(r.setup);
    router.back();
  };

  const onUseSample = async () => {
    await clearMoneySetup();
    router.back();
  };

  const input = [styles.input, { color: DEEP, borderColor: "rgba(0,40,104,0.12)", backgroundColor: "rgba(255,255,255,0.7)" }];
  const label = [styles.label, { color: DEEP }];
  const help = [styles.help, { color: colors.mutedForeground }];
  const err = (msg?: string) => (msg ? <Text style={[styles.error, { color: colors.destructive }]}>{msg}</Text> : null);

  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
    <GlassBackground />
    <ScrollView
      style={{ flex: 1, backgroundColor: "transparent" }}
      contentContainerStyle={{ paddingBottom: insets.bottom + 40, paddingTop: Platform.OS === "web" ? 16 : insets.top + 8 }}
      keyboardShouldPersistTaps="handled"
    >
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} accessibilityRole="button" accessibilityLabel="Back" style={styles.back}>
          <Feather name="arrow-left" size={22} color={colors.foreground} />
        </TouchableOpacity>
        <Text style={[styles.title, { color: DEEP }]}>Your numbers</Text>
      </View>
      <Text style={[help, { paddingHorizontal: 16 }]}>
        Saved on this phone only. Takes about a minute. You can change it any time.
      </Text>

      <View style={styles.section}>
        <Text style={label}>How much is in your checking account right now?</Text>
        <TextInput
          style={input}
          value={form.balance}
          onChangeText={(t) => set({ balance: t })}
          placeholder="$1,250"
          placeholderTextColor={colors.mutedForeground}
          keyboardType="decimal-pad"
          accessibilityLabel="Checking account balance"
        />
        {err(errors.balance)}
      </View>

      <View style={styles.section}>
        <Text style={label}>When do you get paid?</Text>
        <View style={styles.chips}>
          {PAY_OPTIONS.map((o) => {
            const on = form.payKind === o.value;
            return (
              <TouchableOpacity
                key={o.value}
                onPress={() => set({ payKind: o.value })}
                style={[styles.chip, { borderColor: on ? DEEP : "rgba(0,40,104,0.12)", backgroundColor: on ? DEEP : "rgba(255,255,255,0.7)" }]}
                accessibilityRole="radio"
                accessibilityState={{ selected: on }}
              >
                <Text style={{ color: on ? colors.primaryForeground : colors.foreground, fontSize: 13 }}>{o.label}</Text>
              </TouchableOpacity>
            );
          })}
        </View>
        {form.payKind === "semimonthly" ? (
          <Text style={help}>If the 1st or 15th is a weekend, we count the Friday before.</Text>
        ) : null}
        {form.payKind === "biweekly" || form.payKind === "weekly" ? (
          <>
            <Text style={[help, { marginTop: 8 }]}>When was your last payday?</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginTop: 6 }}>
              {recentDays(today).map((d) => {
                const on = form.lastPayday === d;
                return (
                  <TouchableOpacity
                    key={d}
                    onPress={() => set({ lastPayday: d })}
                    style={[styles.chip, { marginRight: 6, borderColor: on ? DEEP : "rgba(0,40,104,0.12)", backgroundColor: on ? DEEP : "rgba(255,255,255,0.7)" }]}
                    accessibilityRole="radio"
                    accessibilityState={{ selected: on }}
                  >
                    <Text style={{ color: on ? colors.primaryForeground : colors.foreground, fontSize: 13 }}>{dayLabel(d)}</Text>
                  </TouchableOpacity>
                );
              })}
            </ScrollView>
          </>
        ) : null}
        {form.payKind === "monthly" ? (
          <TextInput
            style={[input, { marginTop: 8, width: 120 }]}
            value={form.monthlyDay ?? ""}
            onChangeText={(t) => set({ monthlyDay: t })}
            placeholder="Day, e.g. 3"
            placeholderTextColor={colors.mutedForeground}
            keyboardType="number-pad"
            accessibilityLabel="Day of the month you get paid"
          />
        ) : null}
        {err(errors.pay)}
      </View>

      <View style={styles.section}>
        <Text style={label}>Bills that repeat every month</Text>
        <Text style={help}>Name, amount, and the day of the month it's charged.</Text>
        {form.bills.map((b, i) => (
          <View key={i} style={styles.billRow}>
            <TextInput
              style={[input, styles.billInput, { flex: 2 }]}
              value={b.name}
              onChangeText={(t) => setBill(i, { name: t })}
              placeholder="Bill"
              placeholderTextColor={colors.mutedForeground}
              accessibilityLabel={`Bill ${i + 1} name`}
            />
            <TextInput
              style={[input, styles.billInput, { flex: 1.3 }]}
              value={b.amount}
              onChangeText={(t) => setBill(i, { amount: t })}
              placeholder="$"
              placeholderTextColor={colors.mutedForeground}
              keyboardType="decimal-pad"
              accessibilityLabel={`Bill ${i + 1} amount`}
            />
            <TextInput
              style={[input, styles.billInput, { flex: 0.9 }]}
              value={b.dueDay}
              onChangeText={(t) => setBill(i, { dueDay: t })}
              placeholder="Day"
              placeholderTextColor={colors.mutedForeground}
              keyboardType="number-pad"
              accessibilityLabel={`Bill ${i + 1} due day`}
            />
            <TouchableOpacity
              onPress={() => set({ bills: form.bills.filter((_, j) => j !== i) })}
              accessibilityRole="button"
              accessibilityLabel={`Remove bill ${i + 1}`}
              style={styles.remove}
            >
              <Feather name="x" size={16} color={colors.mutedForeground} />
            </TouchableOpacity>
          </View>
        ))}
        <TouchableOpacity onPress={() => set({ bills: [...form.bills, { ...EMPTY_BILL }] })} accessibilityRole="button">
          <Text style={[styles.link, { color: colors.primary }]}>+ Add a bill</Text>
        </TouchableOpacity>
        {err(errors.bills)}
      </View>

      <View style={[styles.section, styles.twoCol]}>
        <View style={{ flex: 1 }}>
          <Text style={label}>Save each payday</Text>
          <TextInput
            style={input}
            value={form.goalSetAside}
            onChangeText={(t) => set({ goalSetAside: t })}
            placeholder="$0"
            placeholderTextColor={colors.mutedForeground}
            keyboardType="decimal-pad"
            accessibilityLabel="Amount to save each payday"
          />
          {err(errors.goalSetAside)}
        </View>
        <View style={{ flex: 1 }}>
          <Text style={label}>Keep as a cushion</Text>
          <TextInput
            style={input}
            value={form.cushion}
            onChangeText={(t) => set({ cushion: t })}
            placeholder="$100"
            placeholderTextColor={colors.mutedForeground}
            keyboardType="decimal-pad"
            accessibilityLabel="Cushion to keep untouched"
          />
          {err(errors.cushion)}
        </View>
      </View>

      <GlassCard style={styles.preview} radius={28} depth={2}>
        {preview ? (
          <>
            <Text style={help}>Safe to spend until {dayLabel(preview.nextPayday)}</Text>
            <Text style={[styles.previewNumber, { color: preview.safeToSpend < 0 ? RED : BLUE }]}>
              {preview.safeToSpend < 0 ? "-" : ""}${Math.abs(Math.round(preview.safeToSpend)).toLocaleString("en-US")}
            </Text>
          </>
        ) : (
          <Text style={help}>Fill in your balance and payday to see your number.</Text>
        )}
      </GlassCard>

      <TouchableOpacity
        style={[styles.save, { backgroundColor: DEEP, borderRadius: 16 }]}
        onPress={onSave}
        accessibilityRole="button"
      >
        <Text style={[styles.saveText, { color: colors.primaryForeground }]}>Save my numbers</Text>
      </TouchableOpacity>
      {hasSaved ? (
        <TouchableOpacity onPress={onUseSample} accessibilityRole="button" style={{ alignItems: "center", marginTop: 14 }}>
          <Text style={[styles.link, { color: colors.mutedForeground }]}>Clear my numbers and show the sample</Text>
        </TouchableOpacity>
      ) : null}
    </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  header: { flexDirection: "row", alignItems: "center", paddingHorizontal: 8, paddingBottom: 6 },
  back: { padding: 8 },
  title: { fontSize: 26, letterSpacing: -0.5, fontFamily: FONT.display, marginLeft: 4 },
  section: { paddingHorizontal: 16, marginTop: 20 },
  twoCol: { flexDirection: "row", gap: 12 },
  label: { fontSize: 14, fontFamily: FONT.bold, marginBottom: 6 },
  help: { fontSize: 12, fontFamily: FONT.medium, lineHeight: 17 },
  error: { fontSize: 12, marginTop: 6 },
  input: { borderWidth: 1, borderRadius: 14, paddingHorizontal: 12, paddingVertical: 11, fontSize: 15, fontFamily: FONT.semibold },
  chips: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
  chip: { borderWidth: 1, borderRadius: 999, paddingHorizontal: 12, paddingVertical: 8 },
  billRow: { flexDirection: "row", gap: 6, alignItems: "center", marginTop: 8 },
  billInput: { minWidth: 0, width: 0 },
  remove: { padding: 6 },
  link: { fontSize: 14, fontFamily: FONT.bold, marginTop: 10 },
  preview: { marginHorizontal: 16, marginTop: 24, padding: 14 },
  previewNumber: { fontSize: 44, letterSpacing: -1.5, fontFamily: FONT.display, marginTop: 2 },
  save: { marginHorizontal: 16, marginTop: 16, paddingVertical: 14, alignItems: "center" },
  saveText: { fontSize: 15, fontFamily: FONT.bold },
});
