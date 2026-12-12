import { Feather } from "@expo/vector-icons";
import React, { useState } from "react";
import {
  FlatList,
  Modal,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";

import { glassSurface } from "@/components/Glass";
import { useColors } from "@/hooks/useColors";

interface PickerSelectProps {
  label: string;
  value: string;
  items: { label: string; value: string }[];
  onValueChange: (value: string) => void;
}

export function PickerSelect({ label, value, items, onValueChange }: PickerSelectProps) {
  const colors = useColors();
  const [visible, setVisible] = useState(false);
  const selectedLabel = items.find((i) => i.value === value)?.label || "Select...";

  return (
    <>
      <View style={styles.container}>
        <Text style={[styles.label, { color: colors.mutedForeground }]}>{label}</Text>
        <TouchableOpacity
          style={[
            styles.select,
            {
              ...glassSurface, backgroundColor: colors.card,
              borderColor: colors.border,
              borderRadius: colors.radius,
            },
          ]}
          onPress={() => setVisible(true)}
          activeOpacity={0.7}
          accessibilityLabel={`${label}, currently ${selectedLabel}`}
          accessibilityRole="button"
          accessibilityHint="Opens a selection list"
        >
          <Text style={[styles.selectText, { color: colors.foreground }]} numberOfLines={1}>
            {selectedLabel}
          </Text>
          <Feather name="chevron-down" size={18} color={colors.mutedForeground} />
        </TouchableOpacity>
      </View>

      <Modal visible={visible} transparent animationType="slide">
        <TouchableOpacity
          style={styles.overlay}
          activeOpacity={1}
          onPress={() => setVisible(false)}
          accessibilityLabel={`Close ${label} selection`}
          accessibilityRole="button"
        >
          <View
            style={[
              styles.modal,
              { ...glassSurface, backgroundColor: colors.card, borderRadius: colors.radius * 2 },
            ]}
          >
            <View style={styles.modalHeader}>
              <Text style={[styles.modalTitle, { color: colors.foreground }]}>{label}</Text>
              <TouchableOpacity
                onPress={() => setVisible(false)}
                accessibilityLabel="Close selection"
                accessibilityRole="button"
              >
                <Feather name="x" size={22} color={colors.mutedForeground} />
              </TouchableOpacity>
            </View>
            <FlatList
              data={items}
              keyExtractor={(item) => item.value}
              scrollEnabled={items.length > 0}
              style={styles.list}
              renderItem={({ item }) => (
                <TouchableOpacity
                  style={[
                    styles.option,
                    {
                      borderBottomColor: colors.border,
                      backgroundColor:
                        item.value === value ? colors.primary + "10" : "transparent",
                    },
                  ]}
                  onPress={() => {
                    onValueChange(item.value);
                    setVisible(false);
                  }}
                  accessibilityLabel={item.label}
                  accessibilityRole="menuitem"
                  accessibilityState={{ selected: item.value === value }}
                >
                  <Text
                    style={[
                      styles.optionText,
                      {
                        color:
                          item.value === value ? colors.primary : colors.foreground,
                        fontFamily:
                          item.value === value ? "PlusJakartaSans_600SemiBold" : "PlusJakartaSans_400Regular",
                      },
                    ]}
                  >
                    {item.label}
                  </Text>
                  {item.value === value ? (
                    <Feather name="check" size={18} color={colors.primary} />
                  ) : null}
                </TouchableOpacity>
              )}
            />
          </View>
        </TouchableOpacity>
      </Modal>
    </>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: 6,
  },
  label: {
    fontSize: 13,
    fontFamily: "PlusJakartaSans_500Medium",
  },
  select: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 14,
    paddingVertical: 12,
    borderWidth: 1,
  },
  selectText: {
    fontSize: 15,
    fontFamily: "PlusJakartaSans_500Medium",
    flex: 1,
    marginRight: 8,
  },
  overlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.5)",
    justifyContent: "flex-end",
  },
  modal: {
    maxHeight: "60%",
    paddingBottom: 34,
  },
  modalHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    padding: 20,
  },
  modalTitle: {
    fontSize: 17,
    fontFamily: "PlusJakartaSans_600SemiBold",
  },
  list: {
    paddingHorizontal: 8,
  },
  option: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingVertical: 14,
    paddingHorizontal: 16,
    borderBottomWidth: 1,
  },
  optionText: {
    fontSize: 15,
  },
});
