import { Feather } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import React, { useCallback, useEffect, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { glassSurface } from "@/components/Glass";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { useColors } from "@/hooks/useColors";
import {
  createLinkToken,
  disconnectInstitution,
  exchangeToken,
  fetchInstitutions,
  fetchLiabilities,
  fetchTransactions,
  type PlaidInstitution,
  type PlaidLiability,
  type TransactionsData,
  type PlaidTransaction,
} from "@/lib/api";

type PlaidLinkWebHook = typeof import("react-plaid-link").usePlaidLink;
type PlaidLinkOnSuccessMetadata = import("react-plaid-link").PlaidLinkOnSuccessMetadata;
type PlaidNativeSDK = typeof import("react-native-plaid-link-sdk");

let webUsePlaidLink: PlaidLinkWebHook | null = null;
let nativePlaid: PlaidNativeSDK | null = null;

if (Platform.OS === "web") {
  try {
    webUsePlaidLink = require("react-plaid-link").usePlaidLink;
  } catch {}
} else {
  try {
    nativePlaid = require("react-native-plaid-link-sdk");
  } catch {}
}

function WebPlaidLinkOpener({
  linkToken,
  onSuccess,
  onExit,
}: {
  linkToken: string;
  onSuccess: (publicToken: string, institutionName: string | null) => void;
  onExit: () => void;
}) {
  if (!webUsePlaidLink) return null;

  const { open, ready } = webUsePlaidLink({
    token: linkToken,
    onSuccess: (public_token: string, metadata: PlaidLinkOnSuccessMetadata) => {
      onSuccess(public_token, metadata?.institution?.name ?? null);
    },
    onExit: () => {
      onExit();
    },
  });

  useEffect(() => {
    if (ready) {
      open();
    }
  }, [ready, open]);

  return null;
}

function PlaidLinkButton({ onLinked }: { onLinked: () => void }) {
  const colors = useColors();
  const [loading, setLoading] = useState(false);
  const [webLinkToken, setWebLinkToken] = useState<string | null>(null);

  const handleExchangeSuccess = useCallback(
    async (publicToken: string, institutionName: string | null) => {
      try {
        await exchangeToken(publicToken, institutionName);
        onLinked();
      } catch {
        Alert.alert("Error", "Failed to link bank account.");
      }
    },
    [onLinked],
  );

  const openNativePlaid = useCallback(
    async (token: string) => {
      if (!nativePlaid) {
        Alert.alert("Error", "Plaid SDK not available on this platform.");
        return;
      }
      nativePlaid.create({ token });
      nativePlaid.open({
        onSuccess: (success) => {
          const publicToken = success.publicToken;
          const instName = success.metadata.institution?.name ?? null;
          handleExchangeSuccess(publicToken, instName);
        },
        onExit: () => {},
      });
    },
    [handleExchangeSuccess],
  );

  const handlePress = useCallback(async () => {
    setLoading(true);
    try {
      const token = await createLinkToken();

      if (Platform.OS === "web") {
        setWebLinkToken(token);
      } else {
        await openNativePlaid(token);
      }
    } catch {
      Alert.alert("Error", "Failed to connect to Plaid.");
    } finally {
      setLoading(false);
    }
  }, [openNativePlaid]);

  const handleWebSuccess = useCallback(
    (publicToken: string, institutionName: string | null) => {
      setWebLinkToken(null);
      handleExchangeSuccess(publicToken, institutionName);
    },
    [handleExchangeSuccess],
  );

  const handleWebExit = useCallback(() => {
    setWebLinkToken(null);
  }, []);

  return (
    <>
      <TouchableOpacity
        style={[styles.connectBtn, { backgroundColor: colors.primary, borderRadius: colors.radius }]}
        onPress={handlePress}
        disabled={loading}
        activeOpacity={0.7}
      >
        {loading ? (
          <ActivityIndicator size="small" color={colors.onAccent} />
        ) : (
          <Feather name="plus" size={16} color={colors.onAccent} />
        )}
        <Text style={[styles.connectBtnText, { color: colors.onAccent }]}>
          {loading ? "Connecting..." : "Connect Bank"}
        </Text>
      </TouchableOpacity>
      {webLinkToken && Platform.OS === "web" && (
        <WebPlaidLinkOpener
          linkToken={webLinkToken}
          onSuccess={handleWebSuccess}
          onExit={handleWebExit}
        />
      )}
    </>
  );
}

function formatCurrency(amount: number | null): string {
  if (amount === null || amount === undefined) return "\u2014";
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
  }).format(amount);
}

