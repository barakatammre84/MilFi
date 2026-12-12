const colors = {
  light: {
    text: "#1B2A4A",
    tint: "#002868",

    background: "transparent",
    /** Solid page colour, for places that must not be see-through. */
    page: "#FFFFFF",
    /** Text/icons drawn on top of an accent-coloured button or badge. */
    onAccent: "#FFFFFF",
    foreground: "#1B2A4A",

    card: "rgba(255,255,255,0.78)",
    cardForeground: "#1B2A4A",

    surface: "rgba(244,247,252,0.85)",
    surfaceUp: "#E1E8F2",

    primary: "#002868",
    primaryForeground: "#FFFFFF",

    secondary: "#E8EDF5",
    secondaryForeground: "#2C3E5A",

    muted: "#E8EDF5",
    mutedForeground: "#6B7B95",

    accent: "#BF0A30",
    accentForeground: "#FFFFFF",

    destructive: "#BF0A30",
    destructiveForeground: "#FFFFFF",

    success: "#27AE60",
    successForeground: "#FFFFFF",

    border: "rgba(0,40,104,0.08)",
    borderHi: "rgba(0,40,104,0.22)",
    input: "#D6DDEA",

    warning: "#E67E22",
    warningForeground: "#FFFFFF",

    gold: "#002868",
    goldFaint: "rgba(0,40,104,0.06)",
    tan: "#002868",
    tanFaint: "rgba(0,40,104,0.06)",
    redFaint: "rgba(191,10,48,0.06)",
  },

  dark: {
    text: "#EDE8DE",
    tint: "#D4AF37",

    background: "#0F1109",
    page: "#0F1109",
    onAccent: "#0F1109",
    foreground: "#EDE8DE",

    card: "#181A13",
    cardForeground: "#EDE8DE",

    surface: "#181A13",
    surfaceUp: "#1F2218",

    primary: "#D4AF37",
    primaryForeground: "#0F1109",

    secondary: "#1F2218",
    secondaryForeground: "#C8A97E",

    muted: "#1F2218",
    mutedForeground: "#7A7568",

    accent: "#C8A97E",
    accentForeground: "#0F1109",

    destructive: "#E74C3C",
    destructiveForeground: "#FFFFFF",

    success: "#2ECC71",
    successForeground: "#0F1109",

    border: "rgba(200,169,126,0.14)",
    borderHi: "rgba(200,169,126,0.32)",
    input: "rgba(200,169,126,0.14)",

    warning: "#F39C12",
    warningForeground: "#0F1109",

    gold: "#D4AF37",
    goldFaint: "rgba(212,175,55,0.10)",
    tan: "#C8A97E",
    tanFaint: "rgba(200,169,126,0.08)",
    redFaint: "rgba(231,76,60,0.10)",
  },

  radius: 20,
};

export default colors;
