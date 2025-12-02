import type { MatchItem, ParsingDataRow } from "@/lib/types";
import { extractSupabaseId } from "@/lib/utils";
import {
  getMatchPriority,
  getMatchLabel,
  getMatchConnection,
  parseTimestamp,
} from "@/lib/constants";

export function sortMatchesByCompatibility<T extends { overallResult?: string | null; compatibilityRank?: number; updatedAt?: string | null; id?: string | number }>(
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

    const idA = String(a.id ?? "");
    const idB = String(b.id ?? "");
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
    row.shipId ?? row.shipID ?? null,
    row.ship_id ? extractSupabaseId(row.ship_id) : null,
    row.shipId ? extractSupabaseId(row.shipId) : null,
    row.shipID ? extractSupabaseId(row.shipID) : null
  );
  const cargoId = coalesceIdentifier(
    row.cargo_id,
    row.cargoId ?? row.cargoID ?? null,
    row.cargo_id ? extractSupabaseId(row.cargo_id) : null,
    row.cargoId ? extractSupabaseId(row.cargoId) : null,
    row.cargoID ? extractSupabaseId(row.cargoID) : null
  );

  return {
    id: row.id,
    shipId,
    cargoId,
    name: row.ship_name ?? "Unknown Ship",
    type: row.ship_type ?? "General Cargo",
    connection: getMatchConnection(row.overall_result),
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
