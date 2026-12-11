import { Feather } from "@expo/vector-icons";
import { useQueryClient } from "@tanstack/react-query";
import { useRouter } from "expo-router";
import React from "react";
import { ActivityIndicator, Image, Linking, Platform, ScrollView, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import {
  type VerificationFile,
  getListVerificationReviewsQueryKey,
  useDecideVerificationReview,
  useListVerificationReviews,
} from "@workspace/api-client-react";

import { BLUE, FONT, GlassCard, RED } from "@/components/Glass";
import { useColors } from "@/hooks/useColors";

function FilePreview({ file, label }: { file: VerificationFile | null | undefined; label: string }) {
  const colors = useColors();
  if (!file) return <Text style={[styles.meta, { color: colors.mutedForeground }]}>{label}: missing</Text>;
  const uri = `data:${file.mime};base64,${file.base64}`;
  return (
    <View style={{ marginTop: 10 }}>
      <Text style={[styles.meta, { color: colors.mutedForeground }]}>{label}</Text>
      {file.mime === "application/pdf" ? (
        <TouchableOpacity onPress={() => Linking.openURL(uri)}>
          <Text style={styles.link}>Open PDF</Text>
        </TouchableOpacity>
      ) : (
        <Image source={{ uri }} style={styles.image} resizeMode="contain" accessibilityLabel={label} />
      )}
    </View>
  );
}

/** For the app owner only: approve or deny uploads. The server checks who you are. */
export default function VerifyReviewScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const qc = useQueryClient();
  const list = useListVerificationReviews();
  const decide = useDecideVerificationReview();

  const act = async (id: number, decision: "approve" | "deny") => {
    await decide.mutateAsync({ id, data: { decision } });
    await qc.invalidateQueries({ queryKey: getListVerificationReviewsQueryKey() });
  };

  const status = (list.error as { status?: number } | null)?.status;

  return (
    <ScrollView
      style={{ flex: 1 }}
      contentContainerStyle={{ paddingTop: Platform.OS === "web" ? 24 : insets.top + 12, paddingBottom: insets.bottom + 40, paddingHorizontal: 18 }}
    >
      <TouchableOpacity onPress={() => router.back()} style={styles.back} accessibilityRole="button" accessibilityLabel="Back">
        <Feather name="chevron-left" size={22} color={BLUE} />
        <Text style={styles.backText}>Back</Text>
      </TouchableOpacity>
      <Text style={styles.eyebrow}>OWNER ONLY</Text>
      <Text style={[styles.title, { color: colors.foreground }]}>Review uploads</Text>
      <Text style={[styles.sub, { color: colors.mutedForeground }]}>
        Check that the name on the document matches the photo ID and the date is recent. Files are deleted when you decide.
      </Text>

      {list.isLoading ? <ActivityIndicator style={{ marginTop: 24 }} color={BLUE} /> : null}
      {status === 403 ? <Text style={[styles.sub, { color: RED }]}>This screen is only for the app owner.</Text> : null}
      {list.data && list.data.length === 0 ? <Text style={[styles.sub, { color: colors.mutedForeground }]}>Nothing waiting. Nice.</Text> : null}

      {list.data?.map((item) => (
        <GlassCard key={item.id} depth={2} style={styles.card}>
          <Text style={[styles.cardTitle, { color: colors.foreground }]}>
            {item.kind === "dd214" ? "Veteran (DD-214)" : "Serving (orders or LES)"}
          </Text>
          <Text style={[styles.meta, { color: colors.mutedForeground }]}>
            Sent {new Date(item.createdAt).toLocaleDateString()} · says they are: {item.userRole ?? "unknown"}
          </Text>
          <FilePreview file={item.document} label="Document" />
          <FilePreview file={item.photoId} label="Photo ID" />
          <View style={styles.actions}>
            <TouchableOpacity onPress={() => act(item.id, "deny")} style={[styles.btn, styles.deny]} accessibilityRole="button">
              <Text style={[styles.btnText, { color: RED }]}>Deny</Text>
            </TouchableOpacity>
            <TouchableOpacity onPress={() => act(item.id, "approve")} style={[styles.btn, { backgroundColor: BLUE }]} accessibilityRole="button">
              <Text style={[styles.btnText, { color: "#FFFFFF" }]}>Approve</Text>
            </TouchableOpacity>
          </View>
        </GlassCard>
      ))}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  back: { flexDirection: "row", alignItems: "center", marginBottom: 12, alignSelf: "flex-start" },
  backText: { fontFamily: FONT.semibold, fontSize: 15, color: BLUE },
  eyebrow: { fontFamily: FONT.bold, fontSize: 11, letterSpacing: 1.6, color: RED },
  title: { fontFamily: FONT.display, fontSize: 28, marginTop: 4 },
  sub: { fontFamily: FONT.medium, fontSize: 14, marginTop: 6, lineHeight: 20 },
  card: { padding: 16, marginTop: 16 },
  cardTitle: { fontFamily: FONT.bold, fontSize: 16 },
  meta: { fontFamily: FONT.medium, fontSize: 12.5, marginTop: 3 },
  image: { width: "100%", height: 220, borderRadius: 10, marginTop: 6, backgroundColor: "rgba(0,0,0,0.04)" },
  link: { fontFamily: FONT.bold, fontSize: 13, color: BLUE, marginTop: 6 },
  actions: { flexDirection: "row", gap: 10, marginTop: 14 },
  btn: { flex: 1, borderRadius: 12, paddingVertical: 12, alignItems: "center" },
  deny: { borderWidth: 1, borderColor: "rgba(191,10,48,0.35)" },
  btnText: { fontFamily: FONT.bold, fontSize: 14 },
});
