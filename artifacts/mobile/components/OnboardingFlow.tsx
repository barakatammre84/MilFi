import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import React, { useMemo, useState } from "react";
import {
  Modal,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { PickerSelect } from "@/components/PickerSelect";
import {
  ALL_RANKS,
  BAH_LOCATIONS,
  getBAH,
  getBAS,
  getBasePay,
} from "@/constants/militaryData";
import { useBudget } from "@/context/BudgetContext";
import { useColors } from "@/hooks/useColors";

const yearItems = [0, 2, 3, 4, 6, 8, 10, 12, 14, 16, 18, 20].map((y) => ({
  label: y === 0 ? "Under 2 years" : `${y}+ years`,
  value: String(y),
}));

const rankItems = ALL_RANKS.map((r) => ({
  label: `${r.code} - ${r.title}`,
  value: r.code,
}));

const locationItems = BAH_LOCATIONS.map((loc) => ({
  label: loc,
  value: loc,
}));

function formatCurrency(n: number): string {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0,
  }).format(n);
}

interface OnboardingFlowProps {
  visible: boolean;
  onClose: () => void;
}

export function OnboardingFlow({ visible, onClose }: OnboardingFlowProps) {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { updateProfile, completeOnboarding } = useBudget();

  const [step, setStep] = useState(0);
  const [rank, setRank] = useState("E-4");
  const [years, setYears] = useState("0");
  const [location, setLocation] = useState(BAH_LOCATIONS[0]);
  const [hasDep, setHasDep] = useState(false);

  const totalSteps = 4;

  const summary = useMemo(() => {
    const yrs = parseInt(years, 10) || 0;
    const basePay = getBasePay(rank, yrs);
    const bas = getBAS(rank);
    const bah = getBAH(location, rank, hasDep) ?? 0;
    return {
      basePay,
      bas,
      bah,
      total: basePay + bas + bah,
    };
  }, [rank, years, location, hasDep]);

  const handleNext = () => {
    if (Platform.OS !== "web") {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    }
    if (step < totalSteps - 1) {
      setStep((s) => s + 1);
    }
  };

  const handleBack = () => {
    if (Platform.OS !== "web") {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    }
    if (step > 0) setStep((s) => s - 1);
  };

  const handleFinish = async () => {
    if (Platform.OS !== "web") {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    }
    await updateProfile({
      rank,
      yearsOfService: parseInt(years, 10) || 0,
      location,
      hasDependents: hasDep,
    });
    await completeOnboarding();
    onClose();
  };

  const handleSkip = async () => {
    await completeOnboarding();
    onClose();
  };

  return (
    <Modal
      visible={visible}
      animationType="fade"
      presentationStyle="overFullScreen"
      transparent={false}
      statusBarTranslucent
      onRequestClose={handleSkip}
    >
      <View style={[styles.container, { backgroundColor: colors.background }]}>
        <View
          style={[
            styles.topBar,
            { paddingTop: Platform.OS === "web" ? 16 : insets.top + 12 },
          ]}
        >
          {step > 0 ? (
            <TouchableOpacity onPress={handleBack} style={styles.iconBtn}>
              <Feather name="arrow-left" size={22} color={colors.foreground} />
            </TouchableOpacity>
          ) : (
            <View style={styles.iconBtn} />
          )}
          <View style={styles.dotRow}>
            {Array.from({ length: totalSteps }).map((_, i) => (
              <View
                key={i}
                style={[
                  styles.dot,
                  {
                    backgroundColor:
                      i === step
                        ? colors.gold
                        : i < step
                          ? colors.gold + "60"
                          : colors.border,
                    width: i === step ? 22 : 6,
                  },
                ]}
              />
            ))}
          </View>
          {step < totalSteps - 1 ? (
            <TouchableOpacity onPress={handleSkip} style={styles.skipBtn}>
              <Text
                style={[styles.skipText, { color: colors.mutedForeground }]}
              >
                Skip
              </Text>
            </TouchableOpacity>
          ) : (
            <View style={styles.iconBtn} />
          )}
        </View>

        <ScrollView
          style={styles.scroll}
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >
          {step === 0 && <WelcomeStep colors={colors} />}
          {step === 1 && (
            <RankStep
              colors={colors}
              rank={rank}
              years={years}
              onRank={setRank}
              onYears={setYears}
            />
          )}
          {step === 2 && (
            <LocationStep
              colors={colors}
              location={location}
              hasDep={hasDep}
              onLocation={setLocation}
              onDep={setHasDep}
            />
          )}
          {step === 3 && <SummaryStep colors={colors} summary={summary} rank={rank} />}
        </ScrollView>

        <View
          style={[
            styles.footer,
            {
              paddingBottom:
                Platform.OS === "web" ? 16 : Math.max(insets.bottom, 16),
              borderTopColor: colors.border,
              backgroundColor: colors.background,
            },
          ]}
        >
          {step < totalSteps - 1 ? (
            <TouchableOpacity
              style={[
                styles.primaryBtn,
                { backgroundColor: colors.gold, borderRadius: colors.radius },
              ]}
              onPress={handleNext}
              activeOpacity={0.85}
            >
              <Text
                style={[styles.primaryBtnText, { color: colors.background }]}
              >
                {step === 0 ? "Get Started" : "Continue"}
              </Text>
              <Feather name="arrow-right" size={16} color={colors.background} />
            </TouchableOpacity>
          ) : (
            <TouchableOpacity
              style={[
                styles.primaryBtn,
                { backgroundColor: colors.gold, borderRadius: colors.radius },
              ]}
              onPress={handleFinish}
              activeOpacity={0.85}
            >
              <Text
                style={[styles.primaryBtnText, { color: colors.background }]}
              >
                Open Dashboard
              </Text>
              <Feather name="arrow-right" size={16} color={colors.background} />
            </TouchableOpacity>
          )}
        </View>
      </View>
    </Modal>
  );
}

