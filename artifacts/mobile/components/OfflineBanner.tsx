import { Feather } from "@expo/vector-icons";
import NetInfo from "@react-native-community/netinfo";
import React, { useEffect, useState } from "react";
import { Platform, StyleSheet, Text, View } from "react-native";

import { useColors } from "@/hooks/useColors";

function useOnlineStatus(): boolean {
  const [isOnline, setIsOnline] = useState(true);

  useEffect(() => {
    if (Platform.OS === "web" && typeof window !== "undefined") {
      setIsOnline(navigator.onLine);
      const handleOnline = () => setIsOnline(true);
      const handleOffline = () => setIsOnline(false);
      window.addEventListener("online", handleOnline);
      window.addEventListener("offline", handleOffline);
      return () => {
        window.removeEventListener("online", handleOnline);
        window.removeEventListener("offline", handleOffline);
      };
    } else {
      const unsubscribe = NetInfo.addEventListener((state) => {
        setIsOnline(state.isConnected !== false);
      });
      return () => unsubscribe();
    }
  }, []);

  return isOnline;
}

export function OfflineBanner() {
  const colors = useColors();
  const isOnline = useOnlineStatus();

  if (isOnline) return null;

  return (
    <View style={[styles.banner, { backgroundColor: colors.warning + "20", borderColor: colors.warning + "40" }]}>
      <Feather name="wifi-off" size={14} color={colors.warning} />
      <Text style={[styles.text, { color: colors.warning }]}>
        You're offline — using cached data
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  banner: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderBottomWidth: 1,
  },
  text: {
    fontSize: 12,
    fontFamily: "PlusJakartaSans_500Medium",
  },
});
