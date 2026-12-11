import { Feather } from "@expo/vector-icons";
import * as ImagePicker from "expo-image-picker";
import { useRouter } from "expo-router";
import React, { useState } from "react";
import { ActivityIndicator, Image, Platform, ScrollView, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { type VerificationFile, useSubmitVerificationDocuments } from "@workspace/api-client-react";

import { BLUE, FONT, GOLD, GlassCard, RED } from "@/components/Glass";
import { useColors } from "@/hooks/useColors";

type Kind = "orders_or_les" | "dd214";
type Picked = VerificationFile & { uri: string };

const MAX_BASE64 = 7_000_000; // about 5 MB

async function pickPhoto(fromCamera: boolean): Promise<Picked | null | "too_big"> {
  const opts: ImagePicker.ImagePickerOptions = { mediaTypes: ["images"], base64: true, quality: 0.6 };
  if (fromCamera) {
    const perm = await ImagePicker.requestCameraPermissionsAsync();
    if (!perm.granted) return null;
  }
  const r = fromCamera ? await ImagePicker.launchCameraAsync(opts) : await ImagePicker.launchImageLibraryAsync(opts);
  const a = r.canceled ? null : r.assets[0];
  if (!a?.base64) return null;
  if (a.base64.length > MAX_BASE64) return "too_big";
  const mime = a.mimeType === "image/png" ? "image/png" : "image/jpeg";
  return { mime, base64: a.base64, uri: a.uri };
}

/** Active duty (orders or LES) or veteran (DD-214) upload, reviewed by hand. */
export default function VerifyDocumentsScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const submit = useSubmitVerificationDocuments();

  const [kind, setKind] = useState<Kind>("orders_or_les");
  const [doc, setDoc] = useState<Picked | null>(null);
  const [photoId, setPhotoId] = useState<Picked | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  const [done, setDone] = useState(false);

  const choose = async (which: "doc" | "id", camera: boolean) => {
    setMessage(null);
    const p = await pickPhoto(camera);
    if (p === "too_big") return setMessage("That photo is too large. Try again with a smaller one.");
    if (!p) return;
    if (which === "doc") setDoc(p);
    else setPhotoId(p);
  };

  const send = async () => {
    if (!doc || !photoId) return;
    setMessage(null);
    try {
      await submit.mutateAsync({
        data: { kind, document: { mime: doc.mime, base64: doc.base64 }, photoId: { mime: photoId.mime, base64: photoId.base64 } },
      });
      setDone(true);
      setDoc(null);
      setPhotoId(null);
    } catch (e: unknown) {
      const status = (e as { status?: number })?.status;
      setMessage(status === 401 ? "Sign in first, then try again." : "Upload didn't go through. Please try again.");
    }
  };

  const Slot = ({ which, label, hint, value }: { which: "doc" | "id"; label: string; hint: string; value: Picked | null }) => (
    <View style={[styles.slot, { borderColor: colors.border }]}>
      <Text style={[styles.slotLabel, { color: colors.foreground }]}>{label}</Text>
      <Text style={[styles.hint, { color: colors.mutedForeground }]}>{hint}</Text>
      {value ? <Image source={{ uri: value.uri }} style={styles.thumb} resizeMode="cover" accessibilityLabel={`${label} preview`} /> : null}
      <View style={styles.slotButtons}>
        {Platform.OS !== "web" ? (
          <TouchableOpacity onPress={() => choose(which, true)} style={[styles.small, { borderColor: colors.border }]} accessibilityRole="button">
            <Feather name="camera" size={14} color={BLUE} />
            <Text style={styles.smallText}>Take photo</Text>
          </TouchableOpacity>
        ) : null}
        <TouchableOpacity onPress={() => choose(which, false)} style={[styles.small, { borderColor: colors.border }]} accessibilityRole="button">
          <Feather name="image" size={14} color={BLUE} />
          <Text style={styles.smallText}>{value ? "Replace" : "Choose photo"}</Text>
        </TouchableOpacity>
      </View>
    </View>
  );

  return (
    <ScrollView
      style={{ flex: 1 }}
      contentContainerStyle={{ paddingTop: Platform.OS === "web" ? 24 : insets.top + 12, paddingBottom: insets.bottom + 40, paddingHorizontal: 18 }}
    >
      <TouchableOpacity onPress={() => router.back()} style={styles.back} accessibilityRole="button" accessibilityLabel="Back">
        <Feather name="chevron-left" size={22} color={BLUE} />
        <Text style={styles.backText}>Back</Text>
      </TouchableOpacity>

      <Text style={styles.eyebrow}>VERIFY BY DOCUMENT</Text>
      <Text style={[styles.title, { color: colors.foreground }]}>Show us your status</Text>
      <Text style={[styles.sub, { color: colors.mutedForeground }]}>
        A person checks your upload, usually within 2 business days. Your files are deleted as soon as they're checked.
      </Text>

      {done ? (
        <GlassCard depth={2} style={styles.card}>
          <View style={styles.goldLine} />
          <Feather name="clock" size={26} color={BLUE} />
          <Text style={[styles.doneTitle, { color: colors.foreground }]}>Sent for review</Text>
          <Text style={[styles.sub, { color: colors.mutedForeground }]}>We'll mark you verified once it's checked. Your files are deleted right after.</Text>
        </GlassCard>
      ) : (
        <GlassCard depth={2} style={styles.card}>
          <View style={styles.goldLine} />
          <Text style={[styles.slotLabel, { color: colors.foreground }]}>I am</Text>
          <View style={styles.chips}>
            {([
              ["orders_or_les", "Serving now"],
              ["dd214", "A veteran"],
            ] as const).map(([k, label]) => (
              <TouchableOpacity
                key={k}
                onPress={() => setKind(k)}
                style={[styles.chip, kind === k ? { backgroundColor: BLUE, borderColor: BLUE } : { borderColor: colors.border }]}
                accessibilityRole="button"
                accessibilityState={{ selected: kind === k }}
              >
                <Text style={[styles.chipText, { color: kind === k ? "#FFFFFF" : colors.foreground }]}>{label}</Text>
              </TouchableOpacity>
            ))}
          </View>

          <Slot
            which="doc"
            label={kind === "dd214" ? "Your DD-214" : "Your orders or a recent LES"}
            hint="Cover your Social Security number before you take the photo."
            value={doc}
          />
          <Slot which="id" label="A photo ID" hint="Driver's license or passport, so the name matches." value={photoId} />

          <View style={styles.warn}>
            <Feather name="alert-triangle" size={14} color={RED} />
            <Text style={styles.warnText}>Don't send a photo of a military ID card (CAC or family ID). Copying them is against federal law.</Text>
          </View>

          {message ? <Text style={[styles.msg, { color: RED }]}>{message}</Text> : null}

          <TouchableOpacity
            onPress={send}
            disabled={!doc || !photoId || submit.isPending}
            style={[styles.button, { opacity: !doc || !photoId || submit.isPending ? 0.5 : 1 }]}
            accessibilityRole="button"
          >
            {submit.isPending ? <ActivityIndicator color="#FFFFFF" /> : <Text style={styles.buttonText}>Send for review</Text>}
          </TouchableOpacity>
          {kind === "dd214" ? (
            <TouchableOpacity onPress={() => router.replace("/verify-veteran")} accessibilityRole="button">
              <Text style={styles.link}>Faster: verify instantly with the VA instead</Text>
            </TouchableOpacity>
          ) : null}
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
  goldLine: { width: 36, height: 3, borderRadius: 2, backgroundColor: GOLD, marginBottom: 10 },
  chips: { flexDirection: "row", gap: 8, marginTop: 8, marginBottom: 6 },
  chip: { paddingHorizontal: 16, paddingVertical: 8, borderRadius: 999, borderWidth: 1 },
  chipText: { fontFamily: FONT.semibold, fontSize: 13 },
  slot: { borderWidth: 1, borderRadius: 14, padding: 12, marginTop: 12, backgroundColor: "rgba(255,255,255,0.6)" },
  slotLabel: { fontFamily: FONT.bold, fontSize: 14.5 },
  hint: { fontFamily: FONT.medium, fontSize: 12.5, marginTop: 3, lineHeight: 17 },
  thumb: { width: "100%", height: 140, borderRadius: 10, marginTop: 10 },
  slotButtons: { flexDirection: "row", gap: 8, marginTop: 10 },
  small: { flexDirection: "row", alignItems: "center", gap: 6, borderWidth: 1, borderRadius: 999, paddingHorizontal: 12, paddingVertical: 7 },
  smallText: { fontFamily: FONT.semibold, fontSize: 13, color: BLUE },
  warn: { flexDirection: "row", gap: 8, marginTop: 14, padding: 10, borderRadius: 12, backgroundColor: "rgba(191,10,48,0.06)" },
  warnText: { flex: 1, fontFamily: FONT.medium, fontSize: 12.5, color: RED, lineHeight: 17 },
  msg: { fontFamily: FONT.semibold, fontSize: 13, marginTop: 12 },
  button: { marginTop: 16, backgroundColor: BLUE, borderRadius: 14, paddingVertical: 14, alignItems: "center" },
  buttonText: { fontFamily: FONT.bold, fontSize: 15, color: "#FFFFFF" },
  link: { fontFamily: FONT.bold, fontSize: 13, color: BLUE, marginTop: 12, textAlign: "center" },
  doneTitle: { fontFamily: FONT.display, fontSize: 22, marginTop: 10 },
});
