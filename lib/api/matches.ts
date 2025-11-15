import { MatchItem, ParsingDataRow } from "@/lib/types/database";
import { extractSupabaseId } from "@/lib/utils";

const MATCH_PRIORITY: Record<string, number> = {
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
};

const MATCH_LABELS: Record<
  string,
  {
    tr: string;
    en: string;
  }
> = {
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
};

const mapConnection = (result: string | null): "very-strong" | "strong" | "good" | "weak" => {
  switch (normalizeResult(result)) {
    case "FULL_MATCH":
    case "MATCH":
    case "EXACT":
    case "CONFIRMED":
      return "very-strong";
    case "POTENTIAL":
    case "OPPORTUNITY":
    case "PARTIAL":
      return "strong";
    case "REJECTED":
    case "RED":
    case "NO_MATCH":
      return "weak";
    default:
      return "good";
  }
};

function normalizeResult(result: string | null): string {
  if (!result) return "UNKNOWN";
  return result.toUpperCase().trim();
}

function parseTimestamp(value?: string | null): number {
  if (!value) return Number.NEGATIVE_INFINITY;
  const timestamp = Date.parse(value);
  if (Number.isNaN(timestamp)) return Number.NEGATIVE_INFINITY;
  return timestamp;
}

export function getMatchPriority(result: string | null): number {
  const normalized = normalizeResult(result);
  return MATCH_PRIORITY[normalized] ?? MATCH_PRIORITY.UNKNOWN;
}

export function getMatchLabel(result: string | null, locale: "en" | "tr" = "tr"): string {
  const normalized = normalizeResult(result);
  const labels = MATCH_LABELS[normalized] ?? MATCH_LABELS.UNKNOWN;
  return labels[locale] ?? labels.tr;
}

export function sortMatchesByCompatibility<T extends { overallResult?: string | null; compatibilityRank?: number; updatedAt?: string | null; id?: string }>(
  matches: T[]
): T[] {
  return [...matches].sort((a, b) => {
    const rankA = typeof a.compatibilityRank === "number" ? a.compatibilityRank : getMatchPriority(a.overallResult ?? null);
    const rankB = typeof b.compatibilityRank === "number" ? b.compatibilityRank : getMatchPriority(b.overallResult ?? null);

    if (rankA !== rankB) {
      return rankB - rankA;
    }

    const timeA = parseTimestamp(a.updatedAt);
    const timeB = parseTimestamp(b.updatedAt);

    if (timeA !== timeB) {
      return timeB - timeA;
    }

    const nameA = (a as { name?: string }).name ?? "";
    const nameB = (b as { name?: string }).name ?? "";

    if (nameA !== nameB) {
      return nameA.localeCompare(nameB);
    }

    const idA = a.id ?? "";
    const idB = b.id ?? "";
    return idA.localeCompare(idB);
  });
}

const parseMissingFields = (value: string | null): string[] => {
  if (!value) return [];

  try {
    const parsed = JSON.parse(value);
    if (Array.isArray(parsed)) {
      return parsed.slice(0, 4).map((item) => String(item));
    }
  } catch {
    /* ignore */
  }

  return [];
};

function coalesceIdentifier(...values: Array<string | null | undefined>): string {
  for (const value of values) {
    if (value && value.length > 0) {
      return value;
    }
  }
  return "";
}

export function transformMatch(row: ParsingDataRow): MatchItem {
  const tags = new Set<string>();
  parseMissingFields(row.missing_fields).forEach((tag) => tags.add(tag));

  if (row.time_match === false) tags.add("time-mismatch");
  if (row.geo_match === false) tags.add("geo-mismatch");
  if (row.capacity_match === false) tags.add("capacity-mismatch");

  if (row.ship_type) tags.add(row.ship_type);

  const overallResult = row.overall_result;
  const compatibilityRank = getMatchPriority(overallResult);
  const shipId = coalesceIdentifier(
    row.ship_id,
    row.shipId ?? (row as Record<string, string | null | undefined>).shipID,
    row.ship_id ? extractSupabaseId(row.ship_id) : null,
    row.shipId ? extractSupabaseId(row.shipId) : null
  );
  const cargoId = coalesceIdentifier(
    row.cargo_id,
    row.cargoId ?? (row as Record<string, string | null | undefined>).cargoID,
    row.cargo_id ? extractSupabaseId(row.cargo_id) : null,
    row.cargoId ? extractSupabaseId(row.cargoId) : null
  );

  return {
    id: row.id,
    shipId,
    cargoId,
    name: row.ship_name ?? "Unknown Ship",
    type: row.ship_type ?? "General Cargo",
    connection: mapConnection(row.overall_result),
    tags: Array.from(tags).slice(0, 6),
    notes: row.notes,
    scoreSummary: {
      time: row.time_match,
      geo: row.geo_match,
      capacity: row.capacity_match,
    },
    updatedAt: row.updated_at,
    overallResult,
    compatibilityRank,
    compatibilityLabel: getMatchLabel(overallResult),
  };
}
