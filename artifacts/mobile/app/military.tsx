import { Feather } from "@expo/vector-icons";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { useLocalSearchParams, useRouter } from "expo-router";
import React, { useEffect, useMemo, useState } from "react";
import { Linking, Platform, ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { formatLongDate, giBillTimeline, militarySectionForRole, type MilitarySection } from "@workspace/shared";

import { BLUE, FONT, GOLD, GlassCard, RED } from "@/components/Glass";
import { localToday } from "@/components/SafeToSpendCard";
import { useBudget } from "@/context/BudgetContext";
import { useColors } from "@/hooks/useColors";

type Icon = keyof typeof Feather.glyphMap;

const SECTIONS: ReadonlyArray<{ key: MilitarySection; label: string }> = [
  { key: "service", label: "Service member" },
  { key: "spouse", label: "Spouse" },
  { key: "kid", label: "Military kid" },
  { key: "veteran", label: "Veteran" },
  { key: "family", label: "Family" },
];

const INTRO: Record<MilitarySection, { title: string; body: string }> = {
  service: { title: "For service members", body: "Your pay, your moves and your legal protections in one place." },
  spouse: { title: "For military spouses", body: "Career money, moving, licenses and taxes, made for life on orders." },
  kid: { title: "For military kids", body: "Plan for college with the GI Bill, find scholarships and learn your first paycheck." },
  veteran: { title: "For veterans", body: "Your records, your home loan and your education benefits." },
  family: { title: "For military families", body: "Support while someone you love serves." },
};

interface Item {
  icon: Icon;
  title: string;
  body: string;
  /** Screen in the app. */
  route?: string;
  /** Official website. */
  url?: string;
  soon?: boolean;
}

const ITEMS: Record<MilitarySection, Item[]> = {
  service: [
    { icon: "check-circle", title: "Get verified", body: "Upload your orders or an LES plus a photo ID. Free, checked by a person.", route: "/verify-documents" },
    { icon: "file-text", title: "Read your LES", body: "Every line of your pay stub, in plain words.", route: "/les-guide" },
    { icon: "home", title: "Housing allowance (BAH)", body: "Look up BAH by ZIP code and rank.", route: "/bah-lookup" },
    { icon: "truck", title: "Plan a move (PCS)", body: "Estimate what a move pays and what it costs.", route: "/pcs-calculator" },
    { icon: "shield", title: "Your legal protections (SCRA)", body: "The 6% rate cap, lease exits and more, as a checklist.", route: "/scra-info" },
    { icon: "trending-up", title: "Deployment savings", body: "In a combat zone, the Savings Deposit Program pays 10% a year on up to $10,000.", route: "/deployment-optimizer" },
    { icon: "repeat", title: "Allotments", body: "Track money that leaves your pay automatically.", route: "/allotments" },
  ],
  spouse: [
    { icon: "award", title: "MyCAA: up to $4,000 for school", body: "Pays for licenses, certificates and associate degrees. Open to spouses of all ranks since July 27, 2026.", url: "https://mycaa.militaryonesource.mil/" },
    { icon: "briefcase", title: "Keep your license when you move", body: "When you move on orders, most states must accept your valid license from your last state. Ask the new state's licensing board.", url: "https://www.militaryonesource.mil/" },
    { icon: "map-pin", title: "One home state for taxes", body: "You can keep the same home state for taxes as your service member, even after a move.", route: "/scra-info" },
    { icon: "truck", title: "Plan a move (PCS)", body: "See what the move pays and what you'll spend.", route: "/pcs-calculator" },
    { icon: "calendar", title: "Deployment budget", body: "Plan the months they're away, and the savings that come with it.", route: "/deployment-optimizer" },
  ],
  kid: [
    { icon: "star", title: "Scholarships for military kids", body: "Awards for children of service members. Applications usually open in winter.", url: "https://www.militaryscholar.org/" },
    { icon: "dollar-sign", title: "Your first paycheck", body: "Set up your pay and bills and see what's safe to spend.", route: "/money-setup" },
    { icon: "book", title: "GI Bill basics from the VA", body: "The official rules on using a parent's GI Bill.", url: "https://www.va.gov/education/transfer-post-9-11-gi-bill-benefits/" },
  ],
  veteran: [
    { icon: "check-circle", title: "Verify with the VA", body: "A free check with the VA. Takes about a minute.", route: "/verify-veteran" },
    { icon: "file", title: "Get a copy of your DD-214", body: "Free from the National Archives.", url: "https://www.archives.gov/veterans/military-service-records" },
    { icon: "home", title: "VA home loan", body: "Most eligible veterans can buy with no down payment.", url: "https://www.va.gov/housing-assistance/home-loans/" },
    { icon: "book-open", title: "GI Bill and education", body: "School and training benefits you may still have.", url: "https://www.va.gov/education/" },
  ],
  family: [
    { icon: "phone", title: "Military OneSource", body: "Free help for military families, 24 hours a day: 800-342-9647.", url: "https://www.militaryonesource.mil/" },
    { icon: "calendar", title: "Deployment budget", body: "Plan the money side of a deployment together.", route: "/deployment-optimizer" },
    { icon: "repeat", title: "Allotments", body: "See money a service member sends home automatically.", route: "/allotments" },
  ],
};

const GI_KEY = "@milfi_gi_bill";

function GiBillTracker() {
  const colors = useColors();
  const [start, setStart] = useState("");
  const [birthday, setBirthday] = useState("");
  const [transferred, setTransferred] = useState(false);

  useEffect(() => {
    AsyncStorage.getItem(GI_KEY).then((raw) => {
      if (!raw) return;
      try {
        const v = JSON.parse(raw) as { start?: string; birthday?: string; transferred?: boolean };
        setStart(v.start ?? "");
        setBirthday(v.birthday ?? "");
        setTransferred(!!v.transferred);
      } catch {
        /* ignore bad saved data */
      }
    });
  }, []);

  useEffect(() => {
    AsyncStorage.setItem(GI_KEY, JSON.stringify({ start, birthday, transferred }));
  }, [start, birthday, transferred]);

  const result = useMemo(
    () => giBillTimeline({ parentServiceStart: start.trim(), childBirthday: birthday.trim(), transferred, today: localToday() }),
    [start, birthday, transferred],
  );

  const input = [styles.input, { borderColor: colors.border, color: BLUE }];

  return (
    <GlassCard depth={2} style={styles.tracker}>
      <View style={styles.goldLine} />
      <Text style={styles.trackerEyebrow}>GI BILL TRANSFER TRACKER</Text>
      <Text style={[styles.trackerTitle, { color: colors.foreground }]}>When can you use a parent's GI Bill?</Text>

      <Text style={[styles.label, { color: colors.mutedForeground }]}>Parent's service start date</Text>
      <TextInput value={start} onChangeText={setStart} placeholder="YYYY-MM-DD" placeholderTextColor={colors.mutedForeground} style={input} autoCapitalize="none" accessibilityLabel="Parent's service start date" />

      <Text style={[styles.label, { color: colors.mutedForeground }]}>Your birthday</Text>
      <TextInput value={birthday} onChangeText={setBirthday} placeholder="YYYY-MM-DD" placeholderTextColor={colors.mutedForeground} style={input} autoCapitalize="none" accessibilityLabel="Your birthday" />

      <Text style={[styles.label, { color: colors.mutedForeground }]}>Has your parent transferred months to you?</Text>
      <View style={styles.chips}>
        {[false, true].map((v) => (
          <TouchableOpacity
            key={String(v)}
            onPress={() => setTransferred(v)}
            style={[styles.chip, transferred === v ? { backgroundColor: BLUE, borderColor: BLUE } : { borderColor: colors.border }]}
            accessibilityRole="button"
            accessibilityState={{ selected: transferred === v }}
          >
            <Text style={[styles.chipText, { color: transferred === v ? "#FFFFFF" : colors.foreground }]}>{v ? "Yes" : "Not yet"}</Text>
          </TouchableOpacity>
        ))}
      </View>

      {result ? (
        <View style={[styles.result, { borderColor: colors.border }]}>
          <Text style={[styles.resultMsg, { color: result.step === "expired" ? RED : BLUE }]}>{result.message}</Text>
          <Row label="Parent can transfer from" value={formatLongDate(result.canTransferFrom)} />
          <Row label="You can start using it" value={formatLongDate(result.earliestStart)} />
          <Row label="Use it before" value={formatLongDate(result.useBefore)} />
        </View>
      ) : (
        <Text style={[styles.hint, { color: colors.mutedForeground }]}>Enter both dates to see your timeline. Saved on this phone only.</Text>
      )}
      <Text style={[styles.hint, { color: colors.mutedForeground }]}>An estimate from the VA's rules, not a VA decision.</Text>
    </GlassCard>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  const colors = useColors();
  return (
    <View style={styles.row}>
      <Text style={[styles.rowLabel, { color: colors.mutedForeground }]}>{label}</Text>
      <Text style={[styles.rowValue, { color: colors.foreground }]}>{value}</Text>
    </View>
  );
}

export default function MilitaryScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const params = useLocalSearchParams<{ as?: string }>();
  const { profile } = useBudget();

  const fromRole = militarySectionForRole(profile?.role);
  const fromParam = SECTIONS.find((s) => s.key === params.as)?.key ?? null;
  const [section, setSection] = useState<MilitarySection>(fromParam ?? fromRole ?? "service");

  const intro = INTRO[section];
  const open = (item: Item) => {
    if (item.soon) return;
    if (item.route) router.push(item.route as never);
    else if (item.url) Linking.openURL(item.url);
  };

  return (
    <ScrollView
      style={{ flex: 1 }}
      contentContainerStyle={{ paddingTop: Platform.OS === "web" ? 24 : insets.top + 12, paddingBottom: insets.bottom + 40, paddingHorizontal: 18 }}
      showsVerticalScrollIndicator={false}
    >
      <TouchableOpacity onPress={() => router.back()} style={styles.back} accessibilityRole="button" accessibilityLabel="Back">
        <Feather name="chevron-left" size={22} color={BLUE} />
        <Text style={styles.backText}>Back</Text>
      </TouchableOpacity>

      <Text style={styles.eyebrow}>MILITARY</Text>
      <Text style={[styles.title, { color: colors.foreground }]}>{intro.title}</Text>
      <Text style={[styles.sub, { color: colors.mutedForeground }]}>{intro.body}</Text>

      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.tabs}>
        {SECTIONS.map((s) => {
          const on = s.key === section;
          return (
            <TouchableOpacity
              key={s.key}
              onPress={() => setSection(s.key)}
              style={[styles.tab, on ? { backgroundColor: BLUE, borderColor: BLUE } : { borderColor: colors.border, backgroundColor: "rgba(255,255,255,0.7)" }]}
              accessibilityRole="tab"
              accessibilityState={{ selected: on }}
            >
              <Text style={[styles.tabText, { color: on ? "#FFFFFF" : colors.foreground }]}>{s.label}</Text>
            </TouchableOpacity>
          );
        })}
      </ScrollView>

      {section === "kid" ? <GiBillTracker /> : null}

      {ITEMS[section].map((item) => (
        <TouchableOpacity key={item.title} onPress={() => open(item)} activeOpacity={item.soon ? 1 : 0.7} accessibilityRole={item.url ? "link" : "button"} accessibilityLabel={`${item.title}. ${item.body}`}>
          <GlassCard style={styles.item}>
            <View style={styles.itemRow}>
              <View style={styles.itemIcon}>
                <Feather name={item.icon} size={18} color={BLUE} />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={[styles.itemTitle, { color: colors.foreground }]}>{item.title}</Text>
                <Text style={[styles.itemBody, { color: colors.mutedForeground }]}>{item.body}</Text>
              </View>
              {item.soon ? (
                <View style={styles.soon}>
                  <Text style={styles.soonText}>Soon</Text>
                </View>
              ) : (
                <Feather name={item.url ? "external-link" : "chevron-right"} size={16} color={colors.mutedForeground} />
              )}
            </View>
          </GlassCard>
        </TouchableOpacity>
      ))}

      <GlassCard style={styles.note}>
        <Text style={[styles.noteText, { color: colors.mutedForeground }]}>
          {section === "kid"
            ? "Military kids under 18 use the app without linking a bank. A verified parent can invite you from the household screen."
            : section === "veteran"
              ? "This section is free. Verifying with the VA is optional and also free."
              : section === "service"
                ? "This section is free. Getting verified is optional."
                : "This section is free. A verified service member or veteran can also invite you from the household screen."}
        </Text>
        <TouchableOpacity onPress={() => router.push("/profile")} accessibilityRole="button">
          <Text style={styles.noteLink}>Change my connection</Text>
        </TouchableOpacity>
      </GlassCard>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  back: { flexDirection: "row", alignItems: "center", marginBottom: 12, alignSelf: "flex-start" },
  backText: { fontFamily: FONT.semibold, fontSize: 15, color: BLUE },
  eyebrow: { fontFamily: FONT.bold, fontSize: 11, letterSpacing: 1.6, color: RED },
  title: { fontFamily: FONT.display, fontSize: 28, marginTop: 4, letterSpacing: -0.5 },
  sub: { fontFamily: FONT.medium, fontSize: 15, marginTop: 6, lineHeight: 21 },
  tabs: { gap: 8, paddingVertical: 16 },
  tab: { paddingHorizontal: 14, paddingVertical: 9, borderRadius: 999, borderWidth: 1 },
  tabText: { fontFamily: FONT.semibold, fontSize: 13 },
  tracker: { padding: 18, marginBottom: 14 },
  goldLine: { width: 36, height: 3, borderRadius: 2, backgroundColor: GOLD, marginBottom: 10 },
  trackerEyebrow: { fontFamily: FONT.bold, fontSize: 11, letterSpacing: 1.4, color: RED },
  trackerTitle: { fontFamily: FONT.display, fontSize: 19, marginTop: 4, marginBottom: 6 },
  label: { fontFamily: FONT.semibold, fontSize: 12.5, marginTop: 12, marginBottom: 6 },
  input: { borderWidth: 1, borderRadius: 12, paddingHorizontal: 12, paddingVertical: 10, fontFamily: FONT.semibold, fontSize: 15, backgroundColor: "rgba(255,255,255,0.8)" },
  chips: { flexDirection: "row", gap: 8 },
  chip: { paddingHorizontal: 16, paddingVertical: 8, borderRadius: 999, borderWidth: 1 },
  chipText: { fontFamily: FONT.semibold, fontSize: 13 },
  result: { marginTop: 14, paddingTop: 12, borderTopWidth: 1 },
  resultMsg: { fontFamily: FONT.bold, fontSize: 14.5, lineHeight: 20, marginBottom: 8 },
  row: { flexDirection: "row", justifyContent: "space-between", paddingVertical: 4, gap: 12 },
  rowLabel: { fontFamily: FONT.medium, fontSize: 13, flexShrink: 1 },
  rowValue: { fontFamily: FONT.bold, fontSize: 13 },
  hint: { fontFamily: FONT.medium, fontSize: 12, marginTop: 10, lineHeight: 17 },
  item: { padding: 14, marginBottom: 10 },
  itemRow: { flexDirection: "row", alignItems: "center", gap: 12 },
  itemIcon: { width: 38, height: 38, borderRadius: 12, alignItems: "center", justifyContent: "center", backgroundColor: "rgba(0,40,104,0.07)" },
  itemTitle: { fontFamily: FONT.bold, fontSize: 15 },
  itemBody: { fontFamily: FONT.medium, fontSize: 13, marginTop: 2, lineHeight: 18 },
  soon: { backgroundColor: "rgba(201,168,76,0.18)", paddingHorizontal: 8, paddingVertical: 3, borderRadius: 999 },
  soonText: { fontFamily: FONT.bold, fontSize: 11, color: "#8A6D1F" },
  note: { padding: 14, marginTop: 6 },
  noteText: { fontFamily: FONT.medium, fontSize: 13, lineHeight: 18 },
  noteLink: { fontFamily: FONT.bold, fontSize: 13, color: BLUE, marginTop: 8 },
});
