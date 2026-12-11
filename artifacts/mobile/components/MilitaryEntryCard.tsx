import { Feather } from "@expo/vector-icons";
import React from "react";
import { StyleSheet, Text, TouchableOpacity, View } from "react-native";

import { BLUE, FONT, GOLD, GlassCard, RED } from "@/components/Glass";

/** Small home-screen door into the free Military section. */
export function MilitaryEntryCard({ onPress }: { onPress: () => void }) {
  return (
    <TouchableOpacity onPress={onPress} activeOpacity={0.8} accessibilityRole="button" accessibilityLabel="Open the Military section">
      <GlassCard style={styles.card}>
        <View style={styles.row}>
          <View style={styles.icon}>
            <Feather name="star" size={18} color={RED} />
          </View>
          <View style={{ flex: 1 }}>
            <Text style={styles.title}>Military section</Text>
            <Text style={styles.body}>Free tools for service members, spouses, kids and veterans</Text>
          </View>
          <Feather name="chevron-right" size={18} color={BLUE} />
        </View>
      </GlassCard>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  card: { marginHorizontal: 16, marginTop: 12, padding: 14, borderLeftWidth: 3, borderLeftColor: GOLD },
  row: { flexDirection: "row", alignItems: "center", gap: 12 },
  icon: { width: 38, height: 38, borderRadius: 12, alignItems: "center", justifyContent: "center", backgroundColor: "rgba(191,10,48,0.08)" },
  title: { fontFamily: FONT.bold, fontSize: 15, color: BLUE },
  body: { fontFamily: FONT.medium, fontSize: 12.5, color: "#5B6475", marginTop: 2 },
});