function WelcomeStep({ colors }: { colors: ReturnType<typeof useColors> }) {
  const features = [
    {
      icon: "dollar-sign" as const,
      title: "Pay Calculator",
      body: "Know your true monthly compensation in seconds.",
    },
    {
      icon: "home" as const,
      title: "BAH Lookup",
      body: "Find housing rates for every duty station.",
    },
    {
      icon: "shield" as const,
      title: "SCRA Protection",
      body: "Stay on top of legal protections you've earned.",
    },
    {
      icon: "trending-up" as const,
      title: "Deployment Savings",
      body: "Maximize CZTE, SDP, and TSP while deployed.",
    },
  ];

  return (
    <View style={styles.stepContent}>
      <View
        style={[
          styles.brandBadge,
          { backgroundColor: colors.gold + "18", borderColor: colors.gold + "30" },
        ]}
      >
        <Feather name="star" size={14} color={colors.gold} />
        <Text style={[styles.brandBadgeText, { color: colors.gold }]}>
          BUILT FOR THOSE WHO SERVE
        </Text>
      </View>
      <Text style={[styles.heroTitle, { color: colors.foreground }]}>
        Welcome to{" "}
        <Text style={{ color: colors.gold }}>MilFi</Text>
      </Text>
      <Text style={[styles.heroSub, { color: colors.mutedForeground }]}>
        Military finance, simplified. Let's set up your profile so we can show
        the numbers that matter to you.
      </Text>

      <View style={styles.featureList}>
        {features.map((f) => (
          <View
            key={f.title}
            style={[
              styles.featureRow,
              {
                backgroundColor: colors.card,
                borderColor: colors.border,
                borderRadius: colors.radius,
              },
            ]}
          >
            <View
              style={[
                styles.featureIcon,
                { backgroundColor: colors.gold + "15" },
              ]}
            >
              <Feather name={f.icon} size={16} color={colors.gold} />
            </View>
            <View style={styles.featureText}>
              <Text style={[styles.featureTitle, { color: colors.foreground }]}>
                {f.title}
              </Text>
              <Text
                style={[
                  styles.featureBody,
                  { color: colors.mutedForeground },
                ]}
              >
                {f.body}
              </Text>
            </View>
          </View>
        ))}
      </View>
    </View>
  );
}

function RankStep({
  colors,
  rank,
  years,
  onRank,
  onYears,
}: {
  colors: ReturnType<typeof useColors>;
  rank: string;
  years: string;
  onRank: (v: string) => void;
  onYears: (v: string) => void;
}) {
  return (
    <View style={styles.stepContent}>
      <Text style={[styles.eyebrow, { color: colors.mutedForeground }]}>
        STEP 1 OF 3
      </Text>
      <Text style={[styles.stepTitle, { color: colors.foreground }]}>
        What's your rank?
      </Text>
      <Text style={[styles.stepBody, { color: colors.mutedForeground }]}>
        We'll calculate your base pay automatically using current 2024 pay
        tables.
      </Text>

      <View
        style={[
          styles.formCard,
          {
            backgroundColor: colors.card,
            borderColor: colors.border,
            borderRadius: colors.radius,
          },
        ]}
      >
        <PickerSelect
          label="Pay Grade"
          value={rank}
          items={rankItems}
          onValueChange={onRank}
        />
        <PickerSelect
          label="Years of Service"
          value={years}
          items={yearItems}
          onValueChange={onYears}
        />
      </View>
    </View>
  );
}

