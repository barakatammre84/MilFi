import Constants from "expo-constants";
import { Platform } from "react-native";

import { setBaseUrl } from "@workspace/api-client-react";

let _configured = false;

/**
 * Configure the shared `@workspace/api-client-react` HTTP client for the
 * mobile bundle.
 *
 * On web the bundle runs under the same origin as the API (proxied at `/api`),
 * so generated paths like `/api/user/profile` work without any prefix. On
 * native we point the client at the remote API host derived from
 * `EXPO_PUBLIC_DOMAIN`. Generated paths already include `/api`, so we use the
 * host alone — no `/api` suffix.
 */
export function configureApiClient(): void {
  if (_configured) return;
  _configured = true;

  if (Platform.OS === "web") {
    setBaseUrl(null);
    return;
  }

  const domain =
    Constants.expoConfig?.extra?.EXPO_PUBLIC_DOMAIN ??
    (typeof process !== "undefined"
      ? (process.env as Record<string, string | undefined>).EXPO_PUBLIC_DOMAIN
      : undefined);

  if (!domain) {
    console.warn(
      "EXPO_PUBLIC_DOMAIN is not set. Shared API client calls will fail on " +
        "native. Set EXPO_PUBLIC_DOMAIN to your server's domain.",
    );
    setBaseUrl(null);
    return;
  }

  const host = domain.includes("://") ? domain : `https://${domain}`;
  setBaseUrl(host);
}