function formatDate(dateStr: string): string {
  return new Date(dateStr + "T00:00:00").toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
  });
}

const LIABILITY_LABELS: Record<string, string> = {
  credit_card: "Credit Card",
  student_loan: "Student Loan",
  mortgage: "Mortgage",
};

function InstitutionCard({
  institution,
  onDisconnect,
  disconnecting,
}: {
  institution: PlaidInstitution;
  onDisconnect: (itemId: string) => void;
  disconnecting: boolean;
}) {
  const colors = useColors();
  return (
    <View
      style={[styles.card, { ...glassSurface, backgroundColor: colors.card, borderColor: colors.border, borderRadius: colors.radius }]}
    >
      <View style={styles.cardRow}>
        <View style={[styles.iconWrap, { backgroundColor: colors.primary + "14" }]}>
          <Feather name="home" size={16} color={colors.primary} />
        </View>
        <View style={styles.cardContent}>
          <Text style={[styles.cardTitle, { color: colors.foreground }]}>
            {institution.institutionName || "Unknown Institution"}
          </Text>
          <Text style={[styles.cardSub, { color: colors.mutedForeground }]}>
            Connected {new Date(institution.connectedAt).toLocaleDateString()}
          </Text>
        </View>
        <TouchableOpacity
          onPress={() => onDisconnect(institution.itemId)}
          disabled={disconnecting}
          style={styles.disconnectBtn}
        >
          {disconnecting ? (
            <ActivityIndicator size="small" color={colors.destructive} />
          ) : (
            <Feather name="trash-2" size={16} color={colors.destructive} />
          )}
        </TouchableOpacity>
      </View>
    </View>
  );
}

function LiabilityCard({ liability }: { liability: PlaidLiability }) {
  const colors = useColors();
  const iconName: keyof typeof Feather.glyphMap =
    liability.type === "mortgage"
      ? "home"
      : liability.type === "student_loan"
        ? "book"
        : "credit-card";
  return (
    <View
      style={[styles.card, { ...glassSurface, backgroundColor: colors.card, borderColor: colors.border, borderRadius: colors.radius }]}
    >
      <View style={styles.cardRow}>
        <View style={[styles.iconWrap, { backgroundColor: colors.gold + "18" }]}>
          <Feather name={iconName} size={16} color={colors.gold} />
        </View>
        <View style={styles.cardContent}>
          <Text style={[styles.cardTitle, { color: colors.foreground }]}>{liability.name}</Text>
          <Text style={[styles.cardSub, { color: colors.mutedForeground }]}>
            {LIABILITY_LABELS[liability.type] || liability.type}
            {liability.institution ? ` \u00B7 ${liability.institution}` : ""}
          </Text>
        </View>
        <View style={styles.cardRight}>
          <Text style={[styles.cardAmount, { color: colors.foreground }]}>
            {formatCurrency(liability.balance)}
          </Text>
          {liability.apr !== null && liability.apr !== undefined && (
            <Text style={[styles.cardSub, { color: colors.mutedForeground }]}>
              {liability.apr}% APR
            </Text>
          )}
        </View>
      </View>
      {liability.minimumPayment !== null && liability.minimumPayment !== undefined && (
        <View style={[styles.minPayRow, { borderTopColor: colors.border }]}>
          <Text style={[styles.minPayLabel, { color: colors.mutedForeground }]}>Min. Payment</Text>
          <Text style={[styles.minPayValue, { color: colors.foreground }]}>
            {formatCurrency(liability.minimumPayment)}
          </Text>
        </View>
      )}
      {liability.isScraEligible && (
        <View style={[styles.scraRow, { backgroundColor: colors.warning + "10" }]}>
          <Feather name="alert-triangle" size={12} color={colors.warning} />
          <Text style={[styles.scraText, { color: colors.warning }]}>
            SCRA eligible — may qualify for 6% rate cap
          </Text>
        </View>
      )}
    </View>
  );
}

