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
import { useBudget } from "@/context/BudgetContext";
import { useColors } from "@/hooks/useColors";

function ProBadge({ colors }: { colors: ReturnType<typeof useColors> }) {
  const { isPro } = useBudget();
  if (!isPro) return null;
  return (
    <View style={{ flexDirection: "row", alignItems: "center", gap: 6, backgroundColor: colors.gold + "18", paddingHorizontal: 10, paddingVertical: 4, borderRadius: 20, alignSelf: "flex-start", marginTop: 4 }}>
      <Feather name="star" size={12} color={colors.gold} />
      <Text style={{ fontSize: 11, fontFamily: "Inter_600SemiBold", color: colors.gold }}>Pro Member</Text>
    </View>
  );
}

export default function ProfileScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { profile, updateProfile } = useBudget();

  const [rank, setRank] = useState(profile?.rank || "E-4");
  const [years, setYears] = useState(String(profile?.yearsOfService || 0));
  const [location, setLocation] = useState(profile?.location || BAH_LOCATIONS[0]);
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

  const handleSave = () => {
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    updateProfile({
      rank,
      yearsOfService: parseInt(years),
      location,
      hasDependents: hasDep,
      role: profile?.role,
    });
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
      <View style={[styles.header, { borderBottomColor: colors.border, paddingTop: Platform.OS === "web" ? 16 : insets.top + 16 }]}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
          <Feather name="arrow-left" size={22} color={colors.foreground} />
        </TouchableOpacity>
        <View style={styles.headerCenter}>
          <Text style={[styles.eyebrow, { color: colors.mutedForeground }]}>MILITARY PROFILE</Text>
          <Text style={[styles.title, { color: colors.foreground }]}>Profile</Text>
        </View>
        <View style={styles.spacer} />
      </View>

      {profile && (
        <View style={[styles.currentCard, { backgroundColor: colors.goldFaint, borderColor: colors.gold + "30", borderRadius: colors.radius }]}>
          <View style={[styles.rankBadge, { backgroundColor: colors.gold }]}>
            <Text style={[styles.rankBadgeText, { color: colors.background }]}>{profile.rank}</Text>
          </View>
          <View style={styles.currentInfo}>
            <Text style={[styles.currentName, { color: colors.foreground }]}>{profile.rank} / {profile.yearsOfService}+ yrs</Text>
            <Text style={[styles.currentLocation, { color: colors.mutedForeground }]}>{profile.location}</Text>
            <ProBadge colors={colors} />
          </View>
        </View>
      )}

      <View style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border, borderRadius: colors.radius }]}>
        <PickerSelect
          label="Pay Grade"
          value={rank}
          items={rankItems}
          onValueChange={setRank}
        />
        <PickerSelect
          label="Years of Service"
          value={years}
          items={yearItems}
          onValueChange={setYears}
        />
        <PickerSelect
          label="Duty Station"
          value={location}
          items={locationItems}
          onValueChange={setLocation}
        />

        <TouchableOpacity
          style={styles.depToggle}
          onPress={() => setHasDep(!hasDep)}
          activeOpacity={0.7}
        >
          <Text style={[styles.depLabel, { color: colors.foreground }]}>Dependents</Text>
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
                  backgroundColor: "#fff",
                  transform: [{ translateX: hasDep ? 18 : 2 }],
                },
              ]}
            />
          </View>
        </TouchableOpacity>
      </View>

      <TouchableOpacity
        style={[styles.saveBtn, { backgroundColor: colors.gold, borderRadius: colors.radius }]}
        onPress={handleSave}
      >
        <Text style={[styles.saveBtnText, { color: colors.background }]}>Save Profile</Text>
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
  card: {
    marginHorizontal: 16,
    marginTop: 16,
    padding: 18,
    gap: 18,
    borderWidth: 1,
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
