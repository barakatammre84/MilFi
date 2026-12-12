import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { useRouter } from "expo-router";
import React, { useMemo, useState, useEffect } from "react";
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
import { PickerSelect } from "@/components/PickerSelect";
import { useBudget } from "@/context/BudgetContext";
import { useColors } from "@/hooks/useColors";
import { ALL_RANKS } from "@/constants/militaryData";

const MALT_RATE_PER_MILE = 0.205;

interface Installation {
  name: string;
  zipCode: string;
  city: string;
  state: string;
}

const INSTALLATIONS: Installation[] = [
  { name: "Fort Liberty", zipCode: "28307", city: "Fayetteville", state: "NC" },
  { name: "Fort Cavazos", zipCode: "76544", city: "Killeen", state: "TX" },
  { name: "JBLM", zipCode: "98433", city: "Tacoma", state: "WA" },
  { name: "Fort Campbell", zipCode: "42223", city: "Clarksville", state: "TN" },
  { name: "Fort Stewart", zipCode: "31314", city: "Hinesville", state: "GA" },
  { name: "Fort Moore", zipCode: "31905", city: "Columbus", state: "GA" },
  { name: "Fort Drum", zipCode: "13602", city: "Watertown", state: "NY" },
  { name: "Fort Carson", zipCode: "80913", city: "Colorado Springs", state: "CO" },
  { name: "Fort Riley", zipCode: "66442", city: "Junction City", state: "KS" },
  { name: "Fort Bliss", zipCode: "79916", city: "El Paso", state: "TX" },
  { name: "Camp Pendleton", zipCode: "92055", city: "Oceanside", state: "CA" },
  { name: "Camp Lejeune", zipCode: "28547", city: "Jacksonville", state: "NC" },
  { name: "Norfolk Naval Station", zipCode: "23511", city: "Norfolk", state: "VA" },
  { name: "NAS Jacksonville", zipCode: "32212", city: "Jacksonville", state: "FL" },
  { name: "Naval Base San Diego", zipCode: "92136", city: "San Diego", state: "CA" },
  { name: "JBPHH", zipCode: "96860", city: "Honolulu", state: "HI" },
  { name: "JB Andrews", zipCode: "20762", city: "Camp Springs", state: "MD" },
  { name: "Lackland AFB", zipCode: "78236", city: "San Antonio", state: "TX" },
  { name: "Travis AFB", zipCode: "94535", city: "Fairfield", state: "CA" },
  { name: "Eglin AFB", zipCode: "32542", city: "Valparaiso", state: "FL" },
  { name: "MacDill AFB", zipCode: "33621", city: "Tampa", state: "FL" },
  { name: "Peterson SFB", zipCode: "80914", city: "Colorado Springs", state: "CO" },
  { name: "Fort Sill", zipCode: "73503", city: "Lawton", state: "OK" },
  { name: "Fort Johnson", zipCode: "71459", city: "Leesville", state: "LA" },
].sort((a, b) => a.name.localeCompare(b.name));

const DTOD_DISTANCES: Record<string, Record<string, number>> = {
  "28307": { "76544": 1216, "98433": 2841, "42223": 569, "31314": 392, "31905": 442, "13602": 816, "80913": 1635, "66442": 1178, "79916": 1812, "28547": 121, "92055": 2545, "92136": 2530, "96860": 4870, "23511": 260, "32212": 477, "20762": 345, "78236": 1240, "94535": 2766, "32542": 638, "33621": 583, "80914": 1632, "73503": 1170, "71459": 858 },
  "76544": { "98433": 2130, "42223": 810, "31314": 1010, "31905": 980, "13602": 1740, "80913": 780, "66442": 540, "79916": 570, "28547": 1220, "92055": 1380, "92136": 1370, "96860": 3780, "23511": 1350, "32212": 1070, "20762": 1390, "78236": 160, "94535": 1750, "32542": 880, "33621": 1010, "80914": 770, "73503": 280, "71459": 420 },
  "98433": { "42223": 2390, "31314": 2650, "80913": 1340, "66442": 1790, "79916": 1730, "92055": 1240, "92136": 1240, "96860": 2630, "23511": 2830, "32212": 2740, "20762": 2770, "78236": 2100, "94535": 790, "32542": 2640, "33621": 2600, "80914": 1320 },
  "80913": { "42223": 1080, "66442": 540, "79916": 600, "92055": 880, "92136": 870, "23511": 1730, "32212": 1570, "20762": 1720, "78236": 770, "94535": 1060, "32542": 1370, "33621": 1390, "80914": 10, "73503": 480 },
};

