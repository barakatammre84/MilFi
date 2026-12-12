import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { useRouter } from "expo-router";
import React, { useMemo, useState } from "react";
import {
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { glassSurface } from "@/components/Glass";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { ProFeatureGate } from "@/components/ProFeatureGate";
import { useBudget } from "@/context/BudgetContext";
import { useColors } from "@/hooks/useColors";
import { BASE_PAY_2024 } from "@/constants/militaryData";

const FEDERAL_TAX_RATE = 0.22;
const STATE_TAX_AVG = 0.05;
const SDP_APR = 0.10;
const SDP_CAP = 10000;
const TSP_ANNUAL_LIMIT = 23500;

function formatCurrency(amount: number): string {
  return "$" + amount.toLocaleString("en-US", { minimumFractionDigits: 0, maximumFractionDigits: 0 });
}

interface DeploymentResults {
  czteTaxSavings: number;
  sdpEarnings: number;
  sdpContribution: number;
  tspContribution: number;
  tspTaxSavings: number;
  monthlyFreedUp: number;
  totalDeploymentSavings: number;
  rothAdvantage: number;
}

function calculateDeployment(
  basePay: number,
  deploymentMonths: number,
  currentTspPercent: number,
  monthlyExpenses: number,
): DeploymentResults {
  const taxRate = FEDERAL_TAX_RATE + STATE_TAX_AVG;
  const czteTaxSavings = basePay * taxRate * deploymentMonths;

  const monthlyRate = SDP_APR / 12;
  const sdpContribution = Math.min(SDP_CAP, basePay * deploymentMonths * 0.5);
  let sdpEarnings = 0;
  for (let m = 0; m < deploymentMonths; m++) {
    const deposited = sdpContribution / deploymentMonths;
    sdpEarnings += deposited * monthlyRate * (deploymentMonths - m);
  }

  const monthlyTsp = (currentTspPercent / 100) * basePay;
  const maxMonthlyTsp = TSP_ANNUAL_LIMIT / 12;
  const recommendedTsp = Math.min(maxMonthlyTsp, basePay * 0.6);
  const tspContribution = recommendedTsp * deploymentMonths;
  const tspTaxSavings = (recommendedTsp - monthlyTsp) * taxRate * deploymentMonths;

  const monthlyFreedUp = Math.max(0, basePay * taxRate - monthlyExpenses * 0.3);
  const rothAdvantage = czteTaxSavings * 0.4;

  const totalDeploymentSavings =
    czteTaxSavings + sdpEarnings + tspTaxSavings + monthlyFreedUp * deploymentMonths;

  return {
    czteTaxSavings: Math.round(czteTaxSavings * 100) / 100,
    sdpEarnings: Math.round(sdpEarnings * 100) / 100,
    sdpContribution: Math.round(sdpContribution * 100) / 100,
    tspContribution: Math.round(tspContribution * 100) / 100,
    tspTaxSavings: Math.round(tspTaxSavings * 100) / 100,
    monthlyFreedUp: Math.round(monthlyFreedUp * 100) / 100,
    totalDeploymentSavings: Math.round(totalDeploymentSavings * 100) / 100,
    rothAdvantage: Math.round(rothAdvantage * 100) / 100,
  };
}

function DeploymentOptimizerContent() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { profile } = useBudget();

  const rank = profile?.rank || "E-5";
  const yos = profile?.yearsOfService ?? 2;
  const payTable = BASE_PAY_2024[rank] || {};
  const payKeys = Object.keys(payTable).map(Number).sort((a, b) => a - b);
  const matchedKey = payKeys.reduce((best, k) => (k <= yos ? k : best), payKeys[0] ?? 0);
  const basePay = payTable[matchedKey] ?? 3200;

  const [deploymentMonths, setDeploymentMonths] = useState(6);
  const [currentTspPercent, setCurrentTspPercent] = useState(5);
  const [monthlyExpenses, setMonthlyExpenses] = useState("1500");
  const [calculated, setCalculated] = useState(false);

  const results = useMemo(() => {
    if (!calculated) return null;
    return calculateDeployment(
      basePay,
      deploymentMonths,
      currentTspPercent,
      parseFloat(monthlyExpenses) || 0,
    );
  }, [calculated, basePay, deploymentMonths, currentTspPercent, monthlyExpenses]);

  const webTopPad = Platform.OS === "web" ? 67 : 0;

  return (
    <ScrollView
      style={[styles.container, { backgroundColor: colors.background }]}
      contentContainerStyle={{
        paddingBottom: Platform.OS === "web" ? 34 : insets.bottom + 40,
        paddingTop: webTopPad,
      }}
      showsVerticalScrollIndicator={false}
    >
      <View style={[styles.header, { borderBottomColor: colors.border, paddingTop: Platform.OS === "web" ? 16 : insets.top + 16 }]}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
          <Feather name="arrow-left" size={22} color={colors.foreground} />
        </TouchableOpacity>
        <View style={styles.headerCenter}>
          <Text style={[styles.eyebrow, { color: colors.mutedForeground }]}>PRO TOOL</Text>
          <Text style={[styles.title, { color: colors.foreground }]}>Deployment Optimizer</Text>
        </View>
        <View style={styles.spacer} />
      </View>

      <View style={[styles.infoCard, { backgroundColor: colors.goldFaint, borderColor: colors.gold + "20", borderRadius: colors.radius }]}>
        <Feather name="info" size={16} color={colors.primary} />
        <Text style={[styles.infoText, { color: colors.foreground }]}>
          Maximize your savings during deployment with CZTE, SDP, and TSP strategies. Using base pay of {formatCurrency(basePay)} for {rank}.
        </Text>
      </View>

      <View style={styles.section}>
        <Text style={[styles.sectionTitle, { color: colors.mutedForeground }]}>DEPLOYMENT DETAILS</Text>

        <View style={[styles.inputCard, { ...glassSurface, backgroundColor: colors.card, borderColor: colors.border, borderRadius: colors.radius }]}>
          <View style={styles.inputRow}>
            <Text style={[styles.inputLabel, { color: colors.foreground }]}>
              Deployment Length
            </Text>
            <Text style={[styles.inputValue, { color: colors.primary }]}>
              {deploymentMonths} {deploymentMonths === 1 ? "month" : "months"}
            </Text>
          </View>
          <View style={styles.sliderRow}>
            {[3, 6, 9, 12, 15, 18].map((m) => (
              <TouchableOpacity
                key={m}
                style={[
                  styles.sliderChip,
                  {
                    backgroundColor: deploymentMonths === m ? colors.primary : colors.secondary,
                    borderRadius: colors.radius,
                  },
                ]}
                onPress={() => { setDeploymentMonths(m); setCalculated(false); }}
              >
                <Text
                  style={[
                    styles.sliderChipText,
                    { color: deploymentMonths === m ? colors.primaryForeground : colors.foreground },
                  ]}
                >
                  {m}mo
                </Text>
              </TouchableOpacity>
            ))}
          </View>

          <View style={[styles.divider, { backgroundColor: colors.border }]} />

          <View style={styles.inputRow}>
            <Text style={[styles.inputLabel, { color: colors.foreground }]}>
              Current TSP Contribution
            </Text>
            <Text style={[styles.inputValue, { color: colors.primary }]}>
              {currentTspPercent}%
            </Text>
          </View>
          <View style={styles.sliderRow}>
            {[0, 5, 10, 15, 20, 30, 60].map((p) => (
              <TouchableOpacity
                key={p}
                style={[
                  styles.sliderChip,
                  {
                    backgroundColor: currentTspPercent === p ? colors.primary : colors.secondary,
                    borderRadius: colors.radius,
                  },
                ]}
                onPress={() => { setCurrentTspPercent(p); setCalculated(false); }}
              >
                <Text
                  style={[
                    styles.sliderChipText,
                    { color: currentTspPercent === p ? colors.primaryForeground : colors.foreground },
                  ]}
                >
                  {p}%
                </Text>
              </TouchableOpacity>
            ))}
          </View>

          <View style={[styles.divider, { backgroundColor: colors.border }]} />

          <View style={styles.inputRow}>
            <Text style={[styles.inputLabel, { color: colors.foreground }]}>
              Monthly Expenses (deployed)
            </Text>
          </View>
          <View style={[styles.textInputWrapper, { borderColor: colors.border, borderRadius: colors.radius }]}>
            <Text style={[styles.dollarSign, { color: colors.mutedForeground }]}>$</Text>
            <TextInput
              style={[styles.textInput, { color: colors.foreground }]}
              value={monthlyExpenses}
              onChangeText={(t) => { setMonthlyExpenses(t.replace(/[^0-9.]/g, "")); setCalculated(false); }}
              keyboardType="numeric"
              placeholder="1500"
              placeholderTextColor={colors.mutedForeground}
            />
          </View>
          <Text style={[styles.helperText, { color: colors.mutedForeground }]}>
            Phone, insurance, car payment, etc.
          </Text>
        </View>

        <TouchableOpacity
          style={[styles.calculateBtn, { backgroundColor: colors.primary, borderRadius: colors.radius }]}
          onPress={() => {
            setCalculated(true);
            if (Platform.OS !== "web") Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
          }}
          activeOpacity={0.8}
        >
          <Feather name="zap" size={18} color={colors.primaryForeground} />
          <Text style={[styles.calculateBtnText, { color: colors.primaryForeground }]}>
            Optimize Savings
          </Text>
        </TouchableOpacity>
      </View>

      {results && (
        <View style={styles.section}>
          <View style={[styles.totalCard, { backgroundColor: colors.primary + "10", borderColor: colors.primary + "30", borderRadius: colors.radius }]}>
            <View style={[styles.totalIcon, { backgroundColor: colors.primary + "20" }]}>
              <Feather name="dollar-sign" size={24} color={colors.primary} />
            </View>
            <View>
              <Text style={[styles.totalLabel, { color: colors.primary }]}>TOTAL PROJECTED SAVINGS</Text>
              <Text style={[styles.totalAmount, { color: colors.primary }]}>
                {formatCurrency(results.totalDeploymentSavings)}
              </Text>
              <Text style={[styles.totalSub, { color: colors.mutedForeground }]}>
                Over {deploymentMonths} months of deployment
              </Text>
            </View>
          </View>

          <View style={styles.resultGrid}>
            <ResultCard
              icon="shield"
              label="CZTE Tax Savings"
              amount={results.czteTaxSavings}
              description="Tax-free base pay during combat zone service"
              colors={colors}
            />
            <ResultCard
              icon="percent"
              label="SDP Earnings"
              amount={results.sdpEarnings}
              description={`10% APR on up to $10,000 (contribution: ${formatCurrency(results.sdpContribution)})`}
              colors={colors}
            />
            <ResultCard
              icon="trending-up"
              label="TSP Tax Advantage"
              amount={results.tspTaxSavings}
              description={`Increased contributions at ${formatCurrency(results.tspContribution)} total`}
              colors={colors}
            />
            <ResultCard
              icon="dollar-sign"
              label="Roth TSP Advantage"
              amount={results.rothAdvantage}
              description="Tax-free Roth contributions during CZTE grow tax-free forever"
              colors={colors}
            />
          </View>

          <View style={[styles.strategyCard, { ...glassSurface, backgroundColor: colors.card, borderColor: colors.border, borderRadius: colors.radius }]}>
            <Text style={[styles.strategyTitle, { color: colors.foreground }]}>Recommended Strategy</Text>
            {[
              "Max out SDP at $10,000 as early as possible to earn 10% APR guaranteed",
              "Switch TSP to Roth during CZTE to lock in tax-free growth",
              "Increase TSP contributions to 60% while expenses are low",
              "Review all recurring expenses and cancel what you won't use",
            ].map((tip, i) => (
              <View key={i} style={styles.strategyItem}>
                <View style={[styles.strategyNum, { backgroundColor: colors.primary + "14" }]}>
                  <Text style={[styles.strategyNumText, { color: colors.primary }]}>{i + 1}</Text>
                </View>
                <Text style={[styles.strategyText, { color: colors.foreground }]}>{tip}</Text>
              </View>
            ))}
          </View>
        </View>
      )}
    </ScrollView>
  );
}

