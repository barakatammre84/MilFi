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
import { useColors } from "@/hooks/useColors";

interface AddSubscriptionModalProps {
  visible: boolean;
  onClose: () => void;
  onAdd: (sub: {
    name: string;
    amount: number;
    billingCycle: "monthly" | "yearly";
    nextBillDate: string;
    category: string;
    isActive: boolean;
  }) => void;
}

const COMMON_SUBS = [
  "Netflix",
  "Spotify",
  "Amazon Prime",
  "Disney+",
  "YouTube Premium",
  "Hulu",
  "Apple Music",
  "Xbox Game Pass",
  "PlayStation Plus",
  "USAA Insurance",
  "Gym Membership",
];

export function AddSubscriptionModal({ visible, onClose, onAdd }: AddSubscriptionModalProps) {
  const colors = useColors();
  const [name, setName] = useState("");
  const [amount, setAmount] = useState("");
  const [billingCycle, setBillingCycle] = useState<"monthly" | "yearly">("monthly");

  const handleAdd = () => {
    const parsedAmount = parseFloat(amount);
    if (!name.trim() || isNaN(parsedAmount) || parsedAmount <= 0) return;
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    const nextMonth = new Date();
    nextMonth.setMonth(nextMonth.getMonth() + 1);
    onAdd({
      name: name.trim(),
      amount: parsedAmount,
      billingCycle,
      nextBillDate: nextMonth.toISOString(),
      category: "subscriptions",
      isActive: true,
    });
    setName("");
    setAmount("");
    setBillingCycle("monthly");
    onClose();
  };

  const selectSuggestion = (suggestion: string) => {
    setName(suggestion);
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
  };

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
            <Text style={[styles.title, { color: colors.foreground }]}>Add Subscription</Text>
            <TouchableOpacity
              onPress={onClose}
              accessibilityLabel="Close add subscription modal"
              accessibilityRole="button"
            >
              <Feather name="x" size={22} color={colors.mutedForeground} />
            </TouchableOpacity>
          </View>

          <ScrollView style={styles.form} keyboardShouldPersistTaps="handled">
            {!name.trim() ? (
              <View style={styles.suggestions}>
                <Text style={[styles.suggestLabel, { color: colors.mutedForeground }]}>
                  Common subscriptions
                </Text>
                <View style={styles.chips}>
                  {COMMON_SUBS.map((s) => (
                    <TouchableOpacity
                      key={s}
                      style={[styles.chip, { backgroundColor: colors.secondary, borderRadius: colors.radius }]}
                      onPress={() => selectSuggestion(s)}
                      accessibilityLabel={`Select ${s}`}
                      accessibilityRole="button"
                      accessibilityHint="Fills in the subscription name"
                    >
                      <Text style={[styles.chipText, { color: colors.secondaryForeground }]}>{s}</Text>
                    </TouchableOpacity>
                  ))}
                </View>
              </View>
            ) : null}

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
                value={name}
                onChangeText={setName}
                placeholder="Service name"
                placeholderTextColor={colors.mutedForeground}
                accessibilityLabel="Subscription name"
                accessibilityHint="Enter the name of the subscription"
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
                accessibilityLabel="Subscription amount"
                accessibilityHint="Enter the dollar amount"
              />
            </View>

            <View style={styles.field}>
              <Text style={[styles.fieldLabel, { color: colors.mutedForeground }]}>Billing Cycle</Text>
              <View style={styles.cycleRow}>
                {(["monthly", "yearly"] as const).map((cycle) => (
                  <TouchableOpacity
                    key={cycle}
                    style={[
                      styles.cycleBtn,
                      {
                        backgroundColor: billingCycle === cycle ? colors.primary : colors.secondary,
                        borderRadius: colors.radius,
                      },
                    ]}
                    onPress={() => setBillingCycle(cycle)}
                    accessibilityLabel={`${cycle === "monthly" ? "Monthly" : "Yearly"} billing`}
                    accessibilityRole="button"
                    accessibilityState={{ selected: billingCycle === cycle }}
                  >
                    <Text
                      style={[
                        styles.cycleBtnText,
                        {
                          color:
                            billingCycle === cycle
                              ? colors.primaryForeground
                              : colors.secondaryForeground,
                        },
                      ]}
                    >
                      {cycle === "monthly" ? "Monthly" : "Yearly"}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            </View>
          </ScrollView>

          <TouchableOpacity
            style={[
              styles.addBtn,
              {
                backgroundColor: colors.primary,
                borderRadius: colors.radius,
                opacity: name.trim() && parseFloat(amount) > 0 ? 1 : 0.5,
              },
            ]}
            onPress={handleAdd}
            disabled={!name.trim() || !(parseFloat(amount) > 0)}
            accessibilityLabel="Add subscription"
            accessibilityRole="button"
            accessibilityHint="Saves the new subscription"
            accessibilityState={{ disabled: !name.trim() || !(parseFloat(amount) > 0) }}
          >
            <Text style={[styles.addBtnText, { color: colors.primaryForeground }]}>
              Add Subscription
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
  },
  suggestions: {
    marginBottom: 16,
    gap: 8,
  },
  suggestLabel: {
    fontSize: 13,
    fontFamily: "PlusJakartaSans_500Medium",
  },
  chips: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
  },
  chip: {
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  chipText: {
    fontSize: 13,
    fontFamily: "PlusJakartaSans_500Medium",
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
  cycleRow: {
    flexDirection: "row",
    gap: 10,
  },
  cycleBtn: {
    flex: 1,
    paddingVertical: 12,
    alignItems: "center",
  },
  cycleBtnText: {
    fontSize: 14,
    fontFamily: "PlusJakartaSans_600SemiBold",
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
