import Constants from "expo-constants";
import { Platform } from "react-native";

export type AuthTokenGetter = () => Promise<string | null> | string | null;

let _authTokenGetter: AuthTokenGetter | null = null;

export function setPlaidAuthTokenGetter(getter: AuthTokenGetter | null): void {
  _authTokenGetter = getter;
}

function getApiBaseUrl(): string {
  if (Platform.OS === "web") {
    return "/api";
  }
  const domain =
    Constants.expoConfig?.extra?.EXPO_PUBLIC_DOMAIN ??
    (typeof process !== "undefined"
      ? (process.env as Record<string, string | undefined>)
          .EXPO_PUBLIC_DOMAIN
      : undefined);
  if (!domain) {
    console.warn(
      "EXPO_PUBLIC_DOMAIN is not set. Plaid API calls will fail on native. " +
        "Set EXPO_PUBLIC_DOMAIN to your server's domain.",
    );
    return "/api";
  }
  const host = domain.includes("://") ? domain : `https://${domain}`;
  return `${host}/api`;
}

const API_BASE = getApiBaseUrl();

async function apiFetch<T>(
  path: string,
  options: RequestInit = {},
): Promise<T> {
  const url = `${API_BASE}${path}`;

  const headers: Record<string, string> = {
    "Content-Type": "application/json",
    ...(options.headers as Record<string, string>),
  };

  if (_authTokenGetter) {
    const token = await _authTokenGetter();
    if (token) {
      headers["Authorization"] = `Bearer ${token}`;
    }
  }

  const res = await fetch(url, {
    ...options,
    credentials: "include",
    headers,
  });
  if (!res.ok) {
    throw new Error(`API ${res.status}: ${res.statusText}`);
  }
  return res.json();
}

export interface PlaidInstitution {
  id: number;
  itemId: string;
  institutionName: string | null;
  connectedAt: string;
}

export interface PlaidLiability {
  type: string;
  name: string;
  institution: string | null;
  balance: number | null;
  minimumPayment: number | null;
  apr: number | null;
  isScraEligible: boolean;
}

export interface PlaidTransaction {
  id: string;
  date: string;
  name: string | null;
  amount: number;
  category: string;
  pending: boolean;
}

export interface TransactionsData {
  transactions: PlaidTransaction[];
  dfasDeposits: PlaidTransaction[];
  predatoryPayments: PlaidTransaction[];
}

export async function createLinkToken(): Promise<string> {
  const data = await apiFetch<{ linkToken: string }>(
    "/plaid/create-link-token",
    { method: "POST" },
  );
  return data.linkToken;
}

export async function exchangeToken(
  publicToken: string,
  institutionName: string | null,
): Promise<{ success: boolean; itemId: string }> {
  return apiFetch("/plaid/exchange-token", {
    method: "POST",
    body: JSON.stringify({ publicToken, institutionName }),
  });
}

export async function fetchInstitutions(): Promise<PlaidInstitution[]> {
  const data = await apiFetch<{ institutions: PlaidInstitution[] }>(
    "/plaid/institutions",
  );
  return data.institutions || [];
}

export async function fetchLiabilities(): Promise<PlaidLiability[]> {
  const data = await apiFetch<{ liabilities: PlaidLiability[] }>(
    "/plaid/liabilities",
  );
  return data.liabilities || [];
}

export async function fetchTransactions(): Promise<TransactionsData> {
  const data = await apiFetch<TransactionsData>("/plaid/transactions");
  return {
    transactions: data.transactions || [],
    dfasDeposits: data.dfasDeposits || [],
    predatoryPayments: data.predatoryPayments || [],
  };
}

export async function disconnectInstitution(
  itemId: string,
): Promise<{ success: boolean }> {
  return apiFetch(`/plaid/institution/${itemId}`, { method: "DELETE" });
}
