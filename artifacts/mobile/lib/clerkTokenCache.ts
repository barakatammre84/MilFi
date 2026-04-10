import { Platform } from "react-native";
import type { TokenCache } from "@clerk/clerk-expo";

let secureStore: typeof import("expo-secure-store") | null = null;

if (Platform.OS !== "web") {
  try {
    secureStore = require("expo-secure-store");
  } catch {}
}

export const tokenCache: TokenCache = {
  async getToken(key: string): Promise<string | null> {
    if (secureStore) {
      return secureStore.getItemAsync(key);
    }
    return null;
  },
  async saveToken(key: string, value: string): Promise<void> {
    if (secureStore) {
      await secureStore.setItemAsync(key, value);
    }
  },
};