function LocationStep({
  colors,
  location,
  hasDep,
  onLocation,
  onDep,
}: {
  colors: ReturnType<typeof useColors>;
  location: string;
  hasDep: boolean;
  onLocation: (v: string) => void;
  onDep: (v: boolean) => void;
}) {
  return (
    <View style={styles.stepContent}>
      <Text style={[styles.eyebrow, { color: colors.mutedForeground }]}>
        STEP 2 OF 3
      </Text>
      <Text style={[styles.stepTitle, { color: colors.foreground }]}>
        Where are you stationed?
      </Text>
      <Text style={[styles.stepBody, { color: colors.mutedForeground }]}>
        We'll pull your BAH rate based on your duty station and dependent
        status.
      </Text>

      <View
        style={[
          styles.formCard,
          {
            backgroundColor: colors.card,
            borderColor: colors.border,
            borderRadius: colors.radius,
          },
        ]}
      >
        <PickerSelect
          label="Duty Station"
          value={location}
          items={locationItems}
          onValueChange={onLocation}
        />

        <TouchableOpacity
          style={styles.depRow}
          onPress={() => onDep(!hasDep)}
          activeOpacity={0.7}
        >
          <View style={{ flex: 1 }}>
            <Text style={[styles.depLabel, { color: colors.foreground }]}>
              Dependents
            </Text>
            <Text
              style={[styles.depHint, { color: colors.mutedForeground }]}
            >
              Spouse or children
            </Text>
          </View>
          <View
            style={[
              styles.toggle,
              { backgroundColor: hasDep ? colors.gold : colors.muted },
            ]}
          >
            <View
              style={[
                styles.toggleKnob,
                {
                  transform: [{ translateX: hasDep ? 18 : 2 }],
                },
              ]}
            />
          </View>
        </TouchableOpacity>
      </View>
    </View>
  );
}

