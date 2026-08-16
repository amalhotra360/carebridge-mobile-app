import { Platform } from "react-native";

export const colors = {
  background: "#FAFBFC",
  backgroundSecondary: "#F4F6F8",
  card: "#FFFFFF",
  accentPink: "#EFC7D2",
  accentRose: "#A85F73",
  actionBlue: "#3867F3",
  success: "#1F9D55",
  warning: "#B7791F",
  error: "#D92D20",
  textPrimary: "#111827",
  textSecondary: "#667085",
  textTertiary: "#98A2B3",
  divider: "#E5E7EB",
  white: "#FFFFFF",
  black: "#000000",
  glass: "rgba(255, 255, 255, 0.94)",
  blushSurface: "#FFF7F9",
  pinkWash: "rgba(168, 95, 115, 0.1)",
  roseWash: "rgba(168, 95, 115, 0.07)",
  blueWash: "rgba(56, 103, 243, 0.08)",
  successWash: "rgba(31, 157, 85, 0.1)",
  warningWash: "rgba(183, 121, 31, 0.12)",
  errorWash: "rgba(217, 45, 32, 0.1)",
  shadow: "rgba(17, 24, 39, 0.06)"
} as const;

export const radius = {
  sm: 14,
  md: 20,
  lg: 24,
  xl: 32,
  pill: 999
} as const;

export const spacing = {
  xxs: 4,
  xs: 8,
  sm: 12,
  md: 16,
  lg: 20,
  xl: 24,
  xxl: 32,
  xxxl: 40
} as const;

export const typography = {
  family: Platform.select({
    ios: "SF Pro Display",
    android: "Inter",
    default: "Inter"
  }),
  title: {
    fontSize: 34,
    lineHeight: 41,
    fontWeight: "700" as const,
    letterSpacing: 0
  },
  screenTitle: {
    fontSize: 28,
    lineHeight: 34,
    fontWeight: "700" as const,
    letterSpacing: 0
  },
  sectionTitle: {
    fontSize: 20,
    lineHeight: 26,
    fontWeight: "700" as const,
    letterSpacing: 0
  },
  cardTitle: {
    fontSize: 17,
    lineHeight: 23,
    fontWeight: "700" as const,
    letterSpacing: 0
  },
  body: {
    fontSize: 16,
    lineHeight: 24,
    fontWeight: "400" as const,
    letterSpacing: 0
  },
  bodyStrong: {
    fontSize: 16,
    lineHeight: 24,
    fontWeight: "700" as const,
    letterSpacing: 0
  },
  caption: {
    fontSize: 13,
    lineHeight: 18,
    fontWeight: "500" as const,
    letterSpacing: 0
  },
  label: {
    fontSize: 12,
    lineHeight: 16,
    fontWeight: "700" as const,
    letterSpacing: 0
  }
} as const;

export const shadows = {
  card: {
    shadowColor: colors.black,
    shadowOpacity: 0.05,
    shadowRadius: 18,
    shadowOffset: { width: 0, height: 10 },
    elevation: 4
  },
  floating: {
    shadowColor: colors.black,
    shadowOpacity: 0.08,
    shadowRadius: 26,
    shadowOffset: { width: 0, height: 16 },
    elevation: 8
  },
  soft: {
    shadowColor: colors.black,
    shadowOpacity: 0.035,
    shadowRadius: 14,
    shadowOffset: { width: 0, height: 8 },
    elevation: 2
  }
} as const;

export const screen = {
  horizontalPadding: 24,
  maxContentWidth: 430
} as const;
