import { Platform } from "react-native";

export const COLORS = {
  primary: "#0B6E4F",
  primaryDark: "#064E3B",
  primaryLight: "#10B981",
  primarySoft: "#D1FAE5",
  primaryTint: "#ECFDF5",
  accent: "#D97706",
  accentBright: "#F59E0B",
  accentSoft: "#FEF3C7",
  sky: "#0284C7",
  skySoft: "#E0F2FE",
  purple: "#7C3AED",
  purpleSoft: "#EDE9FE",
  background: "#F4F9F6",
  surface: "#FFFFFF",
  surfaceAlt: "#F8FCF9",
  border: "#DCEBE2",
  borderStrong: "#B8D8C6",
  text: "#0F2419",
  textSecondary: "#375243",
  textMuted: "#5C7667",
  danger: "#DC2626",
  dangerSoft: "#FEE2E2",
  warning: "#B45309",
  warningSoft: "#FEF3C7",
  success: "#059669",
  successSoft: "#D1FAE5",
  white: "#FFFFFF",
};

export const SPACING = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  xxl: 24,
  xxxl: 32,
};

export const RADIUS = {
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  xxl: 24,
  pill: 999,
};

export const SHADOWS = {
  card: Platform.select({
    ios: {
      shadowColor: "#064E3B",
      shadowOffset: { width: 0, height: 6 },
      shadowOpacity: 0.08,
      shadowRadius: 14,
    },
    android: {
      elevation: 3,
    },
    default: {
      shadowColor: "#064E3B",
      shadowOffset: { width: 0, height: 4 },
      shadowOpacity: 0.08,
      shadowRadius: 12,
    },
  }),
  elevated: Platform.select({
    ios: {
      shadowColor: "#064E3B",
      shadowOffset: { width: 0, height: 10 },
      shadowOpacity: 0.14,
      shadowRadius: 20,
    },
    android: {
      elevation: 6,
    },
    default: {
      shadowColor: "#064E3B",
      shadowOffset: { width: 0, height: 8 },
      shadowOpacity: 0.14,
      shadowRadius: 18,
    },
  }),
};
