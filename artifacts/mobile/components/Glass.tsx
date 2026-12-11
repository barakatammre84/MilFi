import { BlurView } from "expo-blur";
import { LinearGradient } from "expo-linear-gradient";
import React from "react";
import { Platform, StyleSheet, View, type StyleProp, type ViewStyle } from "react-native";

import { useTheme } from "@/context/ThemeContext";

/** Brand palette for the glass look: white base, blue and red details, a touch of gold. */
export const BLUE = "#002868";
export const RED = "#BF0A30";
export const GOLD = "#C9A84C";
/** Text and main buttons. */
export const DEEP = BLUE;

/** Modern display font (Plus Jakarta Sans), loaded in app/_layout.tsx. */
export const FONT = {
  display: "PlusJakartaSans_800ExtraBold",
  bold: "PlusJakartaSans_700Bold",
  semibold: "PlusJakartaSans_600SemiBold",
  medium: "PlusJakartaSans_500Medium",
} as const;

const web = <T,>(style: T) => (Platform.OS === "web" ? (style as unknown as ViewStyle) : null);

/**
 * White "liquid glass" backdrop: clean white with faint blue, red and gold
 * light pooling behind it. The colour is what the frosted cards blur,
 * so it needs to be visible but soft.
 */
export function GlassBackground() {
  const { resolvedScheme } = useTheme();
  const dark = resolvedScheme === "dark";
  const soft = web({ filter: "blur(48px)" });
  return (
    <View pointerEvents="none" style={StyleSheet.absoluteFill}>
      <LinearGradient
        colors={dark ? ["#070F22", "#0E1B36"] : ["#FFFFFF", "#FFFFFF", "#F6F8FC"]}
        style={StyleSheet.absoluteFill}
      />
      <LinearGradient
        colors={[dark ? "rgba(0,40,104,0.5)" : "rgba(0,40,104,0.13)", "rgba(0,40,104,0)"]}
        start={{ x: 0.3, y: 0.3 }}
        end={{ x: 1, y: 1 }}
        style={[styles.glow, { width: 460, height: 460, top: -160, right: -200 }, soft]}
      />
      <LinearGradient
        colors={[dark ? "rgba(191,10,48,0.25)" : "rgba(191,10,48,0.08)", "rgba(191,10,48,0)"]}
        start={{ x: 0.5, y: 0.4 }}
        end={{ x: 1, y: 1 }}
        style={[styles.glow, { width: 460, height: 460, top: 330, left: -250 }, soft]}
      />
      <LinearGradient
        colors={[dark ? "rgba(201,168,76,0.2)" : "rgba(201,168,76,0.12)", "rgba(201,168,76,0)"]}
        start={{ x: 0.5, y: 0.4 }}
        end={{ x: 0, y: 1 }}
        style={[styles.glow, { width: 420, height: 420, top: 820, right: -210 }, soft]}
      />
    </View>
  );
}

interface GlassCardProps {
  children: React.ReactNode;
  style?: StyleProp<ViewStyle>;
  radius?: number;
  /** 1 = resting card, 2 = raised hero card with a deeper shadow. */
  depth?: 1 | 2;
}

/**
 * Frosted white glass card with a light "sheen" across the top edge and a
 * layered shadow underneath. Real blur on iPhone and web; Android (where live
 * blur is slow) gets bright translucent white with the same sheen and edge.
 */
export function GlassCard({ children, style, radius = 24, depth = 1 }: GlassCardProps) {
  const { resolvedScheme } = useTheme();
  const dark = resolvedScheme === "dark";
  const fill = dark
    ? "rgba(22,34,64,0.55)"
    : Platform.OS === "android"
      ? "rgba(255,255,255,0.84)"
      : "rgba(255,255,255,0.46)";
  const edge = dark ? "rgba(255,255,255,0.12)" : "rgba(255,255,255,0.9)";

  const webGlass = web({
    backdropFilter: "blur(28px) saturate(190%)",
    WebkitBackdropFilter: "blur(28px) saturate(190%)",
    boxShadow:
      depth === 2
        ? "0 1px 0 rgba(255,255,255,0.9) inset, 0 -1px 0 rgba(0,40,104,0.06) inset, 0 2px 4px rgba(0,40,104,0.05), 0 12px 24px rgba(0,40,104,0.08), 0 32px 64px rgba(0,40,104,0.14)"
        : "0 1px 0 rgba(255,255,255,0.9) inset, 0 1px 2px rgba(0,40,104,0.04), 0 8px 20px rgba(0,40,104,0.06), 0 18px 40px rgba(0,40,104,0.06)",
  });

  return (
    <View
      style={[
        styles.card,
        depth === 2 ? styles.depth2 : styles.depth1,
        { borderRadius: radius, borderColor: edge, backgroundColor: Platform.OS === "ios" ? "transparent" : fill },
        webGlass,
        style,
      ]}
    >
      {Platform.OS === "ios" ? (
        <BlurView
          intensity={depth === 2 ? 60 : 45}
          tint={dark ? "systemThinMaterialDark" : "systemUltraThinMaterialLight"}
          style={[StyleSheet.absoluteFill, { borderRadius: radius, overflow: "hidden", backgroundColor: fill }]}
        />
      ) : null}
      {/* Sheen: light catching the top of the glass. */}
      <LinearGradient
        pointerEvents="none"
        colors={dark ? ["rgba(255,255,255,0.10)", "rgba(255,255,255,0)"] : ["rgba(255,255,255,0.85)", "rgba(255,255,255,0)"]}
        start={{ x: 0, y: 0 }}
        end={{ x: 0.35, y: 0.6 }}
        style={[StyleSheet.absoluteFill, { borderRadius: radius }]}
      />
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  glow: { position: "absolute", borderRadius: 999 },
  card: { borderWidth: 1 },
  depth1: {
    shadowColor: DEEP,
    shadowOpacity: 0.09,
    shadowRadius: 20,
    shadowOffset: { width: 0, height: 10 },
    elevation: 3,
  },
  depth2: {
    shadowColor: DEEP,
    shadowOpacity: 0.16,
    shadowRadius: 36,
    shadowOffset: { width: 0, height: 22 },
    elevation: 8,
  },
});

/**
 * The glass card look as a plain style object, for existing screens whose
 * cards are ordinary Views (spread it before their own colours).
 */
export const glassSurface: ViewStyle = {
  borderColor: "rgba(255,255,255,0.9)",
  shadowColor: DEEP,
  shadowOpacity: 0.08,
  shadowRadius: 18,
  shadowOffset: { width: 0, height: 8 },
  elevation: 3,
  ...(Platform.OS === "web"
    ? ({
        backdropFilter: "blur(24px) saturate(180%)",
        WebkitBackdropFilter: "blur(24px) saturate(180%)",
        boxShadow:
          "0 1px 0 rgba(255,255,255,0.95) inset, 0 1px 2px rgba(0,40,104,0.04), 0 8px 20px rgba(0,40,104,0.06), 0 18px 40px rgba(0,40,104,0.06)",
        backgroundImage: "linear-gradient(160deg, rgba(255,255,255,0.75) 0%, rgba(255,255,255,0) 45%)",
      } as unknown as ViewStyle)
    : null),
};
