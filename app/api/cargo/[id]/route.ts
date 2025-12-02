import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { transformCargoData } from "@/lib/api/cargo";

import { transformShipData } from "@/lib/api/ships";
import { transformMatch, sortMatchesByCompatibility } from "@/lib/api/matches";
import type {
  CargoDetailPayload,
  CargoDataRow,
  ShipDataRow,
  ParsingDataRow,
  MatchItem,
  ShipItem,
} from "@/lib/types";
import { extractSupabaseId, extractLeadingNumber } from "@/lib/utils";

type RouteContext = {
  params: Promise<{ id: string }>;
};

export async function GET(request: NextRequest, { params }: RouteContext) {
  const { id } = await params;
  const encodedId = id;

  if (!encodedId) {
    return NextResponse.json({ error: "Cargo id is required" }, { status: 400 });
  }

  try {
    const supabase = await createClient();
    const stableId = decodeURIComponent(encodedId);
    const supabaseId = extractSupabaseId(stableId);
    const identifiers = buildIdentifiers(stableId, supabaseId);

    const [cargoRow, matchRows] = await Promise.all([
      fetchCargoRow(supabase, identifiers),
      fetchCargoMatches(supabase, identifiers),
    ]);

    const cargo = cargoRow ? transformCargoData(cargoRow) : null;
    const matches = sortMatchesByCompatibility(matchRows.map(transformMatch));

    const shipIdentifiers = Array.from(
      new Set(
        matches.flatMap((match) =>
          [match.shipId, extractSupabaseId(match.shipId)].filter(Boolean) as string[]
        )
      )
    );

    const shipRows = await fetchShipsByIdentifiers(supabase, shipIdentifiers);
    const relatedShips = sortShipsByMatchPriority(shipRows.map(transformShipData), matches);

    const response: CargoDetailPayload = {
      cargo,
      matches,
      relatedShips,
    };

    return NextResponse.json(response);
  } catch (error) {
    console.error("Error fetching cargo detail:", error);
    return NextResponse.json(
      { error: "Failed to fetch cargo detail" },
      { status: 500 }
    );
  }
}

function buildIdentifiers(stableId: string, supabaseId: string | null) {
  return Array.from(
    new Set(
      [stableId, supabaseId].filter((value): value is string => Boolean(value && value.length))
    )
  );
}

async function fetchCargoRow(
  supabase: Awaited<ReturnType<typeof createClient>>,
  identifiers: string[]
): Promise<CargoDataRow | null> {
  if (identifiers.length === 0) {
    return null;
  }

  // First try MailID (string column)
  const { data: mailIdData, error: mailIdError } = await supabase
    .from("cargodata")
    .select("*")
    .in("MailID", identifiers)
    .limit(1)
    .returns<CargoDataRow[]>();

  if (mailIdError) {
    throw mailIdError;
  }

  if (mailIdData && mailIdData.length > 0) {
    return mailIdData[0];
  }

  // If not found by MailID, try extracting numeric IDs and search by id column
  const numericIds = identifiers
    .map(extractLeadingNumber)
    .filter((id): id is number => id !== null);

  if (numericIds.length > 0) {
    const { data: idData, error: idError } = await supabase
      .from("cargodata")
      .select("*")
      .in("id", numericIds)
      .limit(1)
      .returns<CargoDataRow[]>();

    if (idError) {
      console.warn("Cargo lookup by numeric id failed", idError.message);
      return null;
    }

    if (idData && idData.length > 0) {
      return idData[0];
    }
  }

  return null;
}

async function fetchCargoMatches(
  supabase: Awaited<ReturnType<typeof createClient>>,
  identifiers: string[]
): Promise<ParsingDataRow[]> {
  if (identifiers.length === 0) {
    return [];
  }

  return fetchMatchesByIdentifiers(supabase, identifiers, ["cargo_id", "cargoId"]);
}

async function fetchShipsByIdentifiers(
  supabase: Awaited<ReturnType<typeof createClient>>,
  identifiers: string[]
): Promise<ShipDataRow[]> {
  if (identifiers.length === 0) {
    return [];
  }

  const unique = Array.from(new Set(identifiers));

  // First try MailID (string column)
  const { data: byMailId, error: mailError } = await supabase
    .from("shipdata")
    .select("*")
    .in("MailID", unique)
    .returns<ShipDataRow[]>();

  if (mailError) {
    throw mailError;
  }

  const foundMailIds = new Set((byMailId ?? []).map((row) => row.MailID).filter(Boolean) as string[]);
  const remaining = unique.filter((id) => !foundMailIds.has(id));

  if (remaining.length === 0) {
    return byMailId ?? [];
  }

  // Extract numeric IDs from remaining identifiers
  const numericIds = remaining
    .map(extractLeadingNumber)
    .filter((id): id is number => id !== null);

  if (numericIds.length === 0) {
    return byMailId ?? [];
  }

  const { data: byId, error: idError } = await supabase
    .from("shipdata")
    .select("*")
    .in("id", numericIds)
    .returns<ShipDataRow[]>();

  if (idError) {
    console.warn("Ship lookup by numeric id failed", idError.message);
    return byMailId ?? [];
  }

  return [...(byMailId ?? []), ...(byId ?? [])];
}

