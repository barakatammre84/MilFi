import AsyncStorage from "@react-native-async-storage/async-storage";

import type { MoneySetup } from "@workspace/shared";

/** Saved on this phone only. Nothing is sent to the server. */
const KEY = "@milfi_money_setup";

export async function loadMoneySetup(): Promise<MoneySetup | null> {
  try {
    const raw = await AsyncStorage.getItem(KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as MoneySetup;
    if (typeof parsed?.balance !== "number" || !parsed.schedule || !Array.isArray(parsed.bills)) return null;
    return parsed;
  } catch {
    return null;
  }
}

export async function saveMoneySetup(setup: MoneySetup): Promise<void> {
  await AsyncStorage.setItem(KEY, JSON.stringify(setup));
}

export async function clearMoneySetup(): Promise<void> {
  await AsyncStorage.removeItem(KEY);
}
