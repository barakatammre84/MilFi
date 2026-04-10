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
      <View style={[styles.header, { paddingTop: Platform.OS === "web" ? 16 : insets.top + 16 }]}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
          <Feather name="arrow-left" size={22} color={colors.foreground} />
        </TouchableOpacity>
        <Text style={[styles.title, { color: colors.foreground }]}>Profile</Text>
        <View style={styles.spacer} />
      </View>

      <View style={[styles.card, { backgroundColor: colors.card, borderRadius: colors.radius }]}>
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
              { backgroundColor: hasDep ? colors.primary : colors.muted },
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
        style={[styles.saveBtn, { backgroundColor: colors.primary, borderRadius: colors.radius }]}
        onPress={handleSave}
      >
        <Text style={[styles.saveBtnText, { color: colors.primaryForeground }]}>Save Profile</Text>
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
    paddingHorizontal: 20,
    paddingBottom: 20,
    gap: 12,
  },
  backBtn: {
    width: 40,
    height: 40,
    alignItems: "center",
    justifyContent: "center",
  },
  title: {
    flex: 1,
    fontSize: 20,
    fontFamily: "Inter_700Bold",
    textAlign: "center",
  },
  spacer: {
    width: 40,
  },
  card: {
    marginHorizontal: 20,
    padding: 20,
    gap: 18,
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
    marginHorizontal: 20,
    marginTop: 24,
    paddingVertical: 16,
    alignItems: "center",
  },
  saveBtnText: {
    fontSize: 16,
    fontFamily: "Inter_600SemiBold",
  },
});
