import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import React, { useState } from "react";
import {
  KeyboardAvoidingView,
  Modal,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";

import { glassSurface } from "@/components/Glass";
import { PickerSelect } from "@/components/PickerSelect";
import { BUDGET_CATEGORIES } from "@/constants/militaryData";
import { useColors } from "@/hooks/useColors";

interface AddExpenseModalProps {
  visible: boolean;
  onClose: () => void;
  onAdd: (item: { category: string; label: string; amount: number; isRecurring: boolean; date: string }) => void;
}

export function AddExpenseModal({ visible, onClose, onAdd }: AddExpenseModalProps) {
  const colors = useColors();
  const [category, setCategory] = useState("other");
  const [label, setLabel] = useState("");
  const [amount, setAmount] = useState("");
  const [isRecurring, setIsRecurring] = useState(false);

  const handleAdd = () => {
    const parsedAmount = parseFloat(amount);
    if (!label.trim() || isNaN(parsedAmount) || parsedAmount <= 0) return;
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    onAdd({
      category,
      label: label.trim(),
      amount: parsedAmount,
      isRecurring,
      date: new Date().toISOString(),
    });
    setCategory("other");
    setLabel("");
    setAmount("");
    setIsRecurring(false);
    onClose();
  };

  const categoryItems = BUDGET_CATEGORIES.map((c) => ({
    label: c.label,
    value: c.id,
  }));

  return (
    <Modal visible={visible} transparent animationType="slide">
      <KeyboardAvoidingView
        style={styles.overlay}
        behavior={Platform.OS === "ios" ? "padding" : "height"}
      >
        <View
          style={[
            styles.modal,
            { ...glassSurface, backgroundColor: colors.card, borderRadius: colors.radius * 2 },
          ]}
        >
          <View style={styles.header}>
            <Text style={[styles.title, { color: colors.foreground }]}>Add Expense</Text>
            <TouchableOpacity
              onPress={onClose}
              accessibilityLabel="Close add expense modal"
              accessibilityRole="button"
            >
              <Feather name="x" size={22} color={colors.mutedForeground} />
            </TouchableOpacity>
          </View>

          <ScrollView style={styles.form} keyboardShouldPersistTaps="handled">
            <View style={styles.field}>
              <Text style={[styles.fieldLabel, { color: colors.mutedForeground }]}>Name</Text>
              <TextInput
                style={[
                  styles.input,
                  {
                    backgroundColor: colors.page,
                    borderColor: colors.border,
                    borderRadius: colors.radius,
                    color: colors.foreground,
                  },
                ]}
                value={label}
                onChangeText={setLabel}
                placeholder="e.g. Gas bill"
                placeholderTextColor={colors.mutedForeground}
                accessibilityLabel="Expense name"
                accessibilityHint="Enter the name of the expense"
              />
            </View>

            <View style={styles.field}>
              <Text style={[styles.fieldLabel, { color: colors.mutedForeground }]}>Amount</Text>
              <TextInput
                style={[
                  styles.input,
                  {
                    backgroundColor: colors.page,
                    borderColor: colors.border,
                    borderRadius: colors.radius,
                    color: colors.foreground,
                  },
                ]}
                value={amount}
                onChangeText={setAmount}
                placeholder="0.00"
                placeholderTextColor={colors.mutedForeground}
                keyboardType="decimal-pad"
                accessibilityLabel="Expense amount"
                accessibilityHint="Enter the dollar amount"
              />
            </View>

            <PickerSelect
              label="Category"
              value={category}
              items={categoryItems}
              onValueChange={setCategory}
            />

            <TouchableOpacity
              style={styles.toggleRow}
              onPress={() => setIsRecurring(!isRecurring)}
              activeOpacity={0.7}
              accessibilityLabel={`Recurring expense, ${isRecurring ? "on" : "off"}`}
              accessibilityRole="switch"
              accessibilityState={{ checked: isRecurring }}
              accessibilityHint="Toggle whether this is a recurring expense"
            >
              <Text style={[styles.fieldLabel, { color: colors.foreground }]}>Recurring expense</Text>
              <View
                style={[
                  styles.toggle,
                  {
                    backgroundColor: isRecurring ? colors.primary : colors.muted,
                  },
                ]}
              >
                <View
                  style={[
                    styles.toggleKnob,
                    {
                      backgroundColor: "#fff",
                      transform: [{ translateX: isRecurring ? 18 : 2 }],
                    },
                  ]}
                />
              </View>
            </TouchableOpacity>
          </ScrollView>

          <TouchableOpacity
            style={[
              styles.addBtn,
              {
                backgroundColor: colors.primary,
                borderRadius: colors.radius,
                opacity: label.trim() && parseFloat(amount) > 0 ? 1 : 0.5,
              },
            ]}
            onPress={handleAdd}
            disabled={!label.trim() || !(parseFloat(amount) > 0)}
            accessibilityLabel="Add expense"
            accessibilityRole="button"
            accessibilityHint="Saves the new expense"
            accessibilityState={{ disabled: !label.trim() || !(parseFloat(amount) > 0) }}
          >
            <Text style={[styles.addBtnText, { color: colors.primaryForeground }]}>
              Add Expense
            </Text>
          </TouchableOpacity>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.5)",
    justifyContent: "flex-end",
  },
  modal: {
    paddingBottom: 34,
    maxHeight: "85%",
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    padding: 20,
  },
  title: {
    fontSize: 18,
    fontFamily: "PlusJakartaSans_700Bold",
  },
  form: {
    paddingHorizontal: 20,
    gap: 16,
  },
  field: {
    gap: 6,
    marginBottom: 16,
  },
  fieldLabel: {
    fontSize: 13,
    fontFamily: "PlusJakartaSans_500Medium",
  },
  input: {
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 15,
    fontFamily: "PlusJakartaSans_400Regular",
    borderWidth: 1,
  },
  toggleRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingVertical: 16,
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
  addBtn: {
    marginHorizontal: 20,
    marginTop: 16,
    paddingVertical: 14,
    alignItems: "center",
  },
  addBtnText: {
    fontSize: 16,
    fontFamily: "PlusJakartaSans_600SemiBold",
  },
});