function ResultCard({ icon, label, amount, description, colors }: {
  icon: keyof typeof Feather.glyphMap;
  label: string;
  amount: number;
  description: string;
  colors: ReturnType<typeof useColors>;
}) {
  return (
    <View style={[styles.resultCard, { ...glassSurface, backgroundColor: colors.card, borderColor: colors.border, borderRadius: colors.radius }]}>
      <View style={styles.resultCardHeader}>
        <View style={[styles.resultIcon, { backgroundColor: colors.primary + "14" }]}>
          <Feather name={icon} size={16} color={colors.primary} />
        </View>
        <View style={{ flex: 1 }}>
          <Text style={[styles.resultLabel, { color: colors.mutedForeground }]}>{label}</Text>
          <Text style={[styles.resultAmount, { color: colors.foreground }]}>{formatCurrency(amount)}</Text>
        </View>
      </View>
      <Text style={[styles.resultDesc, { color: colors.mutedForeground }]}>{description}</Text>
    </View>
  );
}

export default function DeploymentOptimizerScreen() {
  return (
    <ProFeatureGate featureName="Deployment Savings Optimizer">
      <DeploymentOptimizerContent />
    </ProFeatureGate>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 16,
    paddingBottom: 14,
    borderBottomWidth: 1,
    gap: 12,
  },
  backBtn: { width: 40, height: 40, alignItems: "center", justifyContent: "center" },
  headerCenter: { flex: 1 },
  eyebrow: { fontSize: 9, fontFamily: "PlusJakartaSans_500Medium", letterSpacing: 2.5, textTransform: "uppercase", marginBottom: 2 },
  title: { fontSize: 22, fontFamily: "PlusJakartaSans_700Bold", letterSpacing: 0.5 },
  spacer: { width: 40 },
  infoCard: {
    flexDirection: "row",
    marginHorizontal: 16,
    marginTop: 16,
    padding: 14,
    gap: 12,
    alignItems: "flex-start",
    borderWidth: 1,
  },
  infoText: { flex: 1, fontSize: 13, fontFamily: "PlusJakartaSans_400Regular", lineHeight: 20 },
  section: { paddingHorizontal: 16, paddingTop: 20, gap: 12 },
  sectionTitle: { fontSize: 9, fontFamily: "PlusJakartaSans_600SemiBold", letterSpacing: 3 },
  inputCard: { padding: 16, borderWidth: 1, gap: 12 },
  inputRow: { flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
  inputLabel: { fontSize: 14, fontFamily: "PlusJakartaSans_500Medium" },
  inputValue: { fontSize: 14, fontFamily: "PlusJakartaSans_700Bold" },
  sliderRow: { flexDirection: "row", gap: 6, flexWrap: "wrap" },
  sliderChip: { paddingHorizontal: 12, paddingVertical: 6 },
  sliderChipText: { fontSize: 12, fontFamily: "PlusJakartaSans_600SemiBold" },
  divider: { height: 1 },
  textInputWrapper: { flexDirection: "row", alignItems: "center", borderWidth: 1, paddingHorizontal: 12 },
  dollarSign: { fontSize: 14, fontFamily: "PlusJakartaSans_500Medium", marginRight: 4 },
  textInput: { flex: 1, fontSize: 14, fontFamily: "PlusJakartaSans_500Medium", paddingVertical: 10 },
  helperText: { fontSize: 11, fontFamily: "PlusJakartaSans_400Regular" },
  calculateBtn: { flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 8, paddingVertical: 14 },
  calculateBtnText: { fontSize: 15, fontFamily: "PlusJakartaSans_600SemiBold" },
  totalCard: { flexDirection: "row", padding: 16, gap: 14, alignItems: "center", borderWidth: 1 },
  totalIcon: { width: 48, height: 48, borderRadius: 12, alignItems: "center", justifyContent: "center" },
  totalLabel: { fontSize: 9, fontFamily: "PlusJakartaSans_600SemiBold", letterSpacing: 2, textTransform: "uppercase" },
  totalAmount: { fontSize: 28, fontFamily: "PlusJakartaSans_700Bold" },
  totalSub: { fontSize: 12, fontFamily: "PlusJakartaSans_400Regular", marginTop: 2 },
  resultGrid: { gap: 8 },
  resultCard: { padding: 14, borderWidth: 1, gap: 8 },
  resultCardHeader: { flexDirection: "row", alignItems: "center", gap: 10 },
  resultIcon: { width: 34, height: 34, borderRadius: 8, alignItems: "center", justifyContent: "center" },
  resultLabel: { fontSize: 9, fontFamily: "PlusJakartaSans_600SemiBold", letterSpacing: 1.5, textTransform: "uppercase" },
  resultAmount: { fontSize: 20, fontFamily: "PlusJakartaSans_700Bold" },
  resultDesc: { fontSize: 12, fontFamily: "PlusJakartaSans_400Regular", lineHeight: 18 },
  strategyCard: { padding: 16, borderWidth: 1, gap: 12 },
  strategyTitle: { fontSize: 15, fontFamily: "PlusJakartaSans_600SemiBold" },
  strategyItem: { flexDirection: "row", alignItems: "flex-start", gap: 10 },
  strategyNum: { width: 22, height: 22, borderRadius: 11, alignItems: "center", justifyContent: "center" },
  strategyNumText: { fontSize: 11, fontFamily: "PlusJakartaSans_700Bold" },
  strategyText: { flex: 1, fontSize: 13, fontFamily: "PlusJakartaSans_400Regular", lineHeight: 20 },
});