function TransactionFlagCard({
  title,
  icon,
  iconColor,
  bgColor,
  borderColor,
  transactions,
}: {
  title: string;
  icon: keyof typeof Feather.glyphMap;
  iconColor: string;
  bgColor: string;
  borderColor: string;
  transactions: PlaidTransaction[];
}) {
  const colors = useColors();
  if (transactions.length === 0) return null;
  return (
    <View style={[styles.flagCard, { backgroundColor: bgColor, borderColor, borderRadius: colors.radius }]}>
      <View style={styles.flagHeader}>
        <Feather name={icon} size={16} color={iconColor} />
        <Text style={[styles.flagTitle, { color: iconColor }]}>{title}</Text>
      </View>
      {transactions.map((tx) => (
        <View key={tx.id} style={styles.flagRow}>
          <View style={styles.flagRowLeft}>
            <Text style={[styles.flagName, { color: colors.foreground }]}>
              {tx.name || "Unknown"}
            </Text>
            <Text style={[styles.flagDate, { color: colors.mutedForeground }]}>
              {formatDate(tx.date)}
            </Text>
          </View>
          <Text style={[styles.flagAmount, { color: iconColor }]}>
            {formatCurrency(Math.abs(tx.amount))}
          </Text>
        </View>
      ))}
    </View>
  );
}

