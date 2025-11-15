import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { transformMatch, sortMatchesByCompatibility } from "@/lib/api/matches";
import { MatchItem, PaginatedResponse, ParsingDataRow } from "@/lib/types/database";
import { extractSupabaseId } from "@/lib/utils";

export async function GET(request: NextRequest) {
  const searchParams = request.nextUrl.searchParams;
  const cargoId = searchParams.get("cargoId");
  const shipId = searchParams.get("shipId");

  if (!cargoId && !shipId) {
    return NextResponse.json(
      { error: "cargoId or shipId is required" },
      { status: 400 }
    );
  }

  try {
    const supabase = await createClient();
    const page = Number.parseInt(searchParams.get("page") ?? "1", 10);
    const pageSize = Number.parseInt(searchParams.get("pageSize") ?? "20", 10);
    const offset = (page - 1) * pageSize;
    const search = searchParams.get("search") ?? "";

    const cargoColumns = cargoId ? ["cargo_id", "cargoId"] : [undefined];
    const shipColumns = shipId ? ["ship_id", "shipId"] : [undefined];

    let result:
      | { data: ParsingDataRow[] | null; count: number | null }
      | null = null;

    for (const cargoColumn of cargoColumns) {
      for (const shipColumn of shipColumns) {
        const attempt = await buildMatchesQuery(
          supabase,
          {
            cargoColumn,
            shipColumn,
            cargoId,
            shipId,
            search,
          },
          { offset, pageSize }
        );

        if (!attempt.error) {
          result = {
            data: attempt.data ?? [],
            count: attempt.count ?? attempt.data?.length ?? 0,
          };
          break;
        }

        if (attempt.error.code !== "42703") {
          throw attempt.error;
        }
      }

      if (result) break;
    }

    if (!result) {
      const fallback = await buildMatchesQuery(
        supabase,
        {
          cargoColumn: undefined,
          shipColumn: undefined,
          cargoId: undefined,
          shipId: undefined,
          search,
        },
        { offset: 0, pageSize: 0, applyRange: false }
      );

      if (fallback.error) {
        throw fallback.error;
      }

      const filteredAll = filterMatchesByIdentifiers(
        fallback.data ?? [],
        cargoId,
        shipId
      );
      const total = filteredAll.length;
      const paginated = filteredAll.slice(offset, offset + pageSize);
      const transformed = sortMatchesByCompatibility(
        paginated.map(transformMatch)
      );

      const response: PaginatedResponse<MatchItem> = {
        data: transformed,
        total,
        page,
        pageSize,
        hasMore: total > offset + pageSize,
      };

      return NextResponse.json(response);
    }

    const transformed = sortMatchesByCompatibility(
      (result.data ?? []).map(transformMatch)
    );

    const response: PaginatedResponse<MatchItem> = {
      data: transformed,
      total: result.count ?? transformed.length,
      page,
      pageSize,
      hasMore: (result.count ?? 0) > offset + pageSize,
    };

    return NextResponse.json(response);
  } catch (error) {
    console.error("Error fetching matches:", error);
    return NextResponse.json(
      { error: "Failed to fetch matches" },
      { status: 500 }
    );
  }
}

async function buildMatchesQuery(
  supabase: Awaited<ReturnType<typeof createClient>>,
  params: {
    cargoColumn?: string;
    shipColumn?: string;
    cargoId?: string | null;
    shipId?: string | null;
    search?: string;
  },
  pagination: { offset: number; pageSize: number; applyRange?: boolean }
) {
  const { cargoColumn, shipColumn, cargoId, shipId, search } = params;
  const { offset, pageSize, applyRange = true } = pagination;

  let query = supabase
    .from("parsingdata")
    .select("*", { count: "exact" })
    .order("updated_at", { ascending: false, nullsFirst: false });

  if (applyRange) {
    query = query.range(offset, offset + pageSize - 1);
  }

  if (cargoColumn && cargoId) {
    query = query.eq(cargoColumn, cargoId);
  }

  if (shipColumn && shipId) {
    query = query.eq(shipColumn, shipId);
  }

  if (search) {
    query = query.or(
      `ship_name.ilike.%${search}%,overall_result.ilike.%${search}%`
    );
  }

  return query;
}

function filterMatchesByIdentifiers(
  rows: ParsingDataRow[],
  cargoId?: string | null,
  shipId?: string | null
) {
  const matchesCargo = createRowMatcher(cargoId);
  const matchesShip = createRowMatcher(shipId);

  return rows.filter((row) => matchesCargo(row, "cargo") && matchesShip(row, "ship"));
}

function createRowMatcher(identifier?: string | null) {
  if (!identifier) {
    return () => true;
  }

  const expected = identifier.toString();
  return (row: ParsingDataRow, type: "cargo" | "ship") => {
    const snake = type === "cargo" ? row.cargo_id : row.ship_id;
    const camel =
      type === "cargo"
        ? row.cargoId ?? (row as Record<string, string | null | undefined>).cargoID
        : row.shipId ?? (row as Record<string, string | null | undefined>).shipID;

    const candidates = [
      snake,
      camel,
      snake ? extractSupabaseId(snake) : null,
      camel ? extractSupabaseId(camel) : null,
    ];

    return candidates
      .filter((value): value is string => Boolean(value && value.length))
      .some((value) => value === expected);
  };
}