function getDistance(from: string, to: string): number | null {
  if (DTOD_DISTANCES[from]?.[to] != null) return DTOD_DISTANCES[from][to];
  if (DTOD_DISTANCES[to]?.[from] != null) return DTOD_DISTANCES[to][from];
  return null;
}

function calculateTravelDays(distance: number): number {
  if (distance <= 0) return 0;
  const base = Math.ceil(distance / 350);
  return distance > 400 ? base + 1 : base;
}

const WEIGHT_ALLOWANCES: Record<string, number> = {
  "E-1": 5000, "E-2": 5000, "E-3": 5000, "E-4": 7000,
  "E-5": 7000, "E-6": 8000, "E-7": 11000, "E-8": 12000, "E-9": 13000,
  "O-1": 10000, "O-2": 12500, "O-3": 13000, "O-4": 14000,
  "O-5": 16000, "O-6": 18000, "O-7": 18000, "O-8": 18000, "O-9": 18000, "O-10": 18000,
  "W-1": 10000, "W-2": 12500, "W-3": 13000, "W-4": 14000, "W-5": 16000,
};

const DLA_RATES: Record<string, { withDep: number; withoutDep: number }> = {
  "E-1": { withDep: 2532.76, withoutDep: 1951.20 },
  "E-2": { withDep: 2532.76, withoutDep: 1951.20 },
  "E-3": { withDep: 2532.76, withoutDep: 1951.20 },
  "E-4": { withDep: 2532.76, withoutDep: 1951.20 },
  "E-5": { withDep: 2836.14, withoutDep: 2200.50 },
  "E-6": { withDep: 2836.14, withoutDep: 2200.50 },
  "E-7": { withDep: 2905.56, withoutDep: 2273.40 },
  "E-8": { withDep: 2905.56, withoutDep: 2273.40 },
  "E-9": { withDep: 3077.52, withoutDep: 2424.72 },
  "O-1": { withDep: 3077.52, withoutDep: 2424.72 },
  "O-2": { withDep: 3077.52, withoutDep: 2424.72 },
  "O-3": { withDep: 3345.78, withoutDep: 2688.30 },
  "O-4": { withDep: 3345.78, withoutDep: 2688.30 },
  "O-5": { withDep: 3548.40, withoutDep: 2874.78 },
  "O-6": { withDep: 3548.40, withoutDep: 2874.78 },
  "O-7": { withDep: 3738.48, withoutDep: 3049.20 },
  "O-8": { withDep: 3738.48, withoutDep: 3049.20 },
  "O-9": { withDep: 3738.48, withoutDep: 3049.20 },
  "O-10": { withDep: 3738.48, withoutDep: 3049.20 },
  "W-1": { withDep: 3077.52, withoutDep: 2424.72 },
  "W-2": { withDep: 3077.52, withoutDep: 2424.72 },
  "W-3": { withDep: 3345.78, withoutDep: 2688.30 },
  "W-4": { withDep: 3345.78, withoutDep: 2688.30 },
  "W-5": { withDep: 3548.40, withoutDep: 2874.78 },
};

const PER_DIEM_CONUS = 164;
const TLE_RATE_PER_DAY = 290;
const PPM_RATE_PER_LB_PER_MILE = 0.00045;

