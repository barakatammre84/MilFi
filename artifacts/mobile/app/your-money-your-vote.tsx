import { Feather } from "@expo/vector-icons";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { useRouter } from "expo-router";
import React, { useEffect, useMemo, useState } from "react";
import { Linking, Platform, ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { useGetCouldBecomeLaw } from "@workspace/api-client-react";
import {
  BUDGET_FY2026,
  BUDGET_SOURCES,
  type CouldBecomeLawBill,
  type FilingStatus,
  type PayEvery,
  PERIODS,
  SET_BY_WORDS,
  TAXES_2026,
  parseMoney,
  paycheckTaxes,
  sortBillsForMoney,
  taxReceipt,
  yourShareOfBill,
} from "@workspace/shared";

import { BLUE, FONT, GOLD, GlassCard, RED } from "@/components/Glass";
import { useColors } from "@/hooks/useColors";
import { loadMoneySetup } from "@/lib/moneySetupStore";

const KEY = "@milfi_tax_profile";
const OUR_CIVICS = "https://ourcivics.us";

interface TaxProfile {
  gross: string;
  every: PayEvery;
  status: FilingStatus;
  kids: number;
}

const SAMPLE: TaxProfile = { gross: "2400", every: "biweekly", status: "single", kids: 0 };

const EVERY_LABEL: Record<PayEvery, string> = { weekly: "Weekly", biweekly: "Every 2 weeks", semimonthly: "Twice a month", monthly: "Monthly" };
const STATUS_LABEL: Record<FilingStatus, string> = { single: "Single", married: "Married", head: "Head of household" };

const usd = (n: number) => `$${Math.round(n).toLocaleString("en-US")}`;
const usdCents = (n: number) => `$${n.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
function tiny(n: number) {
  const a = Math.abs(n);
  if (a >= 1) return `about ${usdCents(a)}`;
  const c = a * 100;
  return c >= 0.1 ? `about ${c.toFixed(1)} cents` : "less than a tenth of a cent";
}

function Chips<T extends string>({ value, options, onChange }: { value: T; options: Record<T, string>; onChange: (v: T) => void }) {
  const colors = useColors();
  return (
    <View style={styles.chips}>
      {(Object.keys(options) as T[]).map((k) => {
        const on = k === value;
        return (
          <TouchableOpacity
            key={k}
            onPress={() => onChange(k)}
            style={[styles.chip, on ? { backgroundColor: BLUE, borderColor: BLUE } : { borderColor: colors.border }]}
            accessibilityRole="button"
            accessibilityState={{ selected: on }}
          >
            <Text style={[styles.chipText, { color: on ? "#FFFFFF" : colors.foreground }]}>{options[k]}</Text>
          </TouchableOpacity>
        );
      })}
    </View>
  );
}

function BillCard({ bill, yearlyTaxes }: { bill: CouldBecomeLawBill; yearlyTaxes: number }) {
  const colors = useColors();
  const share = yourShareOfBill(bill.price, yearlyTaxes, BUDGET_FY2026.totals.receipts);
  const link = bill.receipt_url ? (bill.receipt_url.startsWith("http") ? bill.receipt_url : OUR_CIVICS + bill.receipt_url) : bill.congress_gov;
  return (
    <GlassCard style={styles.bill}>
      <View style={styles.billTop}>
        <Text style={styles.billLabel}>{bill.label}</Text>
        <Text style={[styles.billStatus, { color: colors.mutedForeground }]}>{bill.status_label}</Text>
      </View>
      <Text style={[styles.billTitle, { color: colors.foreground }]} numberOfLines={3}>{bill.title}</Text>
      {bill.price ? (
        <Text style={[styles.billLine, { color: colors.foreground }]}>
          <Text style={{ fontFamily: FONT.bold }}>Cost: </Text>
          {bill.price.headline} {bill.price.what} ({bill.price.period}, CBO)
        </Text>
      ) : null}
      {share ? (
        <Text style={[styles.billLine, { color: BLUE }]}>
          <Text style={{ fontFamily: FONT.bold }}>Your share: </Text>
          {tiny(share.perYear)} a year{share.saves ? " saved" : ""}, in proportion to the taxes you pay.
        </Text>
      ) : null}
      {bill.family ? (
        <Text style={[styles.billLine, { color: colors.mutedForeground }]} numberOfLines={2}>
          <Text style={{ fontFamily: FONT.bold }}>Touches: </Text>
          {bill.family}
        </Text>
      ) : null}
      <Text style={[styles.billLine, { color: colors.mutedForeground }]}>{bill.next}</Text>
      <TouchableOpacity onPress={() => Linking.openURL(link)} accessibilityRole="link">
        <Text style={styles.link}>{bill.receipt_url ? "Read the bill receipt on Our Civics" : "Read it on Congress.gov"}</Text>
      </TouchableOpacity>
    </GlassCard>
  );
}

export default function YourMoneyYourVoteScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const router = useRouter();

  const [profile, setProfile] = useState<TaxProfile | null>(null);
  const [draft, setDraft] = useState<TaxProfile>(SAMPLE);
  const [editing, setEditing] = useState(false);
  const [showAll, setShowAll] = useState(false);

  useEffect(() => {
    (async () => {
      const raw = await AsyncStorage.getItem(KEY);
      if (raw) {
        try {
          const p = JSON.parse(raw) as TaxProfile;
          setProfile(p);
          setDraft(p);
          return;
        } catch {
          /* fall through to defaults */
        }
      }
      // Start from the pay schedule they already gave us.
      const setup = await loadMoneySetup();
      if (setup) setDraft((d) => ({ ...d, gross: "", every: setup.schedule.kind as PayEvery }));
    })();
  }, []);

  const active = profile ?? SAMPLE;
  const isSample = !profile;
  const gross = parseMoney(active.gross, 0);
  const pay = useMemo(() => paycheckTaxes(TAXES_2026, { every: active.every, gross, status: active.status, kids: active.kids }), [active, gross]);
  const receipt = useMemo(() => taxReceipt(BUDGET_FY2026, pay), [pay]);
  const lines = [...receipt.payroll, ...receipt.income].filter((l) => l.amount > 0).sort((a, b) => b.amount - a.amount);
  const shown = showAll ? lines : lines.slice(0, 6);
  const yearlyTaxes = pay.total * PERIODS[active.every];

  const bills = useGetCouldBecomeLaw();
  const list = useMemo(() => {
    const raw = (bills.data?.bills ?? []) as unknown as CouldBecomeLawBill[];
    return sortBillsForMoney(raw.filter((b) => b && b.id && b.title)).slice(0, 8);
  }, [bills.data]);

  const save = async () => {
    const p = { ...draft, gross: String(parseMoney(draft.gross, 0)) };
    if (!(parseMoney(p.gross, 0) > 0)) return;
    await AsyncStorage.setItem(KEY, JSON.stringify(p));
    setProfile(p);
    setEditing(false);
  };

  const input = [styles.input, { borderColor: colors.border, color: BLUE }];

  return (
    <ScrollView
      style={{ flex: 1 }}
      keyboardShouldPersistTaps="handled"
      contentContainerStyle={{ paddingTop: Platform.OS === "web" ? 24 : insets.top + 12, paddingBottom: insets.bottom + 40, paddingHorizontal: 18 }}
      showsVerticalScrollIndicator={false}
    >
      <TouchableOpacity onPress={() => router.back()} style={styles.back} accessibilityRole="button" accessibilityLabel="Back">
        <Feather name="chevron-left" size={22} color={BLUE} />
        <Text style={styles.backText}>Back</Text>
      </TouchableOpacity>

      <Text style={styles.eyebrow}>YOUR MONEY, YOUR VOTE</Text>
      <Text style={[styles.title, { color: colors.foreground }]}>Where your taxes go</Text>
      <Text style={[styles.sub, { color: colors.mutedForeground }]}>
        Your paycheck, the federal budget and the bills Congress could pass next. Facts only, with sources.
      </Text>

      {/* Payday tax receipt */}
      <GlassCard depth={2} style={styles.card}>
        <View style={styles.goldLine} />
        <View style={styles.rowBetween}>
          <Text style={styles.kicker}>PAYDAY TAX RECEIPT</Text>
          {isSample ? (
            <View style={styles.badge}>
              <Feather name="eye" size={11} color={GOLD} />
              <Text style={styles.badgeText}>Sample</Text>
            </View>
          ) : null}
        </View>

        {editing ? (
          <View>
            <Text style={[styles.label, { color: colors.mutedForeground }]}>Pay before taxes, each paycheck</Text>
            <TextInput
              value={draft.gross}
              onChangeText={(gross) => setDraft({ ...draft, gross })}
              placeholder="$2,400"
              placeholderTextColor={colors.mutedForeground}
              keyboardType="decimal-pad"
              style={input}
              accessibilityLabel="Pay before taxes, each paycheck"
            />
            <Text style={[styles.label, { color: colors.mutedForeground }]}>How often you're paid</Text>
            <Chips value={draft.every} options={EVERY_LABEL} onChange={(every) => setDraft({ ...draft, every })} />
            <Text style={[styles.label, { color: colors.mutedForeground }]}>Filing as</Text>
            <Chips value={draft.status} options={STATUS_LABEL} onChange={(status) => setDraft({ ...draft, status })} />
            <Text style={[styles.label, { color: colors.mutedForeground }]}>Children under 17</Text>
            <View style={styles.stepper}>
              <TouchableOpacity onPress={() => setDraft({ ...draft, kids: Math.max(0, draft.kids - 1) })} style={styles.stepBtn} accessibilityLabel="Fewer children">
                <Feather name="minus" size={16} color={BLUE} />
              </TouchableOpacity>
              <Text style={[styles.stepVal, { color: colors.foreground }]}>{draft.kids}</Text>
              <TouchableOpacity onPress={() => setDraft({ ...draft, kids: Math.min(10, draft.kids + 1) })} style={styles.stepBtn} accessibilityLabel="More children">
                <Feather name="plus" size={16} color={BLUE} />
              </TouchableOpacity>
            </View>
            <TouchableOpacity onPress={save} style={[styles.button, { opacity: parseMoney(draft.gross, 0) > 0 ? 1 : 0.5 }]} accessibilityRole="button">
              <Text style={styles.buttonText}>Show my receipt</Text>
            </TouchableOpacity>
            <Text style={[styles.fine, { color: colors.mutedForeground }]}>Saved on this phone only. Never sent anywhere.</Text>
          </View>
        ) : (
          <View>
            <Text style={[styles.lead, { color: colors.mutedForeground }]}>
              From a {usd(pay.gross)} paycheck, about
            </Text>
            <Text style={styles.big}>{usdCents(pay.total)}</Text>
            <Text style={[styles.lead, { color: colors.mutedForeground }]}>went to federal taxes. Here's where it goes.</Text>

            <View style={[styles.divider, { backgroundColor: colors.border }]} />
            {shown.map((l) => (
              <View key={l.id} style={styles.line}>
                <View style={{ flex: 1 }}>
                  <Text style={[styles.lineName, { color: colors.foreground }]}>{l.name}</Text>
                  <Text style={[styles.lineWhy, { color: colors.mutedForeground }]}>{SET_BY_WORDS[l.set_by]}</Text>
                </View>
                <Text style={[styles.lineAmt, { color: colors.foreground }]}>{usd(l.amount)}</Text>
              </View>
            ))}
            {lines.length > 6 ? (
              <TouchableOpacity onPress={() => setShowAll(!showAll)} accessibilityRole="button">
                <Text style={styles.link}>{showAll ? "Show less" : `Show all ${lines.length} lines`}</Text>
              </TouchableOpacity>
            ) : null}

            <View style={[styles.note, { borderColor: "rgba(191,10,48,0.18)" }]}>
              <Text style={[styles.noteText, { color: colors.foreground }]}>
                In budget year {BUDGET_FY2026.fiscal_year}, the government spent ${receipt.per_dollar.toFixed(2)} for every $1 it collected. So about{" "}
                <Text style={{ fontFamily: FONT.bold, color: RED }}>{usd(receipt.borrowed_alongside)}</Text> more was borrowed alongside your taxes.
              </Text>
            </View>

            <TouchableOpacity onPress={() => setEditing(true)} style={[styles.button, isSample ? null : styles.buttonGhost]} accessibilityRole="button">
              <Text style={[styles.buttonText, isSample ? null : { color: BLUE }]}>{isSample ? "Use my paycheck" : "Edit my paycheck"}</Text>
            </TouchableOpacity>
            <Text style={[styles.fine, { color: colors.mutedForeground }]}>
              An estimate for wage earners taking the standard deduction. Federal taxes only.
            </Text>
          </View>
        )}
      </GlassCard>

      {/* Could become law */}
      <Text style={[styles.section, { color: colors.foreground }]}>Could become law</Text>
      <Text style={[styles.sub, { color: colors.mutedForeground, marginTop: 2 }]}>
        Bills that passed the House, the Senate or both, and aren't law yet. Bills with a known cost come first.
      </Text>

      {bills.isLoading ? <Text style={[styles.sub, { color: colors.mutedForeground }]}>Loading this week's bills...</Text> : null}
      {bills.isError ? (
        <GlassCard style={styles.bill}>
          <Text style={[styles.billLine, { color: colors.mutedForeground }]}>Couldn't load bills right now.</Text>
          <TouchableOpacity onPress={() => Linking.openURL(OUR_CIVICS)} accessibilityRole="link">
            <Text style={styles.link}>See them on Our Civics</Text>
          </TouchableOpacity>
        </GlassCard>
      ) : null}
      {list.map((b) => (
        <BillCard key={b.id} bill={b} yearlyTaxes={yearlyTaxes} />
      ))}

      <GlassCard style={styles.bill}>
        <View style={styles.rowStart}>
          <Feather name="users" size={18} color={BLUE} />
          <Text style={[styles.billTitle, { color: colors.foreground, marginTop: 0, flex: 1 }]}>How did your lawmakers vote?</Text>
        </View>
        <Text style={[styles.billLine, { color: colors.mutedForeground }]}>
          Enter your ZIP code on Our Civics to see your House member's and senators' votes on these bills, and vote on them yourself.
        </Text>
        <TouchableOpacity onPress={() => Linking.openURL(OUR_CIVICS)} accessibilityRole="link">
          <Text style={styles.link}>Open Our Civics</Text>
        </TouchableOpacity>
      </GlassCard>

      <Text style={[styles.fine, { color: colors.mutedForeground, marginTop: 14 }]}>
        Bills and votes from Our Civics, built on official records (GovInfo, House and Senate clerks). Costs are CBO's own figures. Spending:{" "}
        {BUDGET_SOURCES.map((s) => s.label).join("; ")}. We never say how to vote. Nothing about your money is shared with Our Civics.
      </Text>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  back: { flexDirection: "row", alignItems: "center", marginBottom: 12, alignSelf: "flex-start" },
  backText: { fontFamily: FONT.semibold, fontSize: 15, color: BLUE },
  eyebrow: { fontFamily: FONT.bold, fontSize: 11, letterSpacing: 1.6, color: RED },
  title: { fontFamily: FONT.display, fontSize: 28, marginTop: 4, letterSpacing: -0.5 },
  sub: { fontFamily: FONT.medium, fontSize: 14.5, marginTop: 6, lineHeight: 20 },
  card: { padding: 18, marginTop: 18 },
  goldLine: { width: 36, height: 3, borderRadius: 2, backgroundColor: GOLD, marginBottom: 10 },
  rowBetween: { flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
  rowStart: { flexDirection: "row", alignItems: "center", gap: 10 },
  kicker: { fontFamily: FONT.bold, fontSize: 11, letterSpacing: 1.4, color: RED },
  badge: { flexDirection: "row", alignItems: "center", gap: 4, paddingHorizontal: 8, paddingVertical: 3, borderRadius: 999, backgroundColor: "rgba(201,168,76,0.14)" },
  badgeText: { fontFamily: FONT.semibold, fontSize: 11, color: "#8A6D1F" },
  lead: { fontFamily: FONT.medium, fontSize: 14, marginTop: 8 },
  big: { fontFamily: FONT.display, fontSize: 40, color: BLUE, letterSpacing: -1, marginTop: 2 },
  divider: { height: 1, marginVertical: 12 },
  line: { flexDirection: "row", alignItems: "center", paddingVertical: 7, gap: 12 },
  lineName: { fontFamily: FONT.semibold, fontSize: 14 },
  lineWhy: { fontFamily: FONT.medium, fontSize: 11.5, marginTop: 1 },
  lineAmt: { fontFamily: FONT.bold, fontSize: 15 },
  note: { marginTop: 12, padding: 12, borderRadius: 12, borderWidth: 1, backgroundColor: "rgba(191,10,48,0.04)" },
  noteText: { fontFamily: FONT.medium, fontSize: 13, lineHeight: 19 },
  label: { fontFamily: FONT.semibold, fontSize: 12.5, marginTop: 12, marginBottom: 6 },
  input: { borderWidth: 1, borderRadius: 12, paddingHorizontal: 12, paddingVertical: 10, fontFamily: FONT.semibold, fontSize: 15, backgroundColor: "rgba(255,255,255,0.8)" },
  chips: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
  chip: { paddingHorizontal: 12, paddingVertical: 7, borderRadius: 999, borderWidth: 1 },
  chipText: { fontFamily: FONT.semibold, fontSize: 12.5 },
  stepper: { flexDirection: "row", alignItems: "center", gap: 16 },
  stepBtn: { width: 36, height: 36, borderRadius: 18, borderWidth: 1, borderColor: "rgba(0,40,104,0.2)", alignItems: "center", justifyContent: "center" },
  stepVal: { fontFamily: FONT.bold, fontSize: 18, minWidth: 20, textAlign: "center" },
  button: { marginTop: 16, backgroundColor: BLUE, borderRadius: 14, paddingVertical: 13, alignItems: "center" },
  buttonGhost: { backgroundColor: "rgba(255,255,255,0.7)", borderWidth: 1, borderColor: "rgba(0,40,104,0.18)" },
  buttonText: { fontFamily: FONT.bold, fontSize: 15, color: "#FFFFFF" },
  fine: { fontFamily: FONT.medium, fontSize: 12, marginTop: 10, lineHeight: 17 },
  section: { fontFamily: FONT.display, fontSize: 21, marginTop: 26 },
  bill: { padding: 15, marginTop: 12 },
  billTop: { flexDirection: "row", justifyContent: "space-between", gap: 8 },
  billLabel: { fontFamily: FONT.bold, fontSize: 12, color: RED, letterSpacing: 0.4 },
  billStatus: { fontFamily: FONT.semibold, fontSize: 11.5, flexShrink: 1, textAlign: "right" },
  billTitle: { fontFamily: FONT.bold, fontSize: 15, marginTop: 6, lineHeight: 20 },
  billLine: { fontFamily: FONT.medium, fontSize: 13, marginTop: 6, lineHeight: 18 },
  link: { fontFamily: FONT.bold, fontSize: 13, color: BLUE, marginTop: 10 },
});
