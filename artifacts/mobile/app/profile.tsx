import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { useRouter } from "expo-router";
import React, { useState } from "react";
import {
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { PickerSelect } from "@/components/PickerSelect";
import { ALL_RANKS, BAH_LOCATIONS } from "@/constants/militaryData";
import { useBudget, type UserRole } from "@/context/BudgetContext";
import { useColors } from "@/hooks/useColors";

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

function eyebrowForRole(role: UserRole): string {
  switch (role) {
    case "spouse":
      return "MILITARY SPOUSE PROFILE";
    case "veteran":
      return "VETERAN PROFILE";
    case "family":
      return "FAMILY PROFILE";
    case "service_member":
    default:
      return "MILITARY PROFILE";
  }
}

function rankCopy(role: UserRole) {
  switch (role) {
    case "spouse":
      return {
        sectionTitle: "Service Member Details",
        sectionHint:
          "We use these to estimate household military pay and BAH.",
        rankLabel: "Their Pay Grade",
        yearsLabel: "Their Years of Service",
        locationLabel: "Their Duty Station",
      };
    case "veteran":
      return {
        sectionTitle: "Service Details",
        sectionHint:
          "Used for historical pay estimates and benefit calculators.",
        rankLabel: "Last Pay Grade",
        yearsLabel: "Years of Service at Separation",
        locationLabel: "Last Duty Station",
      };
    case "service_member":
    default:
      return {
        sectionTitle: "Service Details",
        sectionHint: "Powers your dashboard, BAH, and pay calculators.",
        rankLabel: "Pay Grade",
        yearsLabel: "Years of Service",
        locationLabel: "Duty Station",
      };
  }
}

function ProBadge({ colors }: { colors: ReturnType<typeof useColors> }) {
  const { isPro } = useBudget();
  if (!isPro) return null;
  return (
    <View
      style={{
        flexDirection: "row",
        alignItems: "center",
        gap: 6,
        backgroundColor: colors.gold + "18",
        paddingHorizontal: 10,
        paddingVertical: 4,
        borderRadius: 20,
        alignSelf: "flex-start",
        marginTop: 4,
      }}
    >
      <Feather name="star" size={12} color={colors.gold} />
      <Text
        style={{
          fontSize: 11,
          fontFamily: "Inter_600SemiBold",
          color: colors.gold,
        }}
      >
        Pro Member
      </Text>
    </View>
  );
}

export default function ProfileScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { profile, updateProfile } = useBudget();

  const initialRole: UserRole = profile?.role ?? "service_member";

  const [role, setRole] = useState<UserRole>(initialRole);
  const [rank, setRank] = useState(profile?.rank || "E-4");
  const [years, setYears] = useState(String(profile?.yearsOfService || 0));
  const [location, setLocation] = useState(
    profile?.location || BAH_LOCATIONS[0],
  );
  const [hasDep, setHasDep] = useState(profile?.hasDependents ?? false);

  const rankItems = ALL_RANKS.map((r) => ({
    label: `${r.code} - ${r.title}`,
    value: r.code,
  }));

  const yearItems = [0, 2, 3, 4, 6, 8, 10, 12, 14, 16, 18, 20].map((y) => ({
    label: y === 0 ? "Under 2 years" : `${y}+ years`,
    value: String(y),
  }));

  const locationItems = BAH_LOCATIONS.map((loc) => ({
    label: loc,
    value: loc,
  }));

  const showsMilitaryFields = role !== "family";
  const copy = rankCopy(role);
  const eyebrow = eyebrowForRole(role);

  const summaryRank = profile?.rank || rank;
  const summaryLocation = profile?.location || location;
  const summaryYears = profile?.yearsOfService ?? (parseInt(years, 10) || 0);

  const handleRoleSelect = (next: UserRole) => {
    if (Platform.OS !== "web") {
      Haptics.selectionAsync();
    }
    setRole(next);
  };

  const handleSave = () => {
    if (Platform.OS !== "web") {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    }
    if (role === "family") {
      updateProfile({
        rank: "",
        yearsOfService: 0,
        location: "",
        hasDependents: false,
        role,
      });
    } else {
      updateProfile({
        rank,
        yearsOfService: parseInt(years, 10) || 0,
        location,
        hasDependents: hasDep,
        role,
      });
    }
    router.back();
  };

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
      <View
        style={[
          styles.header,
          {
            borderBottomColor: colors.border,
            paddingTop: Platform.OS === "web" ? 16 : insets.top + 16,
          },
        ]}
      >
        <TouchableOpacity
          onPress={() => router.back()}
          style={styles.backBtn}
        >
          <Feather name="arrow-left" size={22} color={colors.foreground} />
        </TouchableOpacity>
        <View style={styles.headerCenter}>
          <Text style={[styles.eyebrow, { color: colors.mutedForeground }]}>
            {eyebrow}
          </Text>
          <Text style={[styles.title, { color: colors.foreground }]}>
            Profile
          </Text>
        </View>
        <View style={styles.spacer} />
      </View>

      {profile && showsMilitaryFields && summaryRank ? (
        <View
          style={[
            styles.currentCard,
            {
              backgroundColor: colors.goldFaint,
              borderColor: colors.gold + "30",
              borderRadius: colors.radius,
            },
          ]}
        >
          <View style={[styles.rankBadge, { backgroundColor: colors.gold }]}>
            <Text
              style={[styles.rankBadgeText, { color: colors.background }]}
            >
              {summaryRank}
            </Text>
          </View>
          <View style={styles.currentInfo}>
            <Text style={[styles.currentName, { color: colors.foreground }]}>
              {summaryRank} / {summaryYears}+ yrs
            </Text>
            <Text
              style={[
                styles.currentLocation,
                { color: colors.mutedForeground },
              ]}
            >
              {summaryLocation}
            </Text>
            <ProBadge colors={colors} />
          </View>
        </View>
      ) : null}

      <View style={styles.sectionHeader}>
        <Text style={[styles.sectionLabel, { color: colors.mutedForeground }]}>
          YOUR ROLE
        </Text>
        <Text style={[styles.sectionHint, { color: colors.mutedForeground }]}>
          Tailor MilFi to your situation. You can change this anytime.
        </Text>
      </View>

      <View style={styles.roleList}>
        {ROLE_OPTIONS.map((opt) => {
          const selected = role === opt.value;
          return (
            <TouchableOpacity
              key={opt.value}
              activeOpacity={0.85}
              onPress={() => handleRoleSelect(opt.value)}
              style={[
                styles.roleRow,
                {
                  backgroundColor: selected ? colors.gold + "15" : colors.card,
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

      {showsMilitaryFields ? (
        <>
          <View style={styles.sectionHeader}>
            <Text
              style={[styles.sectionLabel, { color: colors.mutedForeground }]}
            >
              {copy.sectionTitle.toUpperCase()}
            </Text>
            <Text
              style={[styles.sectionHint, { color: colors.mutedForeground }]}
            >
              {copy.sectionHint}
            </Text>
          </View>
          <View
            style={[
              styles.card,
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
              onValueChange={setRank}
            />
            <PickerSelect
              label={copy.yearsLabel}
              value={years}
              items={yearItems}
              onValueChange={setYears}
            />
            <PickerSelect
              label={copy.locationLabel}
              value={location}
              items={locationItems}
              onValueChange={setLocation}
            />

            <TouchableOpacity
              style={styles.depToggle}
              onPress={() => setHasDep(!hasDep)}
              activeOpacity={0.7}
            >
              <Text style={[styles.depLabel, { color: colors.foreground }]}>
                Dependents
              </Text>
              <View
                style={[
                  styles.toggle,
                  {
                    backgroundColor: hasDep ? colors.gold : colors.muted,
                  },
                ]}
              >
                <View
                  style={[
                    styles.toggleKnob,
                    {
                      backgroundColor: "#fff",
                      transform: [{ translateX: hasDep ? 18 : 2 }],
                    },
                  ]}
                />
              </View>
            </TouchableOpacity>
          </View>
        </>
      ) : (
        <View
          style={[
            styles.familyCard,
            {
              backgroundColor: colors.card,
              borderColor: colors.border,
              borderRadius: colors.radius,
            },
          ]}
        >
          <View
            style={[styles.familyIcon, { backgroundColor: colors.gold + "15" }]}
          >
            <Feather name="users" size={20} color={colors.gold} />
          </View>
          <Text style={[styles.familyTitle, { color: colors.foreground }]}>
            No military profile needed
          </Text>
          <Text style={[styles.familyBody, { color: colors.mutedForeground }]}>
            As a family member, you don't need to fill in a rank or duty
            station. The pay calculator and BAH lookup let you punch in any
            scenario, and the budget tools work without any setup. If you'd
            like to track a specific service member's pay, switch your role to
            Spouse or Service Member above.
          </Text>
        </View>
      )}

      <TouchableOpacity
        style={[
          styles.saveBtn,
          { backgroundColor: colors.gold, borderRadius: colors.radius },
        ]}
        onPress={handleSave}
      >
        <Text style={[styles.saveBtnText, { color: colors.background }]}>
          Save Profile
        </Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 16,
    paddingBottom: 14,
    borderBottomWidth: 1,
    gap: 12,
  },
  backBtn: {
    width: 40,
    height: 40,
    alignItems: "center",
    justifyContent: "center",
  },
  headerCenter: {
    flex: 1,
  },
  eyebrow: {
    fontSize: 9,
    fontFamily: "Inter_500Medium",
    letterSpacing: 2.5,
    textTransform: "uppercase",
    marginBottom: 2,
  },
  title: {
    fontSize: 22,
    fontFamily: "Inter_700Bold",
    letterSpacing: 0.5,
  },
  spacer: {
    width: 40,
  },
  currentCard: {
    flexDirection: "row",
    alignItems: "center",
    marginHorizontal: 16,
    marginTop: 16,
    padding: 14,
    gap: 12,
    borderWidth: 1,
  },
  rankBadge: {
    width: 42,
    height: 42,
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
  },
  rankBadgeText: {
    fontSize: 11,
    fontFamily: "Inter_700Bold",
    letterSpacing: 0.5,
  },
  currentInfo: {
    flex: 1,
    gap: 2,
  },
  currentName: {
    fontSize: 14,
    fontFamily: "Inter_600SemiBold",
  },
  currentLocation: {
    fontSize: 11,
    fontFamily: "Inter_400Regular",
  },
  sectionHeader: {
    paddingHorizontal: 16,
    marginTop: 22,
    marginBottom: 8,
    gap: 4,
  },
  sectionLabel: {
    fontSize: 10,
    fontFamily: "Inter_600SemiBold",
    letterSpacing: 2,
  },
  sectionHint: {
    fontSize: 12,
    fontFamily: "Inter_400Regular",
    lineHeight: 16,
  },
  roleList: {
    paddingHorizontal: 16,
    gap: 10,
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
  card: {
    marginHorizontal: 16,
    padding: 18,
    gap: 18,
    borderWidth: 1,
  },
  familyCard: {
    marginHorizontal: 16,
    padding: 20,
    borderWidth: 1,
    alignItems: "flex-start",
    gap: 10,
  },
  familyIcon: {
    width: 40,
    height: 40,
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
  },
  familyTitle: {
    fontSize: 16,
    fontFamily: "Inter_600SemiBold",
  },
  familyBody: {
    fontSize: 13,
    fontFamily: "Inter_400Regular",
    lineHeight: 19,
  },
  depToggle: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingVertical: 4,
  },
  depLabel: {
    fontSize: 14,
    fontFamily: "Inter_500Medium",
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
  },
  saveBtn: {
    marginHorizontal: 16,
    marginTop: 24,
    paddingVertical: 16,
    alignItems: "center",
  },
  saveBtnText: {
    fontSize: 14,
    fontFamily: "Inter_600SemiBold",
    letterSpacing: 1,
    textTransform: "uppercase",
  },
});
