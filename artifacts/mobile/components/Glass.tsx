import { BlurView } from "expo-blur";
import { LinearGradient } from "expo-linear-gradient";
import React from "react";
import { Platform, StyleSheet, View, type StyleProp, type ViewStyle } from "react-native";

import { useTheme } from "@/context/ThemeContext";

/** Deep navy used for headings and accents on the glass look. */
export const DEEP = "#0B1F44";

/**
 * Soft white "liquid glass" backdrop: a near-white wash with two slow, deep
 * navy and blue glows behind it, so the frosted cards on top have something
 * to blur. Sits absolutely behind a screen's content.
 */
const softEdge =
  Platform.OS === "web" ? ({ filter: "blur(40px)" } as unknown as ViewStyle) : null;

export function GlassBackground() {
  const { resolvedScheme } = useTheme();
  const dark = resolvedScheme === "dark";
  return (
    <View pointerEvents="none" style={StyleSheet.absoluteFill}>
      <LinearGradient
        colors={dark ? ["#0A1428", "#0F1B33"] : ["#FFFFFF", "#F1F5FC", "#E8EEF9"]}
        style={StyleSheet.absoluteFill}
      />
      <LinearGradient
        colors={["rgba(30,58,138,0.22)", "rgba(30,58,138,0)"]}
        start={{ x: 0.5, y: 0.5 }}
        end={{ x: 0, y: 1 }}
        style={[styles.glow, styles.glowTop, softEdge]}
      />
      <LinearGradient
        colors={[dark ? "rgba(11,31,68,0.5)" : "rgba(96,165,250,0.22)", "rgba(96,165,250,0)"]}
        start={{ x: 0.5, y: 0.5 }}
        end={{ x: 1, y: 1 }}
        style={[styles.glow, styles.glowSide, softEdge]}
      />
    </View>
  );
}

interface GlassCardProps {
  children: React.ReactNode;
  style?: StyleProp<ViewStyle>;
  radius?: number;
}

/**
 * Frosted white card. Real blur on iPhone and web; Android (where live blur is
 * slow) gets a bright translucent white with the same edge highlight.
 */
export function GlassCard({ children, style, radius = 22 }: GlassCardProps) {
  const { resolvedScheme } = useTheme();
  const dark = resolvedScheme === "dark";
  const fill = dark ? "rgba(20,32,60,0.55)" : Platform.OS === "android" ? "rgba(255,255,255,0.86)" : "rgba(255,255,255,0.58)";
  const edge = dark ? "rgba(255,255,255,0.10)" : "rgba(255,255,255,0.95)";

  const webGlass =
    Platform.OS === "web"
      ? ({ backdropFilter: "blur(22px) saturate(180%)", WebkitBackdropFilter: "blur(22px) saturate(180%)" } as unknown as ViewStyle)
      : null;

  return (
    <View
      style={[
        styles.card,
        { borderRadius: radius, borderColor: edge, backgroundColor: Platform.OS === "ios" ? "transparent" : fill },
        webGlass,
        style,
      ]}
    >
      {Platform.OS === "ios" ? (
        <BlurView
          intensity={40}
          tint={dark ? "systemThinMaterialDark" : "systemUltraThinMaterialLight"}
          style={[StyleSheet.absoluteFill, { borderRadius: radius, overflow: "hidden", backgroundColor: fill }]}
        />
      ) : null}
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  glow: { position: "absolute", borderRadius: 999 },
  glowTop: { width: 420, height: 420, top: -180, right: -140 },
  glowSide: { width: 420, height: 420, top: 380, left: -220 },
  card: {
    borderWidth: 1,
    shadowColor: "#0B1F44",
    shadowOpacity: 0.08,
    shadowRadius: 24,
    shadowOffset: { width: 0, height: 10 },
    elevation: 2,
  },
});
