import { Feather } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import React, { useState } from "react";
import { ActivityIndicator, Platform, ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { type VerificationStatus, useVerifyVeteran } from "@workspace/api-client-react";

import { BLUE, FONT, GOLD, GlassCard, RED } from "@/components/Glass";
import { useColors } from "@/hooks/useColors";

/**
 * Free Veteran check with the VA. The SSN goes to our server and straight
 * on to the VA; it is never saved on the phone or on our server.
 */
export default function VerifyVeteranScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const verify = useVerifyVeteran();

  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [birthDate, setBirthDate] = useState("");
  const [ssn, setSsn] = useState("");
  const [result, setResult] = useState<VerificationStatus | null>(null);
  const [error, setError] = useState<string | null>(null);

  const ready =
    firstName.trim() && lastName.trim() && /^\d{4}-\d{2}-\d{2}$/.test(birthDate.trim()) && ssn.replace(/\D/g, "").length === 9;

  const submit = async () => {
    setError(null);
    try {
      const r = await verify.mutateAsync({
        data: { firstName: firstName.trim(), lastName: lastName.trim(), birthDate: birthDate.trim(), ssn: ssn.replace(/\D/g, "") },
      });
      setResult(r);
      setSsn(""); // don't keep it on screen
    } catch (e: unknown) {
      const status = (e as { status?: number })?.status;
      setError(
        status === 401
          ? "Sign in first, then try again."
          : status === 429
            ? "You've used today's 3 tries. Try again tomorrow."
            : "We couldn't reach the VA right now. Please try again later.",
      );
    }
  };

  const input = [styles.input, { borderColor: colors.border, color: BLUE }];

  return (
    <ScrollView
      style={{ flex: 1 }}
      keyboardShouldPersistTaps="handled"
      contentContainerStyle={{ paddingTop: Platform.OS === "web" ? 24 : insets.top + 12, paddingBottom: insets.bottom + 40, paddingHorizontal: 18 }}
    >
      <TouchableOpacity onPress={() => router.back()} style={styles.back} accessibilityRole="button" accessibilityLabel="Back">
        <Feather name="chevron-left" size={22} color={BLUE} />
        <Text style={styles.backText}>Back</Text>
      </TouchableOpacity>

      <Text style={styles.eyebrow}>FREE CHECK WITH THE VA</Text>
      <Text style={[styles.title, { color: colors.foreground }]}>Verify you're a veteran</Text>
      <Text style={[styles.sub, { color: colors.mutedForeground }]}>
        The VA answers only "confirmed" or "not confirmed". We keep the answer and the date, never your Social Security number.
      </Text>

      {result?.status === "verified" ? (
        <GlassCard depth={2} style={styles.card}>
          <View style={styles.goldLine} />
          <Feather name="check-circle" size={28} color={BLUE} />
          <Text style={[styles.doneTitle, { color: colors.foreground }]}>You're verified</Text>
          <Text style={[styles.sub, { color: colors.mutedForeground }]}>The VA confirmed your veteran status. Thank you for your service.</Text>
        </GlassCard>
      ) : (
        <GlassCard depth={2} style={styles.card}>
          <View style={styles.goldLine} />
          <Text style={[styles.label, { color: colors.mutedForeground }]}>First name</Text>
          <TextInput value={firstName} onChangeText={setFirstName} style={input} autoComplete="given-name" accessibilityLabel="First name" />
          <Text style={[styles.label, { color: colors.mutedForeground }]}>Last name</Text>
          <TextInput value={lastName} onChangeText={setLastName} style={input} autoComplete="family-name" accessibilityLabel="Last name" />
          <Text style={[styles.label, { color: colors.mutedForeground }]}>Birthday</Text>
          <TextInput value={birthDate} onChangeText={setBirthDate} placeholder="YYYY-MM-DD" placeholderTextColor={colors.mutedForeground} style={input} autoCapitalize="none" accessibilityLabel="Birthday" />
          <Text style={[styles.label, { color: colors.mutedForeground }]}>Social Security number</Text>
          <TextInput
            value={ssn}
            onChangeText={setSsn}
            placeholder="9 digits"
            placeholderTextColor={colors.mutedForeground}
            style={input}
            keyboardType="number-pad"
            secureTextEntry
            autoComplete="off"
            accessibilityLabel="Social Security number"
          />

          {result?.status === "not_confirmed" ? (
            <Text style={[styles.msg, { color: RED }]}>
              The VA couldn't confirm these details. Check them against your DD-214 and try again
              {typeof result.attemptsLeftToday === "number" ? ` (${result.attemptsLeftToday} tries left today)` : ""}.
            </Text>
          ) : null}
          {result?.status === "unavailable" ? (
            <Text style={[styles.msg, { color: RED }]}>The VA check isn't available right now. Please try again later.</Text>
          ) : null}
          {error ? <Text style={[styles.msg, { color: RED }]}>{error}</Text> : null}

          <TouchableOpacity
            onPress={submit}
            disabled={!ready || verify.isPending}
            style={[styles.button, { opacity: !ready || verify.isPending ? 0.5 : 1 }]}
            accessibilityRole="button"
          >
            {verify.isPending ? <ActivityIndicator color="#FFFFFF" /> : <Text style={styles.buttonText}>Check with the VA</Text>}
          </TouchableOpacity>
          <Text style={[styles.fine, { color: colors.mutedForeground }]}>
            Up to 3 tries a day. Serving now? Upload your orders or an LES instead.
          </Text>
          <TouchableOpacity onPress={() => router.push("/verify-documents")} accessibilityRole="button">
            <Text style={[styles.fine, { color: BLUE, fontFamily: FONT.bold }]}>Verify with a document instead</Text>
          </TouchableOpacity>
        </GlassCard>
      )}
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
  goldLine: { width: 36, height: 3, borderRadius: 2, backgroundColor: GOLD, marginBottom: 6 },
  label: { fontFamily: FONT.semibold, fontSize: 12.5, marginTop: 12, marginBottom: 6 },
  input: { borderWidth: 1, borderRadius: 12, paddingHorizontal: 12, paddingVertical: 10, fontFamily: FONT.semibold, fontSize: 15, backgroundColor: "rgba(255,255,255,0.8)" },
  msg: { fontFamily: FONT.semibold, fontSize: 13, marginTop: 12, lineHeight: 18 },
  button: { marginTop: 18, backgroundColor: BLUE, borderRadius: 14, paddingVertical: 14, alignItems: "center" },
  buttonText: { fontFamily: FONT.bold, fontSize: 15, color: "#FFFFFF" },
  fine: { fontFamily: FONT.medium, fontSize: 12, marginTop: 10, lineHeight: 17 },
  doneTitle: { fontFamily: FONT.display, fontSize: 22, marginTop: 10 },
});
