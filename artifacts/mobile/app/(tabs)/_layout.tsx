import { BlurView } from "expo-blur";
import { Tabs } from "expo-router";
import { SymbolView } from "expo-symbols";
import { Feather } from "@expo/vector-icons";
import React from "react";
import { Platform, StyleSheet, View } from "react-native";

import { useTheme } from "@/context/ThemeContext";
import { useColors } from "@/hooks/useColors";

function ClassicTabLayout() {
  const colors = useColors();
  const { resolvedScheme } = useTheme();
  const isDark = resolvedScheme === "dark";
  const isIOS = Platform.OS === "ios";
  const isWeb = Platform.OS === "web";

  return (
    <Tabs
      screenOptions={{
        tabBarActiveTintColor: isDark ? colors.gold : "#002868",
        tabBarInactiveTintColor: colors.mutedForeground,
        headerShown: false,
        sceneStyle: { backgroundColor: "transparent" },
        tabBarLabelStyle: {
          fontSize: 10.5,
          fontFamily: "PlusJakartaSans_600SemiBold",
          letterSpacing: 0.1,
          marginTop: -2,
        },
        tabBarStyle: {
          position: "absolute",
          marginHorizontal: 14,
          bottom: isWeb ? 14 : 18,
          height: 70,
          paddingTop: 8,
          paddingBottom: 10,
          borderRadius: 28,
          borderTopWidth: 1,
          borderWidth: 1,
          borderColor: isDark ? "rgba(255,255,255,0.12)" : "rgba(255,255,255,0.9)",
          borderTopColor: isDark ? "rgba(255,255,255,0.12)" : "rgba(255,255,255,0.9)",
          backgroundColor: "transparent",
          elevation: 10,
          shadowColor: "#002868",
          shadowOpacity: 0.16,
          shadowRadius: 30,
          shadowOffset: { width: 0, height: 14 },
          overflow: "hidden",
        },
        tabBarBackground: () =>
          isIOS ? (
            <BlurView
              intensity={80}
              tint={isDark ? "systemThinMaterialDark" : "systemUltraThinMaterialLight"}
              style={[StyleSheet.absoluteFill, { borderRadius: 28, overflow: "hidden" }]}
            />
          ) : (
            <View
              style={[
                StyleSheet.absoluteFill,
                {
                  borderRadius: 28,
                  backgroundColor: isDark
                    ? "rgba(22,34,64,0.7)"
                    : isWeb
                      ? "rgba(255,255,255,0.55)"
                      : "rgba(255,255,255,0.9)",
                },
                isWeb
                  ? ({
                      backdropFilter: "blur(24px) saturate(190%)",
                      WebkitBackdropFilter: "blur(24px) saturate(190%)",
                    } as object)
                  : null,
              ]}
            />
          ),
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: "Dashboard",
          tabBarIcon: ({ color }) =>
            isIOS ? (
              <SymbolView name="square.grid.2x2" tintColor={color} size={22} />
            ) : (
              <Feather name="grid" size={20} color={color} />
            ),
        }}
      />
      <Tabs.Screen
        name="recurring"
        options={{
          title: "Recurring",
          tabBarIcon: ({ color }) =>
            isIOS ? (
              <SymbolView name="repeat" tintColor={color} size={22} />
            ) : (
              <Feather name="repeat" size={20} color={color} />
            ),
        }}
      />
      <Tabs.Screen
        name="budget"
        options={{
          title: "Spending",
          tabBarIcon: ({ color }) =>
            isIOS ? (
              <SymbolView name="chart.pie" tintColor={color} size={22} />
            ) : (
              <Feather name="pie-chart" size={20} color={color} />
            ),
        }}
      />
      <Tabs.Screen
        name="pay"
        options={{
          title: "Pay",
          tabBarIcon: ({ color }) =>
            isIOS ? (
              <SymbolView name="dollarsign.circle" tintColor={color} size={22} />
            ) : (
              <Feather name="dollar-sign" size={20} color={color} />
            ),
        }}
      />
      <Tabs.Screen
        name="more"
        options={{
          title: "More",
          tabBarIcon: ({ color }) =>
            isIOS ? (
              <SymbolView name="line.3.horizontal" tintColor={color} size={22} />
            ) : (
              <Feather name="menu" size={20} color={color} />
            ),
        }}
      />
    </Tabs>
  );
}

export default function TabLayout() {
  return <ClassicTabLayout />;
}
