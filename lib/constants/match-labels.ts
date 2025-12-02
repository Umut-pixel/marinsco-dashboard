/**
 * Match result constants and mappings
 * @module lib/constants/match-labels
 */

/**
 * Match priority scores for ranking
 */
export const MATCH_PRIORITIES: Record<string, number> = {
  FULL_MATCH: 300,
  MATCH: 300,
  EXACT: 300,
  CONFIRMED: 280,
  POTENTIAL: 200,
  OPPORTUNITY: 180,
  PARTIAL: 160,
  REVIEW: 120,
  UNKNOWN: 100,
  RED: 20,
  REJECTED: 0,
  NO_MATCH: 0,
} as const;

/**
 * Match result labels in multiple languages
 */
export const MATCH_LABELS: Record<string, { tr: string; en: string }> = {
  FULL_MATCH: { tr: "Tam Eşleşme", en: "Full Match" },
  MATCH: { tr: "Tam Eşleşme", en: "Full Match" },
  EXACT: { tr: "Tam Eşleşme", en: "Full Match" },
  CONFIRMED: { tr: "Onaylandı", en: "Confirmed" },
  POTENTIAL: { tr: "Potansiyel Eşleşme", en: "Potential Match" },
  OPPORTUNITY: { tr: "Potansiyel Eşleşme", en: "Potential Match" },
  PARTIAL: { tr: "Kısmi Eşleşme", en: "Partial Match" },
  REVIEW: { tr: "İnceleme Gerekli", en: "Needs Review" },
  RED: { tr: "Uygun Değil", en: "Not Suitable" },
  REJECTED: { tr: "Uygun Değil", en: "Rejected" },
  NO_MATCH: { tr: "Uygun Değil", en: "Not Suitable" },
  UNKNOWN: { tr: "Değerlendiriliyor", en: "Evaluating" },
} as const;

/**
 * Match connection strength mapping
 */
export const MATCH_CONNECTION_MAP: Record<
  string,
  "very-strong" | "strong" | "good" | "weak"
> = {
  FULL_MATCH: "very-strong",
  MATCH: "very-strong",
  EXACT: "very-strong",
  CONFIRMED: "very-strong",
  POTENTIAL: "strong",
  OPPORTUNITY: "strong",
  PARTIAL: "strong",
  REJECTED: "weak",
  RED: "weak",
  NO_MATCH: "weak",
  REVIEW: "good",
  UNKNOWN: "good",
} as const;

/**
 * Default connection strength
 */
export const DEFAULT_CONNECTION: "very-strong" | "strong" | "good" | "weak" = "good";

/**
 * Normalize match result string
 */
export function normalizeMatchResult(result: string | null): string {
  if (!result) return "UNKNOWN";
  return result.toUpperCase().trim();
}

/**
 * Get match priority score
 */
export function getMatchPriority(result: string | null): number {
  const normalized = normalizeMatchResult(result);
  return MATCH_PRIORITIES[normalized] ?? MATCH_PRIORITIES.UNKNOWN;
}

/**
 * Get match connection strength
 */
export function getMatchConnection(
  result: string | null
): "very-strong" | "strong" | "good" | "weak" {
  const normalized = normalizeMatchResult(result);
  return MATCH_CONNECTION_MAP[normalized] ?? DEFAULT_CONNECTION;
}

/**
 * Get match label in specified language
 */
export function getMatchLabel(
  result: string | null,
  locale: "en" | "tr" = "tr"
): string {
  const normalized = normalizeMatchResult(result);
  const labels = MATCH_LABELS[normalized] ?? MATCH_LABELS.UNKNOWN;
  return labels[locale] ?? labels.tr;
}

/**
 * Parse timestamp to number for sorting
 * 
 * @param value - The timestamp to parse
 * @returns Unix timestamp or negative infinity if invalid
 */
export function parseTimestamp(value?: string | null): number {
  if (!value) return Number.NEGATIVE_INFINITY;
  const timestamp = Date.parse(value);
  if (Number.isNaN(timestamp)) return Number.NEGATIVE_INFINITY;
  return timestamp;
}

