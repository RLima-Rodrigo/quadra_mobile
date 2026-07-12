/**
 * Design tokens for the app. The primary color matches the web app's
 * `--primary` (Tailwind blue-700, client/src/index.css) so the mobile app
 * reads as the same product, not a reskin.
 */
export type ThemeColors = {
  primary: string;
  primaryDark: string;
  primaryLight: string;
  primarySurface: string;
  background: string;
  surface: string;
  surfaceAlt: string;
  border: string;
  borderStrong: string;
  text: string;
  textMuted: string;
  textFaint: string;
  textOnPrimary: string;
  success: string;
  successSurface: string;
  warning: string;
  warningSurface: string;
  danger: string;
  dangerSurface: string;
  info: string;
  infoSurface: string;
  neutral: string;
  neutralSurface: string;
};

export const colors: ThemeColors = {
  primary: "#1d4ed8",
  primaryDark: "#1e3a8a",
  primaryLight: "#3b82f6",
  primarySurface: "#eff6ff",

  background: "#f8fafc",
  surface: "#ffffff",
  surfaceAlt: "#f1f5f9",

  border: "#e2e8f0",
  borderStrong: "#cbd5e1",

  text: "#0f172a",
  textMuted: "#64748b",
  textFaint: "#94a3b8",
  textOnPrimary: "#ffffff",

  success: "#16a34a",
  successSurface: "#f0fdf4",
  warning: "#d97706",
  warningSurface: "#fffbeb",
  danger: "#dc2626",
  dangerSurface: "#fef2f2",
  info: "#0891b2",
  infoSurface: "#ecfeff",
  neutral: "#64748b",
  neutralSurface: "#f1f5f9",
};

export const darkColors: ThemeColors = {
  primary: "#3b82f6",
  primaryDark: "#1d4ed8",
  primaryLight: "#60a5fa",
  primarySurface: "#0f2247",

  background: "#0b1220",
  surface: "#111a2c",
  surfaceAlt: "#17223a",

  border: "#233252",
  borderStrong: "#324268",

  text: "#e6ebf5",
  textMuted: "#95a3bd",
  textFaint: "#6b7999",
  textOnPrimary: "#ffffff",

  success: "#22c55e",
  successSurface: "#0f2a1a",
  warning: "#f59e0b",
  warningSurface: "#2c220a",
  danger: "#f87171",
  dangerSurface: "#2c1315",
  info: "#22d3ee",
  infoSurface: "#0b2530",
  neutral: "#95a3bd",
  neutralSurface: "#17223a",
};

export const spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
  xxl: 32,
} as const;

export const radius = {
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  pill: 999,
} as const;

export const typography = {
  h1: { fontSize: 28, fontWeight: "700" as const, letterSpacing: -0.4 },
  h2: { fontSize: 22, fontWeight: "700" as const, letterSpacing: -0.3 },
  h3: { fontSize: 18, fontWeight: "600" as const },
  body: { fontSize: 15, fontWeight: "400" as const },
  bodyStrong: { fontSize: 15, fontWeight: "600" as const },
  caption: { fontSize: 13, fontWeight: "400" as const },
  captionStrong: { fontSize: 13, fontWeight: "600" as const },
  tiny: { fontSize: 11, fontWeight: "600" as const },
};

export const shadow = {
  card: {
    shadowColor: "#0f172a",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 8,
    elevation: 2,
  },
  raised: {
    shadowColor: "#0f172a",
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.12,
    shadowRadius: 16,
    elevation: 6,
  },
} as const;