export default function ConnectedAccountsScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const router = useRouter();

  const [institutions, setInstitutions] = useState<PlaidInstitution[]>([]);
  const [liabilities, setLiabilities] = useState<PlaidLiability[]>([]);
  const [txData, setTxData] = useState<TransactionsData | null>(null);
  const [loadingInstitutions, setLoadingInstitutions] = useState(true);
  const [loadingLiabilities, setLoadingLiabilities] = useState(false);
  const [loadingTransactions, setLoadingTransactions] = useState(false);
  const [disconnectingId, setDisconnectingId] = useState<string | null>(null);

  const loadInstitutions = useCallback(async () => {
    try {
      const items = await fetchInstitutions();
      setInstitutions(items);
    } catch {
      console.warn("Failed to fetch institutions");
    } finally {
      setLoadingInstitutions(false);
    }
  }, []);

  const loadLiabilities = useCallback(async () => {
    setLoadingLiabilities(true);
    try {
      const items = await fetchLiabilities();
      setLiabilities(items);
    } catch {
      console.warn("Failed to fetch liabilities");
    } finally {
      setLoadingLiabilities(false);
    }
  }, []);

  const loadTransactions = useCallback(async () => {
    setLoadingTransactions(true);
    try {
      const data = await fetchTransactions();
      setTxData(data);
    } catch {
      console.warn("Failed to fetch transactions");
    } finally {
      setLoadingTransactions(false);
    }
  }, []);

  useEffect(() => {
    loadInstitutions();
  }, [loadInstitutions]);

  useEffect(() => {
    if (institutions.length > 0 && liabilities.length === 0 && !loadingLiabilities) {
      loadLiabilities();
    }
  }, [institutions, liabilities.length, loadingLiabilities, loadLiabilities]);

  useEffect(() => {
    if (institutions.length > 0 && !txData && !loadingTransactions) {
      loadTransactions();
    }
  }, [institutions, txData, loadingTransactions, loadTransactions]);

  const handleLinked = useCallback(() => {
    loadInstitutions();
    loadLiabilities();
    loadTransactions();
  }, [loadInstitutions, loadLiabilities, loadTransactions]);

  const handleDisconnect = useCallback(
    async (itemId: string) => {
      const doDisconnect = async () => {
        setDisconnectingId(itemId);
        try {
          await disconnectInstitution(itemId);
          setTxData(null);
          await loadInstitutions();
          loadLiabilities();
          loadTransactions();
        } catch {
          Alert.alert("Error", "Failed to disconnect institution.");
        } finally {
          setDisconnectingId(null);
        }
      };

      if (Platform.OS === "web") {
        if (window.confirm("Disconnect this institution?")) {
          doDisconnect();
        }
      } else {
        Alert.alert("Disconnect", "Remove this institution?", [
          { text: "Cancel", style: "cancel" },
          { text: "Disconnect", style: "destructive", onPress: doDisconnect },
        ]);
      }
    },
    [loadInstitutions, loadLiabilities, loadTransactions],
  );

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
      <View
        style={[
          styles.header,
          { borderBottomColor: colors.border, paddingTop: Platform.OS === "web" ? 16 : insets.top + 16 },
        ]}
      >
        <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
          <Feather name="arrow-left" size={22} color={colors.foreground} />
        </TouchableOpacity>
        <View style={styles.headerCenter}>
          <Text style={[styles.eyebrow, { color: colors.mutedForeground }]}>PLAID</Text>
          <Text style={[styles.title, { color: colors.foreground }]}>Connected Accounts</Text>
        </View>
        <View style={styles.spacer} />
      </View>

      <View style={styles.section}>
        <View style={styles.sectionRow}>
          <Text style={[styles.sectionTitle, { color: colors.mutedForeground }]}>INSTITUTIONS</Text>
          <PlaidLinkButton onLinked={handleLinked} />
        </View>

        {loadingInstitutions ? (
          <View style={[styles.emptyCard, { ...glassSurface, backgroundColor: colors.card, borderColor: colors.border, borderRadius: colors.radius }]}>
            <ActivityIndicator size="small" color={colors.primary} />
          </View>
        ) : institutions.length === 0 ? (
          <View style={[styles.emptyCard, { ...glassSurface, backgroundColor: colors.card, borderColor: colors.border, borderRadius: colors.radius }]}>
            <Feather name="credit-card" size={28} color={colors.mutedForeground} style={{ opacity: 0.4 }} />
            <Text style={[styles.emptyText, { color: colors.mutedForeground }]}>
              No bank accounts connected yet.
            </Text>
            <Text style={[styles.emptySubtext, { color: colors.mutedForeground }]}>
              Connect your bank to import liabilities and detect DFAS deposits.
            </Text>
          </View>
        ) : (
          institutions.map((inst) => (
            <InstitutionCard
              key={inst.itemId}
              institution={inst}
              onDisconnect={handleDisconnect}
              disconnecting={disconnectingId === inst.itemId}
            />
          ))
        )}
      </View>

      {institutions.length > 0 && (
        <>
          {txData?.predatoryPayments && txData.predatoryPayments.length > 0 && (
            <View style={styles.section}>
              <TransactionFlagCard
                title="Predatory Lender Alert"
                icon="shield-off"
                iconColor={colors.destructive}
                bgColor={colors.destructive + "08"}
                borderColor={colors.destructive + "30"}
                transactions={txData.predatoryPayments}
              />
              <Text style={[styles.flagNote, { color: colors.mutedForeground }]}>
                As a service member, you may have legal protections under the MLA (Military Lending Act).
              </Text>
            </View>
          )}

          {txData?.dfasDeposits && txData.dfasDeposits.length > 0 && (
            <View style={styles.section}>
              <TransactionFlagCard
                title="DFAS Deposits Detected"
                icon="dollar-sign"
                iconColor={colors.success}
                bgColor={colors.success + "08"}
                borderColor={colors.success + "30"}
                transactions={txData.dfasDeposits}
              />
            </View>
          )}

          <View style={styles.section}>
            <View style={styles.sectionRow}>
              <Text style={[styles.sectionTitle, { color: colors.mutedForeground }]}>LIABILITIES</Text>
              <TouchableOpacity
                onPress={loadLiabilities}
                disabled={loadingLiabilities}
                style={[styles.refreshBtn, { borderColor: colors.border, borderRadius: colors.radius }]}
              >
                <Feather
                  name="refresh-cw"
                  size={14}
                  color={loadingLiabilities ? colors.mutedForeground : colors.foreground}
                />
                <Text
                  style={[
                    styles.refreshText,
                    { color: loadingLiabilities ? colors.mutedForeground : colors.foreground },
                  ]}
                >
                  {loadingLiabilities ? "Loading..." : "Refresh"}
                </Text>
              </TouchableOpacity>
            </View>

            {loadingLiabilities ? (
              <View style={[styles.emptyCard, { ...glassSurface, backgroundColor: colors.card, borderColor: colors.border, borderRadius: colors.radius }]}>
                <ActivityIndicator size="small" color={colors.primary} />
              </View>
            ) : liabilities.length === 0 ? (
              <View style={[styles.emptyCard, { ...glassSurface, backgroundColor: colors.card, borderColor: colors.border, borderRadius: colors.radius }]}>
                <Text style={[styles.emptyText, { color: colors.mutedForeground }]}>
                  No liabilities found. Tap Refresh to load.
                </Text>
              </View>
            ) : (
              liabilities.map((liability, idx) => (
                <LiabilityCard key={`${liability.name}-${idx}`} liability={liability} />
              ))
            )}
          </View>

          <View style={styles.section}>
            <View style={styles.sectionRow}>
              <Text style={[styles.sectionTitle, { color: colors.mutedForeground }]}>
                TRANSACTION FLAGS
              </Text>
              <TouchableOpacity
                onPress={loadTransactions}
                disabled={loadingTransactions}
                style={[styles.refreshBtn, { borderColor: colors.border, borderRadius: colors.radius }]}
              >
                <Feather
                  name="refresh-cw"
                  size={14}
                  color={loadingTransactions ? colors.mutedForeground : colors.foreground}
                />
                <Text
                  style={[
                    styles.refreshText,
                    { color: loadingTransactions ? colors.mutedForeground : colors.foreground },
                  ]}
                >
                  {loadingTransactions ? "Loading..." : "Refresh"}
                </Text>
              </TouchableOpacity>
            </View>

            {loadingTransactions ? (
              <View style={[styles.emptyCard, { ...glassSurface, backgroundColor: colors.card, borderColor: colors.border, borderRadius: colors.radius }]}>
                <ActivityIndicator size="small" color={colors.primary} />
              </View>
            ) : !txData ||
              (txData.dfasDeposits.length === 0 && txData.predatoryPayments.length === 0) ? (
              <View style={[styles.emptyCard, { ...glassSurface, backgroundColor: colors.card, borderColor: colors.border, borderRadius: colors.radius }]}>
                <Text style={[styles.emptyText, { color: colors.mutedForeground }]}>
                  {txData
                    ? "No flagged transactions in the last 90 days."
                    : "Tap Refresh to scan transactions."}
                </Text>
              </View>
            ) : null}
          </View>
        </>
      )}
    </ScrollView>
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
  eyebrow: { fontSize: 9, fontFamily: "PlusJakartaSans_500Medium", letterSpacing: 2.5 },
  title: { fontSize: 22, fontFamily: "PlusJakartaSans_700Bold", letterSpacing: 0.5 },
  spacer: { width: 40 },
  section: { paddingHorizontal: 16, paddingTop: 20, gap: 8 },
  sectionRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 4,
  },
  sectionTitle: {
    fontSize: 9,
    fontFamily: "PlusJakartaSans_600SemiBold",
    letterSpacing: 3,
  },
  connectBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingVertical: 8,
    paddingHorizontal: 14,
  },
  connectBtnText: {
    fontSize: 13,
    fontFamily: "PlusJakartaSans_600SemiBold",
  },
  refreshBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingVertical: 6,
    paddingHorizontal: 10,
    borderWidth: 1,
  },
  refreshText: {
    fontSize: 12,
    fontFamily: "PlusJakartaSans_500Medium",
  },
  card: {
    borderWidth: 1,
    overflow: "hidden",
  },
  cardRow: {
    flexDirection: "row",
    alignItems: "center",
    padding: 14,
    gap: 12,
  },
  iconWrap: {
    width: 36,
    height: 36,
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
  },
  cardContent: { flex: 1, gap: 2 },
  cardTitle: { fontSize: 14, fontFamily: "PlusJakartaSans_600SemiBold" },
  cardSub: { fontSize: 11, fontFamily: "PlusJakartaSans_400Regular" },
  cardRight: { alignItems: "flex-end", gap: 2 },
  cardAmount: { fontSize: 14, fontFamily: "PlusJakartaSans_600SemiBold" },
  disconnectBtn: {
    width: 36,
    height: 36,
    alignItems: "center",
    justifyContent: "center",
  },
  minPayRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderTopWidth: 1,
  },
  minPayLabel: { fontSize: 12, fontFamily: "PlusJakartaSans_400Regular" },
  minPayValue: { fontSize: 12, fontFamily: "PlusJakartaSans_600SemiBold" },
  scraRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingHorizontal: 14,
    paddingVertical: 8,
  },
  scraText: { fontSize: 11, fontFamily: "PlusJakartaSans_500Medium" },
  flagCard: {
    borderWidth: 1,
    padding: 14,
    gap: 10,
  },
  flagHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  flagTitle: { fontSize: 14, fontFamily: "PlusJakartaSans_700Bold" },
  flagRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingVertical: 4,
  },
  flagRowLeft: { flex: 1, gap: 2 },
  flagName: { fontSize: 13, fontFamily: "PlusJakartaSans_500Medium" },
  flagDate: { fontSize: 11, fontFamily: "PlusJakartaSans_400Regular" },
  flagAmount: { fontSize: 13, fontFamily: "PlusJakartaSans_600SemiBold" },
  flagNote: {
    fontSize: 11,
    fontFamily: "PlusJakartaSans_400Regular",
    lineHeight: 16,
    paddingHorizontal: 4,
  },
  emptyCard: {
    borderWidth: 1,
    padding: 24,
    alignItems: "center",
    gap: 8,
  },
  emptyText: { fontSize: 13, fontFamily: "PlusJakartaSans_500Medium", textAlign: "center" },
  emptySubtext: { fontSize: 11, fontFamily: "PlusJakartaSans_400Regular", textAlign: "center" },
});
