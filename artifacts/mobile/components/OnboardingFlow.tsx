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
import { useBudget, type UserRole } from "@/context/BudgetContext";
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

type RoleOption = {
  value: UserRole;
  label: string;
  sublabel: string;
  icon: keyof typeof Feather.glyphMap;
};

const ROLE_OPTIONS: RoleOption[] = [
  {
    value: "service_member",
    label: "Active Service Member",
    sublabel: "Active Duty, Reserves, or Guard",
    icon: "star",
  },
  {
    value: "spouse",
    label: "Military Spouse",
    sublabel: "Tracking your household's finances",
    icon: "heart",
  },
  {
    value: "veteran",
    label: "Veteran",
    sublabel: "Separated or retired from service",
    icon: "shield",
  },
  {
    value: "family",
    label: "Family Member",
    sublabel: "Parent, sibling, or other supporter",
    icon: "users",
  },
];

type StepName = "welcome" | "role" | "rank" | "location" | "summary" | "family-summary";

function stepsForRole(role: UserRole): StepName[] {
  if (role === "family") {
    return ["welcome", "role", "family-summary"];
  }
  return ["welcome", "role", "rank", "location", "summary"];
}

function rankCopy(role: UserRole) {
  switch (role) {
    case "spouse":
      return {
        title: "Your service member's rank",
        body: "We'll calculate household military pay using current 2024 pay tables.",
        rankLabel: "Their Pay Grade",
        yearsLabel: "Their Years of Service",
      };
    case "veteran":
      return {
        title: "What was your last rank?",
        body: "We use this to estimate historical pay and tailor benefit calculators.",
        rankLabel: "Last Pay Grade",
        yearsLabel: "Years of Service at Separation",
      };
    case "service_member":
    default:
      return {
        title: "What's your rank?",
        body: "We'll calculate your base pay automatically using current 2024 pay tables.",
        rankLabel: "Pay Grade",
        yearsLabel: "Years of Service",
      };
  }
}

function locationCopy(role: UserRole) {
  switch (role) {
    case "spouse":
      return {
        title: "Where is your service member stationed?",
        body: "We'll pull the BAH rate for your duty station and dependent status.",
        locationLabel: "Duty Station",
      };
    case "veteran":
      return {
        title: "Where were you last stationed?",
        body: "Used for historical BAH lookup and PCS history.",
        locationLabel: "Last Duty Station",
      };
    case "service_member":
    default:
      return {
        title: "Where are you stationed?",
        body: "We'll pull your BAH rate based on your duty station and dependent status.",
        locationLabel: "Duty Station",
      };
  }
}