function formatCurrency(amount: number): string {
  return "$" + amount.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

interface PCSResults {
  dla: number;
  tle: number;
  maltReimbursement: number;
  perDiem: number;
  perDiemDays: number;
  ppmReimbursement: number;
  weightAllowance: number;
  estimatedWeight: number;
  totalEstimate: number;
  travelDays: number;
}

function calculatePCS(
  payGrade: string,
  withDependents: boolean,
  estimatedWeight: number,
  estimatedMiles: number,
  tleDays: number,
  travelDays: number,
): PCSResults {
  const dlaEntry = DLA_RATES[payGrade] ?? { withDep: 2500, withoutDep: 1900 };
  const dla = withDependents ? dlaEntry.withDep : dlaEntry.withoutDep;
  const tle = TLE_RATE_PER_DAY * Math.min(tleDays, 10);
  const perDiemDays = travelDays;
  const perDiem = PER_DIEM_CONUS * perDiemDays;
  const maltReimbursement = estimatedMiles * MALT_RATE_PER_MILE * (withDependents ? 2 : 1);
  const weightAllowance = WEIGHT_ALLOWANCES[payGrade] ?? 7000;
  const weight = Math.min(estimatedWeight, weightAllowance);
  const ppmReimbursement = weight * estimatedMiles * PPM_RATE_PER_LB_PER_MILE * 0.95;
  const totalEstimate = dla + tle + perDiem + maltReimbursement + ppmReimbursement;

  return {
    dla: Math.round(dla * 100) / 100,
    tle: Math.round(tle * 100) / 100,
    maltReimbursement: Math.round(maltReimbursement * 100) / 100,
    perDiem: Math.round(perDiem * 100) / 100,
    perDiemDays,
    ppmReimbursement: Math.round(ppmReimbursement * 100) / 100,
    weightAllowance,
    estimatedWeight: weight,
    totalEstimate: Math.round(totalEstimate * 100) / 100,
    travelDays,
  };
}

function PCSCalculatorContent() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { profile } = useBudget();

  const [origin, setOrigin] = useState("");
  const [destination, setDestination] = useState("");
  const [payGrade, setPayGrade] = useState(profile?.rank || "E-5");
  const [withDependents, setWithDependents] = useState(profile?.hasDependents ?? false);
  const [estimatedWeight, setEstimatedWeight] = useState("5000");
  const [manualMiles, setManualMiles] = useState("");
  const [tleDays, setTleDays] = useState("5");
  const [calculated, setCalculated] = useState(false);

  const dtodDistance = useMemo(() => {
    if (!origin || !destination || origin === destination) return null;
    return getDistance(origin, destination);
  }, [origin, destination]);

  const distanceNotFound = origin && destination && origin !== destination && dtodDistance === null;

  const effectiveDistance = useMemo(() => {
    if (dtodDistance !== null) return dtodDistance;
    const manual = parseInt(manualMiles);
    if (!isNaN(manual) && manual > 0) return manual;
    return 0;
  }, [dtodDistance, manualMiles]);

  const travelDays = useMemo(() => calculateTravelDays(effectiveDistance), [effectiveDistance]);

  useEffect(() => { setCalculated(false); }, [origin, destination, payGrade, withDependents, estimatedWeight, manualMiles, tleDays]);

  const canCalculate = payGrade && origin && destination && origin !== destination && effectiveDistance > 0;

  const results = useMemo(() => {
    if (!calculated || !payGrade || effectiveDistance <= 0) return null;
    return calculatePCS(payGrade, withDependents, parseInt(estimatedWeight) || 5000, effectiveDistance, parseInt(tleDays) || 5, travelDays);
  }, [calculated, payGrade, withDependents, estimatedWeight, effectiveDistance, tleDays, travelDays]);

  const installationItems = INSTALLATIONS.map((i) => ({
    label: `${i.name} - ${i.city}, ${i.state}`,
    value: i.zipCode,
  }));

  const rankItems = ALL_RANKS.map((r) => ({
    label: `${r.code} - ${r.title}`,
    value: r.code,
  }));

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
          <Text style={[styles.title, { color: colors.foreground }]}>PCS Calculator</Text>
        </View>
        <View style={styles.spacer} />
      </View>

      <View style={[styles.infoCard, { backgroundColor: colors.goldFaint, borderColor: colors.gold + "20", borderRadius: colors.radius }]}>
        <Feather name="truck" size={16} color={colors.primary} />
        <Text style={[styles.infoText, { color: colors.foreground }]}>
          Estimate your PCS entitlements including DLA, TLE, per diem, MALT, and PPM reimbursement.
        </Text>
      </View>

      <View style={styles.section}>
        <Text style={[styles.sectionTitle, { color: colors.mutedForeground }]}>MOVE DETAILS</Text>

        <View style={[styles.inputCard, { ...glassSurface, backgroundColor: colors.card, borderColor: colors.border, borderRadius: colors.radius }]}>
          <PickerSelect
            label="From Base"
            items={installationItems}
            value={origin}
            onValueChange={setOrigin}
          />

          <View style={[styles.divider, { backgroundColor: colors.border }]} />

          <PickerSelect
            label="To Base"
            items={installationItems}
            value={destination}
            onValueChange={setDestination}
          />

          {dtodDistance !== null && (
            <View style={[styles.distanceBadge, { backgroundColor: colors.primary + "10", borderColor: colors.primary + "20", borderRadius: colors.radius }]}>
              <Feather name="map-pin" size={14} color={colors.primary} />
              <Text style={[styles.distanceText, { color: colors.foreground }]}>
                DTOD Distance: <Text style={{ fontFamily: "PlusJakartaSans_700Bold" }}>{dtodDistance.toLocaleString()} miles</Text>
              </Text>
            </View>
          )}

          {distanceNotFound && (
            <>
              <View style={[styles.warningBox, { backgroundColor: colors.warning + "10", borderRadius: colors.radius }]}>
                <Feather name="alert-triangle" size={14} color={colors.warning} />
                <Text style={[styles.warningText, { color: colors.foreground }]}>
                  Distance not found. Enter the official DTOD distance from your travel orders.
                </Text>
              </View>
              <Text style={[styles.inputLabel, { color: colors.foreground }]}>DTOD Distance (miles)</Text>
              <View style={[styles.textInputWrapper, { borderColor: colors.border, borderRadius: colors.radius }]}>
                <TextInput
                  style={[styles.textInput, { color: colors.foreground }]}
                  value={manualMiles}
                  onChangeText={(t) => setManualMiles(t.replace(/[^0-9]/g, ""))}
                  keyboardType="numeric"
                  placeholder="Enter miles"
                  placeholderTextColor={colors.mutedForeground}
                />
              </View>
            </>
          )}

          <View style={[styles.divider, { backgroundColor: colors.border }]} />

          <PickerSelect
            label="Pay Grade"
            items={rankItems}
            value={payGrade}
            onValueChange={setPayGrade}
          />

          <View style={[styles.divider, { backgroundColor: colors.border }]} />

          <TouchableOpacity
            style={styles.toggleRow}
            onPress={() => setWithDependents(!withDependents)}
            activeOpacity={0.7}
          >
            <Text style={[styles.inputLabel, { color: colors.foreground, flex: 1 }]}>With Dependents</Text>
            <View style={[styles.toggle, { backgroundColor: withDependents ? colors.primary : colors.secondary }]}>
              <View style={[styles.toggleDot, { ...glassSurface, backgroundColor: colors.card, transform: [{ translateX: withDependents ? 14 : 0 }] }]} />
            </View>
          </TouchableOpacity>

          <View style={[styles.divider, { backgroundColor: colors.border }]} />

          <View style={styles.rowInputs}>
            <View style={{ flex: 1 }}>
              <Text style={[styles.inputLabel, { color: colors.foreground }]}>Est. Weight (lbs)</Text>
              <View style={[styles.textInputWrapper, { borderColor: colors.border, borderRadius: colors.radius }]}>
                <TextInput
                  style={[styles.textInput, { color: colors.foreground }]}
                  value={estimatedWeight}
                  onChangeText={(t) => setEstimatedWeight(t.replace(/[^0-9]/g, ""))}
                  keyboardType="numeric"
                  placeholder="5000"
                  placeholderTextColor={colors.mutedForeground}
                />
              </View>
            </View>
            <View style={{ flex: 1 }}>
              <Text style={[styles.inputLabel, { color: colors.foreground }]}>TLE Days (max 10)</Text>
              <View style={[styles.textInputWrapper, { borderColor: colors.border, borderRadius: colors.radius }]}>
                <TextInput
                  style={[styles.textInput, { color: colors.foreground }]}
                  value={tleDays}
                  onChangeText={(t) => setTleDays(t.replace(/[^0-9]/g, ""))}
                  keyboardType="numeric"
                  placeholder="5"
                  placeholderTextColor={colors.mutedForeground}
                />
              </View>
            </View>
          </View>

          {effectiveDistance > 0 && (
            <View style={[styles.travelInfo, { backgroundColor: colors.secondary, borderRadius: colors.radius }]}>
              <Text style={[styles.travelInfoText, { color: colors.mutedForeground }]}>
                Travel days: {travelDays} | MALT rate: ${MALT_RATE_PER_MILE}/mile
              </Text>
            </View>
          )}
        </View>

        <TouchableOpacity
          style={[
            styles.calculateBtn,
            {
              backgroundColor: canCalculate ? colors.primary : colors.secondary,
              borderRadius: colors.radius,
            },
          ]}
          onPress={() => {
            if (!canCalculate) return;
            setCalculated(true);
            if (Platform.OS !== "web") Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
          }}
          activeOpacity={canCalculate ? 0.8 : 1}
        >
          <Feather name="check-circle" size={18} color={canCalculate ? colors.primaryForeground : colors.mutedForeground} />
          <Text style={[styles.calculateBtnText, { color: canCalculate ? colors.primaryForeground : colors.mutedForeground }]}>
            Calculate PCS Entitlements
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
              <Text style={[styles.totalLabel, { color: colors.primary }]}>ESTIMATED TOTAL ENTITLEMENTS</Text>
              <Text style={[styles.totalAmount, { color: colors.primary }]}>{formatCurrency(results.totalEstimate)}</Text>
            </View>
          </View>

          <View style={styles.resultGrid}>
            <ResultCard icon="home" label="DLA" amount={results.dla} description="Dislocation Allowance" colors={colors} />
            <ResultCard icon="map" label="TLE" amount={results.tle} description={`${parseInt(tleDays)} days at ${formatCurrency(TLE_RATE_PER_DAY)}/day`} colors={colors} />
            <ResultCard icon="map-pin" label="MALT" amount={results.maltReimbursement} description={`${effectiveDistance.toLocaleString()} mi x $${MALT_RATE_PER_MILE}/mi${withDependents ? " x 2" : ""}`} colors={colors} />
            <ResultCard icon="calendar" label="Per Diem" amount={results.perDiem} description={`${results.perDiemDays} days at ${formatCurrency(PER_DIEM_CONUS)}/day`} colors={colors} />
            <ResultCard icon="package" label="PPM/DITY" amount={results.ppmReimbursement} description={`${results.estimatedWeight.toLocaleString()} lbs (max: ${results.weightAllowance.toLocaleString()} lbs)`} colors={colors} />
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

export default function PCSCalculatorScreen() {
  return (
    <ProFeatureGate featureName="PCS Calculator">
      <PCSCalculatorContent />
    </ProFeatureGate>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: { flexDirection: "row", alignItems: "center", paddingHorizontal: 16, paddingBottom: 14, borderBottomWidth: 1, gap: 12 },
  backBtn: { width: 40, height: 40, alignItems: "center", justifyContent: "center" },
  headerCenter: { flex: 1 },
  eyebrow: { fontSize: 9, fontFamily: "PlusJakartaSans_500Medium", letterSpacing: 2.5, textTransform: "uppercase", marginBottom: 2 },
  title: { fontSize: 22, fontFamily: "PlusJakartaSans_700Bold", letterSpacing: 0.5 },
  spacer: { width: 40 },
  infoCard: { flexDirection: "row", marginHorizontal: 16, marginTop: 16, padding: 14, gap: 12, alignItems: "flex-start", borderWidth: 1 },
  infoText: { flex: 1, fontSize: 13, fontFamily: "PlusJakartaSans_400Regular", lineHeight: 20 },
  section: { paddingHorizontal: 16, paddingTop: 20, gap: 12 },
  sectionTitle: { fontSize: 9, fontFamily: "PlusJakartaSans_600SemiBold", letterSpacing: 3 },
  inputCard: { padding: 16, borderWidth: 1, gap: 12 },
  inputLabel: { fontSize: 14, fontFamily: "PlusJakartaSans_500Medium" },
  divider: { height: 1 },
  textInputWrapper: { flexDirection: "row", alignItems: "center", borderWidth: 1, paddingHorizontal: 12 },
  textInput: { flex: 1, fontSize: 14, fontFamily: "PlusJakartaSans_500Medium", paddingVertical: 10 },
  distanceBadge: { flexDirection: "row", alignItems: "center", gap: 8, padding: 10, borderWidth: 1 },
  distanceText: { fontSize: 13, fontFamily: "PlusJakartaSans_400Regular" },
  warningBox: { flexDirection: "row", gap: 8, padding: 10, alignItems: "flex-start" },
  warningText: { flex: 1, fontSize: 12, fontFamily: "PlusJakartaSans_400Regular", lineHeight: 18 },
  toggleRow: { flexDirection: "row", alignItems: "center", gap: 8 },
  toggle: { width: 36, height: 22, borderRadius: 11, padding: 2, justifyContent: "center" },
  toggleDot: { width: 18, height: 18, borderRadius: 9 },
  rowInputs: { flexDirection: "row", gap: 12 },
  travelInfo: { padding: 8 },
  travelInfoText: { fontSize: 11, fontFamily: "PlusJakartaSans_400Regular", textAlign: "center" },
  calculateBtn: { flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 8, paddingVertical: 14 },
  calculateBtnText: { fontSize: 15, fontFamily: "PlusJakartaSans_600SemiBold" },
  totalCard: { flexDirection: "row", padding: 16, gap: 14, alignItems: "center", borderWidth: 1 },
  totalIcon: { width: 48, height: 48, borderRadius: 12, alignItems: "center", justifyContent: "center" },
  totalLabel: { fontSize: 9, fontFamily: "PlusJakartaSans_600SemiBold", letterSpacing: 2, textTransform: "uppercase" },
  totalAmount: { fontSize: 28, fontFamily: "PlusJakartaSans_700Bold" },
  resultGrid: { gap: 8 },
  resultCard: { padding: 14, borderWidth: 1, gap: 8 },
  resultCardHeader: { flexDirection: "row", alignItems: "center", gap: 10 },
  resultIcon: { width: 34, height: 34, borderRadius: 8, alignItems: "center", justifyContent: "center" },
  resultLabel: { fontSize: 9, fontFamily: "PlusJakartaSans_600SemiBold", letterSpacing: 1.5, textTransform: "uppercase" },
  resultAmount: { fontSize: 20, fontFamily: "PlusJakartaSans_700Bold" },
  resultDesc: { fontSize: 12, fontFamily: "PlusJakartaSans_400Regular", lineHeight: 18 },
});
