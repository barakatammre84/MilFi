import { Feather } from "@expo/vector-icons";
import * as Linking from "expo-linking";
import { useRouter } from "expo-router";
import React from "react";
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

import { useBudget } from "@/context/BudgetContext";
import { useColors } from "@/hooks/useColors";

const PRO_FEATURES = [
  { icon: "zap" as const, title: "Deployment Savings Optimizer", description: "CZTE, SDP, and TSP strategy calculations" },
  { icon: "truck" as const, title: "PCS Calculator", description: "DLA, TLE, MALT, and PPM estimates" },
  { icon: "file-text" as const, title: "LES Decoder", description: "Interactive line-item breakdown by pay grade" },
  { icon: "shield" as const, title: "SCRA Monitor", description: "Action checklist with progress tracking" },
];

export default function UpgradeScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { isPro, setIsPro } = useBudget();

  const webTopPad = Platform.OS === "web" ? 67 : 0;

  const handleUpgrade = () => {
    const checkoutUrl = `https://${process.env.EXPO_PUBLIC_REPLIT_DEV_DOMAIN || ""}/pricing`;
    if (Platform.OS === "web") {
      window.open(checkoutUrl, "_blank");
    } else {
      Linking.openURL(checkoutUrl);
    }
  };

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
          <Text style={[styles.eyebrow, { color: colors.mutedForeground }]}>MILFI PRO</Text>
          <Text style={[styles.title, { color: colors.foreground }]}>Upgrade to Pro</Text>
        </View>
        <View style={styles.spacer} />
      </View>

      {isPro ? (
        <View style={[styles.proActiveCard, { backgroundColor: colors.success + "10", borderColor: colors.success + "30", borderRadius: colors.radius }]}>
          <View style={[styles.proActiveBadge, { backgroundColor: colors.success + "20" }]}>
            <Feather name="check-circle" size={32} color={colors.success} />
          </View>
          <Text style={[styles.proActiveTitle, { color: colors.foreground }]}>You're a Pro!</Text>
          <Text style={[styles.proActiveDesc, { color: colors.mutedForeground }]}>
            You have full access to all MilFi Pro features. Thank you for your support!
          </Text>
        </View>
      ) : (
        <>
          <View style={[styles.heroCard, { backgroundColor: colors.primary, borderRadius: colors.radius * 1.5 }]}>
            <View style={[styles.heroBadge, { backgroundColor: colors.primaryForeground + "20" }]}>
              <Feather name="star" size={32} color={colors.primaryForeground} />
            </View>
            <Text style={[styles.heroTitle, { color: colors.primaryForeground }]}>
              MilFi Pro
            </Text>
            <Text style={[styles.heroDesc, { color: colors.primaryForeground + "CC" }]}>
              Unlock the full suite of military financial tools designed specifically for service members.
            </Text>
            <View style={styles.priceRow}>
              <Text style={[styles.price, { color: colors.primaryForeground }]}>$9.99</Text>
              <Text style={[styles.pricePeriod, { color: colors.primaryForeground + "AA" }]}>/month</Text>
            </View>
          </View>

          <View style={styles.featuresSection}>
            <Text style={[styles.featuresLabel, { color: colors.mutedForeground }]}>WHAT YOU GET</Text>
            {PRO_FEATURES.map((feature) => (
              <View
                key={feature.title}
                style={[styles.featureCard, { ...glassSurface, backgroundColor: colors.card, borderColor: colors.border, borderRadius: colors.radius }]}
              >
                <View style={[styles.featureIcon, { backgroundColor: colors.primary + "14" }]}>
                  <Feather name={feature.icon} size={18} color={colors.primary} />
                </View>
                <View style={styles.featureContent}>
                  <Text style={[styles.featureTitle, { color: colors.foreground }]}>{feature.title}</Text>
                  <Text style={[styles.featureDesc, { color: colors.mutedForeground }]}>{feature.description}</Text>
                </View>
                <Feather name="check" size={16} color={colors.primary} />
              </View>
            ))}
          </View>

          <View style={styles.ctaSection}>
            <TouchableOpacity
              style={[styles.upgradeButton, { backgroundColor: colors.primary, borderRadius: colors.radius }]}
              onPress={handleUpgrade}
              activeOpacity={0.8}
            >
              <Feather name="star" size={18} color={colors.primaryForeground} />
              <Text style={[styles.upgradeButtonText, { color: colors.primaryForeground }]}>
                Subscribe to Pro
              </Text>
            </TouchableOpacity>
            <Text style={[styles.ctaNote, { color: colors.mutedForeground }]}>
              Opens web browser for secure Stripe checkout
            </Text>

            {__DEV__ && (
              <TouchableOpacity
                style={[styles.devButton, { borderColor: colors.border, borderRadius: colors.radius }]}
                onPress={() => setIsPro(true)}
              >
                <Text style={[styles.devButtonText, { color: colors.mutedForeground }]}>
                  [DEV] Simulate Pro
                </Text>
              </TouchableOpacity>
            )}
          </View>
        </>
      )}
    </ScrollView>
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
  heroCard: { marginHorizontal: 16, marginTop: 16, padding: 24, alignItems: "center", gap: 12 },
  heroBadge: { width: 64, height: 64, borderRadius: 16, alignItems: "center", justifyContent: "center" },
  heroTitle: { fontSize: 24, fontFamily: "PlusJakartaSans_700Bold" },
  heroDesc: { fontSize: 14, fontFamily: "PlusJakartaSans_400Regular", lineHeight: 22, textAlign: "center" },
  priceRow: { flexDirection: "row", alignItems: "baseline", gap: 2, marginTop: 4 },
  price: { fontSize: 32, fontFamily: "PlusJakartaSans_700Bold" },
  pricePeriod: { fontSize: 14, fontFamily: "PlusJakartaSans_400Regular" },
  featuresSection: { paddingHorizontal: 16, paddingTop: 24, gap: 8 },
  featuresLabel: { fontSize: 9, fontFamily: "PlusJakartaSans_600SemiBold", letterSpacing: 3, marginBottom: 4 },
  featureCard: { flexDirection: "row", padding: 14, gap: 12, alignItems: "center", borderWidth: 1 },
  featureIcon: { width: 38, height: 38, borderRadius: 10, alignItems: "center", justifyContent: "center" },
  featureContent: { flex: 1, gap: 2 },
  featureTitle: { fontSize: 14, fontFamily: "PlusJakartaSans_600SemiBold" },
  featureDesc: { fontSize: 11, fontFamily: "PlusJakartaSans_400Regular" },
  ctaSection: { paddingHorizontal: 16, paddingTop: 24, gap: 12, alignItems: "center" },
  upgradeButton: { flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 8, paddingVertical: 16, width: "100%" },
  upgradeButtonText: { fontSize: 16, fontFamily: "PlusJakartaSans_700Bold" },
  ctaNote: { fontSize: 12, fontFamily: "PlusJakartaSans_400Regular" },
  devButton: { borderWidth: 1, paddingHorizontal: 16, paddingVertical: 8, marginTop: 8 },
  devButtonText: { fontSize: 12, fontFamily: "PlusJakartaSans_500Medium" },
  proActiveCard: { marginHorizontal: 16, marginTop: 24, padding: 24, alignItems: "center", gap: 12, borderWidth: 1 },
  proActiveBadge: { width: 64, height: 64, borderRadius: 16, alignItems: "center", justifyContent: "center" },
  proActiveTitle: { fontSize: 22, fontFamily: "PlusJakartaSans_700Bold" },
  proActiveDesc: { fontSize: 14, fontFamily: "PlusJakartaSans_400Regular", lineHeight: 22, textAlign: "center" },
});
