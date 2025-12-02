import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { transformShipData } from "@/lib/api/ships";
import { transformCargoData } from "@/lib/api/cargo";
import { transformMatch, sortMatchesByCompatibility } from "@/lib/api/matches";
import type {
  ShipDetailPayload,
  ShipDataRow,
  CargoDataRow,
  ParsingDataRow,
  MatchItem,
  CargoItem,
} from "@/lib/types";
import { extractSupabaseId, extractLeadingNumber } from "@/lib/utils";

type RouteContext = {
  params: Promise<{ id: string }>;
};

export async function GET(request: NextRequest, { params }: RouteContext) {
  const { id } = await params;
  const encodedId = id;

  if (!encodedId) {
    return NextResponse.json({ error: "Ship id is required" }, { status: 400 });
  }

  try {
    const supabase = await createClient();
    const stableId = decodeURIComponent(encodedId);
    const supabaseId = extractSupabaseId(stableId);
    const identifiers = buildIdentifiers(stableId, supabaseId);

    const [shipRow, matchRows] = await Promise.all([
      fetchShipRow(supabase, identifiers),
      fetchShipMatches(supabase, identifiers),
    ]);

    const ship = shipRow ? transformShipData(shipRow) : null;
    const matches = sortMatchesByCompatibility(matchRows.map(transformMatch));

    const cargoIdentifiers = Array.from(
      new Set(
        matches.flatMap((match) =>
          [match.cargoId, extractSupabaseId(match.cargoId)].filter(Boolean) as string[]
        )
      )
    );

    const cargoRows = await fetchCargoByIdentifiers(supabase, cargoIdentifiers);
    const relatedCargo = sortCargoByMatchPriority(cargoRows.map(transformCargoData), matches);

    const response: ShipDetailPayload = {
      ship,
      matches,
      relatedCargo,
    };

    return NextResponse.json(response);
  } catch (error) {
    console.error("Error fetching ship detail:", error);
    return NextResponse.json(
      { error: "Failed to fetch ship detail" },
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

async function fetchShipRow(
  supabase: Awaited<ReturnType<typeof createClient>>,
  identifiers: string[]
): Promise<ShipDataRow | null> {
  if (identifiers.length === 0) {
    return null;
  }

  // First try MailID (string column)
  const { data: mailIdData, error: mailIdError } = await supabase
    .from("shipdata")
    .select("*")
    .in("MailID", identifiers)
    .limit(1)
    .returns<ShipDataRow[]>();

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
      .from("shipdata")
      .select("*")
      .in("id", numericIds)
      .limit(1)
      .returns<ShipDataRow[]>();

    if (idError) {
      console.warn("Ship lookup by numeric id failed", idError.message);
      return null;
    }

    if (idData && idData.length > 0) {
      return idData[0];
    }
  }

  return null;
}

async function fetchShipMatches(
  supabase: Awaited<ReturnType<typeof createClient>>,
  identifiers: string[]
): Promise<ParsingDataRow[]> {
  if (identifiers.length === 0) {
    return [];
  }

  return fetchMatchesByIdentifiers(supabase, identifiers, ["ship_id", "shipId"]);
}

async function fetchCargoByIdentifiers(
  supabase: Awaited<ReturnType<typeof createClient>>,
  identifiers: string[]
): Promise<CargoDataRow[]> {
  if (identifiers.length === 0) {
    return [];
  }

  const unique = Array.from(new Set(identifiers));

  // First try MailID (string column)
  const { data: byMailId, error: mailError } = await supabase
    .from("cargodata")
    .select("*")
    .in("MailID", unique)
    .returns<CargoDataRow[]>();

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
    .from("cargodata")
    .select("*")
    .in("id", numericIds)
    .returns<CargoDataRow[]>();

  if (idError) {
    console.warn("Cargo lookup by numeric id failed", idError.message);
    return byMailId ?? [];
  }

  return [...(byMailId ?? []), ...(byId ?? [])];
}

type MatchIndexEntry = {
  rank: number;
  order: number;
  match: MatchItem;
};

function sortCargoByMatchPriority(cargo: CargoItem[], matches: MatchItem[]): CargoItem[] {
  if (cargo.length === 0 || matches.length === 0) {
    return cargo;
  }

  const matchIndex = buildMatchIndex(matches, (match) => [
    match.cargoId,
    extractSupabaseId(match.cargoId),
  ]);

  const enriched = cargo.map((item) => {
    const identifiers = getCargoIdentifiers(item);
    const bestEntry = pickBestMatch(identifiers, matchIndex);

    if (!bestEntry) {
      return {
        cargo: item,
        rank: Number.NEGATIVE_INFINITY,
        order: Number.POSITIVE_INFINITY,
        matchTimestamp: Number.NEGATIVE_INFINITY,
        emailTimestamp: parseTimestamp(item.emailDate),
      };
    }

    const enrichedCargo: CargoItem = {
      ...item,
      matchRank: bestEntry.rank,
      matchResult: bestEntry.match.overallResult ?? null,
      matchLabel: bestEntry.match.compatibilityLabel,
      matchUpdatedAt: bestEntry.match.updatedAt ?? null,
    };

    return {
      cargo: enrichedCargo,
      rank: bestEntry.rank,
      order: bestEntry.order,
      matchTimestamp: parseTimestamp(bestEntry.match.updatedAt),
      emailTimestamp: parseTimestamp(enrichedCargo.emailDate),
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
    return (a.cargo.name ?? "").localeCompare(b.cargo.name ?? "");
  });

  return enriched.map((entry) => entry.cargo);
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

function getCargoIdentifiers(cargo: CargoItem): string[] {
  return [
    cargo.id,
    cargo.mailId ?? null,
    extractSupabaseId(cargo.id),
    extractSupabaseId(cargo.mailId ?? null),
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
  const shipValues = columnCandidates.flatMap((column) => {
    const value =
      column === "ship_id"
        ? row.ship_id
        : row.shipId ?? (row as any).shipID ?? null;
    return [
      value,
      value ? extractSupabaseId(value) : null,
    ];
  });

  return shipValues
    .filter((value): value is string => Boolean(value && value.length))
    .some((value) => identifiers.includes(value));
}