type MatchIndexEntry = {
  rank: number;
  order: number;
  match: MatchItem;
};

function sortShipsByMatchPriority(ships: ShipItem[], matches: MatchItem[]): ShipItem[] {
  if (ships.length === 0 || matches.length === 0) {
    return ships;
  }

  const matchIndex = buildMatchIndex(matches, (match) => [
    match.shipId,
    extractSupabaseId(match.shipId),
  ]);

  const enriched = ships.map((ship) => {
    const identifiers = getShipIdentifiers(ship);
    const bestEntry = pickBestMatch(identifiers, matchIndex);

    if (!bestEntry) {
      return {
        ship,
        rank: Number.NEGATIVE_INFINITY,
        order: Number.POSITIVE_INFINITY,
        matchTimestamp: Number.NEGATIVE_INFINITY,
        emailTimestamp: parseTimestamp(ship.emailDate),
      };
    }

    const enrichedShip: ShipItem = {
      ...ship,
      matchRank: bestEntry.rank,
      matchResult: bestEntry.match.overallResult ?? null,
      matchLabel: bestEntry.match.compatibilityLabel,
      matchUpdatedAt: bestEntry.match.updatedAt ?? null,
    };

    return {
      ship: enrichedShip,
      rank: bestEntry.rank,
      order: bestEntry.order,
      matchTimestamp: parseTimestamp(bestEntry.match.updatedAt),
      emailTimestamp: parseTimestamp(enrichedShip.emailDate),
    };
  });

  enriched.sort((a, b) => {
    if (a.rank !== b.rank) {
      return b.rank - a.rank;
    }
    if (a.order !== b.order) {
      return a.order - b.order;
    }
    if (a.matchTimestamp !== b.matchTimestamp) {
      return b.matchTimestamp - a.matchTimestamp;
    }
    if (a.emailTimestamp !== b.emailTimestamp) {
      return b.emailTimestamp - a.emailTimestamp;
    }
    return (a.ship.name ?? "").localeCompare(b.ship.name ?? "");
  });

  return enriched.map((entry) => entry.ship);
}

function buildMatchIndex(
  matches: MatchItem[],
  keySelector: (match: MatchItem) => Array<string | null | undefined>
): Map<string, MatchIndexEntry> {
  const index = new Map<string, MatchIndexEntry>();

  matches.forEach((match, order) => {
    const rank = match.compatibilityRank;
    const keys = keySelector(match)
      .map((key) => (key ? String(key) : null))
      .filter(Boolean) as string[];

    for (const key of keys) {
      const existing = index.get(key);
      if (!existing || rank > existing.rank || (rank === existing.rank && order < existing.order)) {
        index.set(key, { rank, order, match });
      }
    }
  });

  return index;
}

function pickBestMatch(identifiers: string[], index: Map<string, MatchIndexEntry>) {
  let best: MatchIndexEntry | null = null;

  for (const identifier of identifiers) {
    const entry = index.get(identifier);
    if (!entry) continue;
    if (!best || entry.rank > best.rank || (entry.rank === best.rank && entry.order < best.order)) {
      best = entry;
    }
  }

  return best;
}

function getShipIdentifiers(ship: ShipItem): string[] {
  return [
    ship.id,
    ship.mailId ?? null,
    extractSupabaseId(ship.id),
    extractSupabaseId(ship.mailId ?? null),
  ]
    .map((value) => (value ? String(value) : null))
    .filter(Boolean) as string[];
}

function parseTimestamp(value?: string | null) {
  if (!value) return Number.NEGATIVE_INFINITY;
  const timestamp = Date.parse(value);
  if (Number.isNaN(timestamp)) return Number.NEGATIVE_INFINITY;
  return timestamp;
}

async function fetchMatchesByIdentifiers(
  supabase: Awaited<ReturnType<typeof createClient>>,
  identifiers: string[],
  columnCandidates: string[]
): Promise<ParsingDataRow[]> {
  const unique = Array.from(new Set(identifiers.map((id) => String(id))));

  for (const column of columnCandidates) {
    const { data, error } = await supabase
      .from("parsingdata")
      .select("*")
      .in(column, unique)
      .order("id", { ascending: false })
      .returns<ParsingDataRow[]>();

    if (!error) {
      return data ?? [];
    }

    if (error.code !== "42703") {
      throw error;
    }
  }

  const { data, error } = await supabase
    .from("parsingdata")
    .select("*")
    .order("id", { ascending: false })
    .returns<ParsingDataRow[]>();

  if (error) {
    throw error;
  }

  return (data ?? []).filter((row) =>
    rowMatchesIdentifiers(row, unique, columnCandidates)
  );
}

function rowMatchesIdentifiers(
  row: ParsingDataRow,
  identifiers: string[],
  columnCandidates: string[]
) {
  const cargoValues = columnCandidates.flatMap((column) => {
    const value =
      column === "cargo_id"
        ? row.cargo_id
        : row.cargoId ?? (row as any).cargoID ?? null;
    return [
      value,
      value ? extractSupabaseId(value) : null,
    ];
  });

  return cargoValues
    .filter((value): value is string => Boolean(value && value.length))
    .some((value) => identifiers.includes(value));
}