function SummaryStep({
  colors,
  summary,
  rank,
}: {
  colors: ReturnType<typeof useColors>;
  summary: { basePay: number; bas: number; bah: number; total: number };
  rank: string;
}) {
  const lineItems = [
    { label: "Base Pay", value: summary.basePay, icon: "dollar-sign" as const },
    { label: "BAS", value: summary.bas, icon: "shopping-bag" as const },
    { label: "BAH", value: summary.bah, icon: "home" as const },
  ];

  return (
    <View style={styles.stepContent}>
      <Text style={[styles.eyebrow, { color: colors.mutedForeground }]}>
        STEP 3 OF 3
      </Text>
      <Text style={[styles.stepTitle, { color: colors.foreground }]}>
        You're all set, {rank}.
      </Text>
      <Text style={[styles.stepBody, { color: colors.mutedForeground }]}>
        Here's what we estimate you're earning each month based on your
        profile.
      </Text>

      <View
        style={[
          styles.totalCard,
          {
            backgroundColor: colors.gold + "15",
            borderColor: colors.gold + "40",
            borderRadius: colors.radius,
          },
        ]}
      >
        <Text style={[styles.totalLabel, { color: colors.gold }]}>
          ESTIMATED MONTHLY PAY
        </Text>
        <Text style={[styles.totalAmount, { color: colors.foreground }]}>
          {formatCurrency(summary.total)}
        </Text>
        <Text style={[styles.totalSub, { color: colors.mutedForeground }]}>
          {formatCurrency(summary.total * 12)} / year
        </Text>
      </View>

      <View
        style={[
          styles.formCard,
          {
            backgroundColor: colors.card,
            borderColor: colors.border,
            borderRadius: colors.radius,
            gap: 0,
          },
        ]}
      >
        {lineItems.map((item, i) => (
          <View
            key={item.label}
            style={[
              styles.lineItemRow,
              i < lineItems.length - 1 && {
                borderBottomColor: colors.border,
                borderBottomWidth: 1,
              },
            ]}
          >
            <View
              style={[
                styles.lineItemIcon,
                { backgroundColor: colors.gold + "12" },
              ]}
            >
              <Feather name={item.icon} size={14} color={colors.gold} />
            </View>
            <Text style={[styles.lineItemLabel, { color: colors.foreground }]}>
              {item.label}
            </Text>
            <Text style={[styles.lineItemValue, { color: colors.foreground }]}>
              {formatCurrency(item.value)}
            </Text>
          </View>
        ))}
      </View>

      <Text style={[styles.disclaimer, { color: colors.mutedForeground }]}>
        You can update your profile anytime from Settings.
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  topBar: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 12,
    paddingBottom: 8,
    gap: 8,
  },
  iconBtn: {
    width: 44,
    height: 36,
    alignItems: "center",
    justifyContent: "center",
  },
  skipBtn: {
    width: 44,
    height: 36,
    alignItems: "center",
    justifyContent: "center",
  },
  skipText: {
    fontSize: 13,
    fontFamily: "Inter_500Medium",
  },
  dotRow: {
    flex: 1,
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    gap: 5,
  },
  dot: {
    height: 6,
    borderRadius: 3,
  },
  scroll: { flex: 1 },
  scrollContent: { paddingBottom: 24 },
  stepContent: {
    paddingHorizontal: 22,
    paddingTop: 16,
    gap: 14,
  },
  brandBadge: {
    alignSelf: "flex-start",
    flexDirection: "row",
    alignItems: "center",
    gap: 7,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 999,
    borderWidth: 1,
    marginBottom: 4,
  },
  brandBadgeText: {
    fontSize: 10,
    fontFamily: "Inter_600SemiBold",
    letterSpacing: 1.4,
  },
  heroTitle: {
    fontSize: 32,
    fontFamily: "Inter_700Bold",
    letterSpacing: -0.5,
    lineHeight: 38,
  },
  heroSub: {
    fontSize: 15,
    fontFamily: "Inter_400Regular",
    lineHeight: 22,
    marginBottom: 4,
  },
  eyebrow: {
    fontSize: 10,
    fontFamily: "Inter_600SemiBold",
    letterSpacing: 2.5,
  },
  stepTitle: {
    fontSize: 26,
    fontFamily: "Inter_700Bold",
    letterSpacing: -0.3,
    lineHeight: 32,
    marginTop: 2,
  },
  stepBody: {
    fontSize: 14,
    fontFamily: "Inter_400Regular",
    lineHeight: 20,
    marginBottom: 6,
  },
  featureList: {
    gap: 10,
    marginTop: 10,
  },
  featureRow: {
    flexDirection: "row",
    alignItems: "center",
    padding: 14,
    gap: 12,
    borderWidth: 1,
  },
  featureIcon: {
    width: 36,
    height: 36,
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
  },
  featureText: { flex: 1, gap: 2 },
  featureTitle: {
    fontSize: 14,
    fontFamily: "Inter_600SemiBold",
  },
  featureBody: {
    fontSize: 12,
    fontFamily: "Inter_400Regular",
    lineHeight: 16,
  },
  formCard: {
    padding: 18,
    gap: 18,
    borderWidth: 1,
    marginTop: 8,
  },
  depRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    paddingVertical: 4,
  },
  depLabel: {
    fontSize: 14,
    fontFamily: "Inter_500Medium",
  },
  depHint: {
    fontSize: 11,
    fontFamily: "Inter_400Regular",
    marginTop: 2,
  },
  toggle: {
    width: 44,
    height: 26,
    borderRadius: 13,
    justifyContent: "center",
  },
  toggleKnob: {
    width: 22,
    height: 22,
    borderRadius: 11,
    backgroundColor: "#fff",
  },
  totalCard: {
    padding: 22,
    alignItems: "center",
    borderWidth: 1,
    marginTop: 6,
    gap: 4,
  },
  totalLabel: {
    fontSize: 10,
    fontFamily: "Inter_600SemiBold",
    letterSpacing: 2,
  },
  totalAmount: {
    fontSize: 38,
    fontFamily: "Inter_700Bold",
    letterSpacing: -1,
  },
  totalSub: {
    fontSize: 12,
    fontFamily: "Inter_400Regular",
  },
  lineItemRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    paddingVertical: 14,
  },
  lineItemIcon: {
    width: 28,
    height: 28,
    borderRadius: 8,
    alignItems: "center",
    justifyContent: "center",
  },
  lineItemLabel: {
    flex: 1,
    fontSize: 13,
    fontFamily: "Inter_500Medium",
  },
  lineItemValue: {
    fontSize: 14,
    fontFamily: "Inter_600SemiBold",
  },
  disclaimer: {
    fontSize: 11,
    fontFamily: "Inter_400Regular",
    textAlign: "center",
    marginTop: 8,
  },
  footer: {
    paddingHorizontal: 22,
    paddingTop: 12,
    borderTopWidth: 1,
  },
  primaryBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    paddingVertical: 16,
  },
  primaryBtnText: {
    fontSize: 14,
    fontFamily: "Inter_600SemiBold",
    letterSpacing: 0.5,
  },
});
