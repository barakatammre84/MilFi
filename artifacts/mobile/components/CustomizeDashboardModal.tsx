import { Feather } from "@expo/vector-icons";
import React from "react";
import {
  Modal,
  Platform,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { glassSurface } from "@/components/Glass";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { useColors } from "@/hooks/useColors";
import { useTheme } from "@/context/ThemeContext";

export interface DashboardCardConfig {
  id: string;
  label: string;
  section?: string;
  enabled: boolean;
}

interface Props {
  visible: boolean;
  onClose: () => void;
  cards: DashboardCardConfig[];
  onToggle: (id: string) => void;
}

export function CustomizeDashboardModal({ visible, onClose, cards, onToggle }: Props) {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { resolvedScheme } = useTheme();
  const isDark = resolvedScheme === "dark";

  const insightCards = cards.filter((c) => c.section === "insights");
  const dashboardCards = cards.filter((c) => c.section === "cards");

  return (
    <Modal
      visible={visible}
      animationType="slide"
      presentationStyle="pageSheet"
      onRequestClose={onClose}
    >
      <View style={[styles.container, { backgroundColor: colors.page }]}>
        <View style={[styles.header, { borderBottomColor: colors.border, paddingTop: Platform.OS === "web" ? 16 : insets.top + 8 }]}>
          <View style={styles.headerSpacer} />
          <Text style={[styles.headerTitle, { color: colors.foreground }]}>Customize Dashboard</Text>
          <TouchableOpacity
            style={[styles.closeBtn, { backgroundColor: colors.surfaceUp }]}
            onPress={onClose}
            accessibilityLabel="Close"
            accessibilityRole="button"
          >
            <Feather name="x" size={18} color={colors.foreground} />
          </TouchableOpacity>
        </View>

        <ScrollView
          style={styles.scroll}
          contentContainerStyle={{ paddingBottom: insets.bottom + 40 }}
          showsVerticalScrollIndicator={false}
        >
          {insightCards.length > 0 && (
            <View style={styles.section}>
              <View style={styles.sectionRow}>
                <Text style={[styles.sectionTitle, { color: colors.foreground }]}>Pay Insights</Text>
              </View>
              {insightCards.map((card) => (
                <View
                  key={card.id}
                  style={[styles.cardRow, { ...glassSurface, backgroundColor: colors.card, borderColor: colors.border }]}
                >
                  <Feather name="menu" size={18} color={colors.mutedForeground} />
                  <Text style={[styles.cardLabel, { color: colors.foreground }]}>{card.label}</Text>
                  <Switch
                    value={card.enabled}
                    onValueChange={() => onToggle(card.id)}
                    trackColor={{ false: colors.border, true: isDark ? colors.gold : colors.primary }}
                    thumbColor="#FFFFFF"
                    accessibilityLabel={`Toggle ${card.label}`}
                    accessibilityRole="switch"
                    accessibilityState={{ checked: card.enabled }}
                  />
                </View>
              ))}
            </View>
          )}

          {dashboardCards.length > 0 && (
            <View style={styles.section}>
              <Text style={[styles.sectionTitle, { color: colors.foreground }]}>Dashboard Cards</Text>
              {dashboardCards.map((card) => (
                <View
                  key={card.id}
                  style={[styles.cardRow, { ...glassSurface, backgroundColor: colors.card, borderColor: colors.border }]}
                >
                  <Feather name="menu" size={18} color={colors.mutedForeground} />
                  <Text style={[styles.cardLabel, { color: colors.foreground }]}>{card.label}</Text>
                  <Switch
                    value={card.enabled}
                    onValueChange={() => onToggle(card.id)}
                    trackColor={{ false: colors.border, true: isDark ? colors.gold : colors.primary }}
                    thumbColor="#FFFFFF"
                    accessibilityLabel={`Toggle ${card.label}`}
                    accessibilityRole="switch"
                    accessibilityState={{ checked: card.enabled }}
                  />
                </View>
              ))}
            </View>
          )}
        </ScrollView>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 16,
    paddingBottom: 14,
    borderBottomWidth: 1,
  },
  headerSpacer: {
    width: 36,
  },
  headerTitle: {
    fontSize: 17,
    fontFamily: "PlusJakartaSans_600SemiBold",
    textAlign: "center",
    flex: 1,
  },
  closeBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: "center",
    justifyContent: "center",
  },
  scroll: {
    flex: 1,
  },
  section: {
    paddingHorizontal: 16,
    paddingTop: 24,
    gap: 8,
  },
  sectionRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 4,
  },
  sectionTitle: {
    fontSize: 18,
    fontFamily: "PlusJakartaSans_700Bold",
    marginBottom: 4,
  },
  cardRow: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 14,
    paddingHorizontal: 16,
    borderRadius: 12,
    borderWidth: 1,
    gap: 14,
  },
  cardLabel: {
    flex: 1,
    fontSize: 15,
    fontFamily: "PlusJakartaSans_500Medium",
  },
});
