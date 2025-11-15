import type { CargoItem, ShipItem } from "@/lib/types/database";

type StatusVariant = CargoItem["status"] | ShipItem["status"];

interface StatusTheme {
  statusLabel: string;
  accentHex: string;
  statusGradient: string;
  statusTextColor: string;
  cardBackground: string;
  cardBorder: string;
  cardShadow: string;
  hoverShadowClass: string;
  rowBackground: string;
  rowBorder: string;
  neutralCardBackground: string;
  neutralCardBorder: string;
  neutralCardShadow: string;
  neutralHoverClass: string;
}

const BASE_CARD_BACKGROUND = "linear-gradient(145deg, #0B0C0D 0%, #121314 100%)";
const BASE_NEUTRAL_BACKGROUND = "linear-gradient(145deg, #0C0D0E 0%, #151617 100%)";
const BASE_CARD_BORDER = "rgba(255, 255, 255, 0.05)";
const BASE_ROW_BACKGROUND = "rgba(255, 255, 255, 0.02)";
const BASE_ROW_BORDER = "rgba(255, 255, 255, 0.06)";
const BASE_CARD_SHADOW = "0 12px 28px rgba(0, 0, 0, 0.35)";
const BASE_NEUTRAL_SHADOW = "0 10px 24px rgba(0, 0, 0, 0.3)";
const BASE_HOVER_CLASS = "hover:-translate-y-1 hover:shadow-[0_12px_28px_rgba(0,0,0,0.4)]";
const BASE_NEUTRAL_HOVER = "hover:-translate-y-1 hover:shadow-[0_10px_26px_rgba(0,0,0,0.35)]";

const GREEN_THEME: StatusTheme = {
  statusLabel: "Good",
  accentHex: "#00FFB2",
  statusGradient: "linear-gradient(90deg, #00FFB2, #007A5A)",
  statusTextColor: "#0E1412",
  cardBackground: BASE_CARD_BACKGROUND,
  cardBorder: BASE_CARD_BORDER,
  cardShadow: BASE_CARD_SHADOW,
  hoverShadowClass: BASE_HOVER_CLASS,
  rowBackground: BASE_ROW_BACKGROUND,
  rowBorder: BASE_ROW_BORDER,
  neutralCardBackground: BASE_NEUTRAL_BACKGROUND,
  neutralCardBorder: BASE_CARD_BORDER,
  neutralCardShadow: BASE_NEUTRAL_SHADOW,
  neutralHoverClass: BASE_NEUTRAL_HOVER,
};

const BLUE_THEME: StatusTheme = {
  statusLabel: "Medium",
  accentHex: "#66C0FF",
  statusGradient: "linear-gradient(90deg, #66C0FF, #1E6CC7)",
  statusTextColor: "#0B1116",
  cardBackground: BASE_CARD_BACKGROUND,
  cardBorder: BASE_CARD_BORDER,
  cardShadow: BASE_CARD_SHADOW,
  hoverShadowClass: BASE_HOVER_CLASS,
  rowBackground: BASE_ROW_BACKGROUND,
  rowBorder: BASE_ROW_BORDER,
  neutralCardBackground: BASE_NEUTRAL_BACKGROUND,
  neutralCardBorder: BASE_CARD_BORDER,
  neutralCardShadow: BASE_NEUTRAL_SHADOW,
  neutralHoverClass: BASE_NEUTRAL_HOVER,
};

const RED_THEME: StatusTheme = {
  statusLabel: "Risk",
  accentHex: "#FF7A7A",
  statusGradient: "linear-gradient(90deg, #FF7A7A, #9C1F2A)",
  statusTextColor: "#18090C",
  cardBackground: BASE_CARD_BACKGROUND,
  cardBorder: BASE_CARD_BORDER,
  cardShadow: BASE_CARD_SHADOW,
  hoverShadowClass: BASE_HOVER_CLASS,
  rowBackground: BASE_ROW_BACKGROUND,
  rowBorder: BASE_ROW_BORDER,
  neutralCardBackground: BASE_NEUTRAL_BACKGROUND,
  neutralCardBorder: BASE_CARD_BORDER,
  neutralCardShadow: BASE_NEUTRAL_SHADOW,
  neutralHoverClass: BASE_NEUTRAL_HOVER,
};

export function getStatusTheme(status: StatusVariant): StatusTheme {
  switch (status) {
    case "excellent":
      return { ...GREEN_THEME, statusLabel: "Excellent" };
    case "good":
      return { ...GREEN_THEME, statusLabel: "Good" };
    case "medium":
      return BLUE_THEME;
    case "low":
    default:
      return RED_THEME;
  }
}

