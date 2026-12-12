import { Feather } from "@expo/vector-icons";
import React from "react";
import { StyleSheet, Text, TouchableOpacity, View } from "react-native";

import { BLUE, FONT, GOLD, GlassCard, RED } from "@/components/Glass";

/** Small home-screen door into a section of the app. */
export function EntryCard({ onPress, icon, title, body }: { onPress: () => void; icon: keyof typeof Feather.glyphMap; title: string; body: string }) {
  return (
    <TouchableOpacity onPress={onPress} activeOpacity={0.8} accessibilityRole="button" accessibilityLabel={`Open ${title}`}>
      <GlassCard style={styles.card}>
        <View style={styles.row}>
          <View style={styles.icon}>
            <Feather name={icon} size={18} color={RED} />
          </View>
          <View style={{ flex: 1 }}>
            <Text style={styles.title}>{title}</Text>
            <Text style={styles.body}>{body}</Text>
          </View>
          <Feather name="chevron-right" size={18} color={BLUE} />
        </View>
      </GlassCard>
    </TouchableOpacity>
  );
}

export function MilitaryEntryCard({ onPress }: { onPress: () => void }) {
  return <EntryCard onPress={onPress} icon="star" title="Military section" body="Free tools for service members, spouses, kids and veterans" />;
}

const styles = StyleSheet.create({
  card: { marginHorizontal: 16, marginTop: 12, padding: 14, borderLeftWidth: 3, borderLeftColor: GOLD },
  row: { flexDirection: "row", alignItems: "center", gap: 12 },
  icon: { width: 38, height: 38, borderRadius: 12, alignItems: "center", justifyContent: "center", backgroundColor: "rgba(191,10,48,0.08)" },
  title: { fontFamily: FONT.bold, fontSize: 15, color: BLUE },
  body: { fontFamily: FONT.medium, fontSize: 12.5, color: "#5B6475", marginTop: 2 },
});