function summaryCopy(role: UserRole, rank: string) {
  switch (role) {
    case "spouse":
      return {
        title: "You're all set.",
        body: `Here's what your household earns each month with ${rank} as the service member.`,
        totalLabel: "ESTIMATED HOUSEHOLD MILITARY PAY",
      };
    case "veteran":
      return {
        title: "Welcome back.",
        body: `Here's what ${rank} earned at separation. Use it as a baseline for budgeting and benefit comparisons.`,
        totalLabel: "ESTIMATED PAY AT SEPARATION",
      };
    case "service_member":
    default:
      return {
        title: `You're all set, ${rank}.`,
        body: "Here's what we estimate you're earning each month based on your profile.",
        totalLabel: "ESTIMATED MONTHLY PAY",
      };
  }
}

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
  const [role, setRole] = useState<UserRole>("service_member");
  const [rank, setRank] = useState("E-4");
  const [years, setYears] = useState("0");
  const [location, setLocation] = useState(BAH_LOCATIONS[0]);
  const [hasDep, setHasDep] = useState(false);

  const steps = useMemo(() => stepsForRole(role), [role]);
  const totalSteps = steps.length;
  const currentStep = steps[step] ?? "welcome";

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
    if (role === "family") {
      await updateProfile({
        rank: "",
        yearsOfService: 0,
        location: "",
        hasDependents: false,
        role,
      });
    } else {
      await updateProfile({
        rank,
        yearsOfService: parseInt(years, 10) || 0,
        location,
        hasDependents: hasDep,
        role,
      });
    }
    await completeOnboarding();
    onClose();
  };

  const handleSkip = async () => {
    await completeOnboarding();
    onClose();
  };

  const isLastStep = step === totalSteps - 1;
  const primaryLabel = isLastStep
    ? role === "family"
      ? "Open MilFi"
      : "Open Dashboard"
    : step === 0
      ? "Get Started"
      : "Continue";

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
          {!isLastStep ? (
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
          {currentStep === "welcome" && <WelcomeStep colors={colors} />}
          {currentStep === "role" && (
            <RoleStep colors={colors} role={role} onRole={setRole} />
          )}
          {currentStep === "rank" && (
            <RankStep
              colors={colors}
              role={role}
              rank={rank}
              years={years}
              onRank={setRank}
              onYears={setYears}
            />
          )}
          {currentStep === "location" && (
            <LocationStep
              colors={colors}
              role={role}
              location={location}
              hasDep={hasDep}
              onLocation={setLocation}
              onDep={setHasDep}
            />
          )}
          {currentStep === "summary" && (
            <SummaryStep
              colors={colors}
              summary={summary}
              role={role}
              rank={rank}
            />
          )}
          {currentStep === "family-summary" && (
            <FamilySummaryStep colors={colors} />
          )}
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
          <TouchableOpacity
            style={[
              styles.primaryBtn,
              { backgroundColor: colors.gold, borderRadius: colors.radius },
            ]}
            onPress={isLastStep ? handleFinish : handleNext}
            activeOpacity={0.85}
          >
            <Text
              style={[styles.primaryBtnText, { color: colors.background }]}
            >
              {primaryLabel}
            </Text>
            <Feather name="arrow-right" size={16} color={colors.background} />
          </TouchableOpacity>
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
        Military finance, simplified — for service members, spouses, veterans,
        and the families who back them up.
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

function RoleStep({
  colors,
  role,
  onRole,
}: {
  colors: ReturnType<typeof useColors>;
  role: UserRole;
  onRole: (r: UserRole) => void;
}) {
  return (
    <View style={styles.stepContent}>
      <Text style={[styles.eyebrow, { color: colors.mutedForeground }]}>
        FIRST, A QUICK QUESTION
      </Text>
      <Text style={[styles.stepTitle, { color: colors.foreground }]}>
        Who's using MilFi?
      </Text>
      <Text style={[styles.stepBody, { color: colors.mutedForeground }]}>
        We'll tailor the next steps and the tools you see based on your role.
      </Text>

      <View style={styles.roleList}>
        {ROLE_OPTIONS.map((opt) => {
          const selected = role === opt.value;
          return (
            <TouchableOpacity
              key={opt.value}
              activeOpacity={0.85}
              onPress={() => {
                if (Platform.OS !== "web") {
                  Haptics.selectionAsync();
                }
                onRole(opt.value);
              }}
              style={[
                styles.roleRow,
                {
                  backgroundColor: selected
                    ? colors.gold + "15"
                    : colors.card,
                  borderColor: selected ? colors.gold : colors.border,
                  borderRadius: colors.radius,
                },
              ]}
            >
              <View
                style={[
                  styles.roleIcon,
                  {
                    backgroundColor: selected
                      ? colors.gold + "25"
                      : colors.gold + "12",
                  },
                ]}
              >
                <Feather name={opt.icon} size={18} color={colors.gold} />
              </View>
              <View style={styles.roleText}>
                <Text style={[styles.roleLabel, { color: colors.foreground }]}>
                  {opt.label}
                </Text>
                <Text
                  style={[styles.roleSub, { color: colors.mutedForeground }]}
                >
                  {opt.sublabel}
                </Text>
              </View>
              <View
                style={[
                  styles.radio,
                  {
                    borderColor: selected ? colors.gold : colors.border,
                    backgroundColor: selected ? colors.gold : "transparent",
                  },
                ]}
              >
                {selected && (
                  <Feather name="check" size={12} color={colors.background} />
                )}
              </View>
            </TouchableOpacity>
          );
        })}
      </View>
    </View>
  );
}

function RankStep({
  colors,
  role,
  rank,
  years,
  onRank,
  onYears,
}: {
  colors: ReturnType<typeof useColors>;
  role: UserRole;
  rank: string;
  years: string;
  onRank: (v: string) => void;
  onYears: (v: string) => void;
}) {
  const copy = rankCopy(role);
  return (
    <View style={styles.stepContent}>
      <Text style={[styles.eyebrow, { color: colors.mutedForeground }]}>
        STEP 2 OF 4
      </Text>
      <Text style={[styles.stepTitle, { color: colors.foreground }]}>
        {copy.title}
      </Text>
      <Text style={[styles.stepBody, { color: colors.mutedForeground }]}>
        {copy.body}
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
          label={copy.rankLabel}
          value={rank}
          items={rankItems}
          onValueChange={onRank}
        />
        <PickerSelect
          label={copy.yearsLabel}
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
  role,
  location,
  hasDep,
  onLocation,
  onDep,
}: {
  colors: ReturnType<typeof useColors>;
  role: UserRole;
  location: string;
  hasDep: boolean;
  onLocation: (v: string) => void;
  onDep: (v: boolean) => void;
}) {
  const copy = locationCopy(role);
  return (
    <View style={styles.stepContent}>
      <Text style={[styles.eyebrow, { color: colors.mutedForeground }]}>
        STEP 3 OF 4
      </Text>
      <Text style={[styles.stepTitle, { color: colors.foreground }]}>
        {copy.title}
      </Text>
      <Text style={[styles.stepBody, { color: colors.mutedForeground }]}>
        {copy.body}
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
          label={copy.locationLabel}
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
  role,
  rank,
}: {
  colors: ReturnType<typeof useColors>;
  summary: { basePay: number; bas: number; bah: number; total: number };
  role: UserRole;
  rank: string;
}) {
  const copy = summaryCopy(role, rank);
  const lineItems = [
    { label: "Base Pay", value: summary.basePay, icon: "dollar-sign" as const },
    { label: "BAS", value: summary.bas, icon: "shopping-bag" as const },
    { label: "BAH", value: summary.bah, icon: "home" as const },
  ];

  return (
    <View style={styles.stepContent}>
      <Text style={[styles.eyebrow, { color: colors.mutedForeground }]}>
        STEP 4 OF 4
      </Text>
      <Text style={[styles.stepTitle, { color: colors.foreground }]}>
        {copy.title}
      </Text>
      <Text style={[styles.stepBody, { color: colors.mutedForeground }]}>
        {copy.body}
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
          {copy.totalLabel}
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

function FamilySummaryStep({
  colors,
}: {
  colors: ReturnType<typeof useColors>;
}) {
  const tools = [
    {
      icon: "pie-chart" as const,
      title: "Budget & expense tracking",
      body: "Log spending, set categories, and watch where the money goes.",
    },
    {
      icon: "repeat" as const,
      title: "Recurring bills",
      body: "Track every subscription so nothing slips through the cracks.",
    },
    {
      icon: "home" as const,
      title: "BAH lookup",
      body: "Look up housing rates for any duty station — no profile required.",
    },
    {
      icon: "calculator" as const,
      title: "Pay calculator",
      body: "Run what-if pay scenarios for any rank and time-in-service.",
    },
  ];

  return (
    <View style={styles.stepContent}>
      <Text style={[styles.eyebrow, { color: colors.mutedForeground }]}>
        YOU'RE ALL SET
      </Text>
      <Text style={[styles.stepTitle, { color: colors.foreground }]}>
        Welcome to the team.
      </Text>
      <Text style={[styles.stepBody, { color: colors.mutedForeground }]}>
        Pay tools work without a service profile — calculators let you punch in
        any rank, location, or scenario. Most folks start with the budget tab.
      </Text>

      <View style={styles.featureList}>
        {tools.map((f) => (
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

      <Text style={[styles.disclaimer, { color: colors.mutedForeground }]}>
        Change your role anytime from Settings.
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
  roleList: {
    gap: 10,
    marginTop: 10,
  },
  roleRow: {
    flexDirection: "row",
    alignItems: "center",
    padding: 14,
    gap: 12,
    borderWidth: 1,
  },
  roleIcon: {
    width: 38,
    height: 38,
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
  },
  roleText: { flex: 1, gap: 2 },
  roleLabel: {
    fontSize: 14,
    fontFamily: "Inter_600SemiBold",
  },
  roleSub: {
    fontSize: 12,
    fontFamily: "Inter_400Regular",
    lineHeight: 16,
  },
  radio: {
    width: 22,
    height: 22,
    borderRadius: 11,
    borderWidth: 1.5,
    alignItems: "center",
    justifyContent: "center",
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
    textAlign: "center",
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
