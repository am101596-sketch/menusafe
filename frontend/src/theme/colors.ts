export interface ThemeColors {
  background: string;
  surface: string;
  text: string;
  textMuted: string;
  border: string;
  primary: string;
  primaryText: string;
  safe: string;
  safeBg: string;
  caution: string;
  cautionBg: string;
  avoid: string;
  avoidBg: string;
}

export const colors: { light: ThemeColors; dark: ThemeColors } = {
  light: {
    background: "#F7F8FA",
    surface: "#FFFFFF",
    text: "#0F172A",
    textMuted: "#64748B",
    border: "#E2E8F0",
    primary: "#4F46E5",
    primaryText: "#FFFFFF",
    safe: "#16A34A",
    safeBg: "#DCFCE7",
    caution: "#D97706",
    cautionBg: "#FEF3C7",
    avoid: "#DC2626",
    avoidBg: "#FEE2E2",
  },
  dark: {
    background: "#0B1120",
    surface: "#151E32",
    text: "#F1F5F9",
    textMuted: "#94A3B8",
    border: "#263449",
    primary: "#818CF8",
    primaryText: "#0B1120",
    safe: "#4ADE80",
    safeBg: "#132B1D",
    caution: "#FBBF24",
    cautionBg: "#332405",
    avoid: "#F87171",
    avoidBg: "#3A1414",
  },
};

/** Vivid palette for the tree homepage — deliberately bold and cheerful. */
export const home = {
  skyTop: "#8EC5FC",
  skyMid: "#E0C3FC",
  skyBottom: "#FBC2EB",
  sun: "#FFE29F",
  trunk: "#8B5A2B",
  trunkDark: "#6E4423",
  canopy: ["#34D399", "#10B981", "#059669", "#22C55E", "#84CC16"],
  leafColors: ["#F97316", "#EF4444", "#FACC15", "#EC4899", "#22C55E", "#F59E0B"],
  scanButton: "#111827",
  scanButtonText: "#FFFFFF",
};

import type { Confidence, ReasoningType, Status } from "@/types";

export type Tone = "safe" | "caution" | "avoid";

/** Map the SAFE/WARNING/DANGEROUS schema onto the theme's color tones. */
export const STATUS_TONE: Record<Status, Tone> = {
  SAFE: "safe",
  WARNING: "caution",
  DANGEROUS: "avoid",
};

export const STATUS_LABEL: Record<Status, string> = {
  SAFE: "Safe",
  WARNING: "Warning",
  DANGEROUS: "Danger",
};

export const STATUS_ICON: Record<Status, string> = {
  SAFE: "✓",
  WARNING: "!",
  DANGEROUS: "✕",
};

export const CONFIDENCE_LABEL: Record<Confidence, string> = {
  HIGH: "High confidence",
  MEDIUM: "Medium confidence",
  LOW: "Low confidence",
};

/** Short human-readable label for why something was flagged. */
export const REASONING_LABEL: Record<ReasoningType, string> = {
  EXPLICIT_INGREDIENT: "Listed on menu",
  LIKELY_INFERENCE: "Likely / inferred",
  SHARED_EQUIPMENT_RISK: "Cross-contamination",
  NONE: "No concern",
};
