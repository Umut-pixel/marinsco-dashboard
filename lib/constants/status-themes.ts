/**
 * Status badge themes and colors
 * @module lib/constants/status-themes
 */

import type { MatchStatus } from '@/lib/types';

/**
 * Status theme configuration
 */
export interface StatusTheme {
  label: string;
  labelEn: string;
  bgColor: string;
  textColor: string;
  borderColor: string;
  accentHex: string;
}

/**
 * Status themes mapping
 */
export const STATUS_THEMES: Record<MatchStatus, StatusTheme> = {
  excellent: {
    label: "Mükemmel",
    labelEn: "Excellent",
    bgColor: "bg-lime-500/10",
    textColor: "text-lime-300",
    borderColor: "border-lime-500/30",
    accentHex: "#84cc16",
  },
  good: {
    label: "İyi",
    labelEn: "Good",
    bgColor: "bg-emerald-500/10",
    textColor: "text-emerald-300",
    borderColor: "border-emerald-500/30",
    accentHex: "#10b981",
  },
  medium: {
    label: "Orta",
    labelEn: "Medium",
    bgColor: "bg-amber-500/10",
    textColor: "text-amber-300",
    borderColor: "border-amber-500/30",
    accentHex: "#f59e0b",
  },
  low: {
    label: "Düşük",
    labelEn: "Low",
    bgColor: "bg-slate-500/10",
    textColor: "text-slate-400",
    borderColor: "border-slate-500/30",
    accentHex: "#64748b",
  },
} as const;

/**
 * Default status theme
 */
export const DEFAULT_STATUS_THEME: StatusTheme = STATUS_THEMES.medium;

/**
 * Get status theme by status
 */
export function getStatusTheme(status: MatchStatus | string): StatusTheme {
  return STATUS_THEMES[status as MatchStatus] ?? DEFAULT_STATUS_THEME;
}

