import { NextRequest, NextResponse } from "next/server";
import { matchService } from "@/services";
import { sortMatchesByCompatibility } from "@/lib/api/matches";
import type { PaginatedResponse } from "@/lib/types";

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
    const page = Number.parseInt(searchParams.get("page") ?? "1", 10);
    const pageSize = Number.parseInt(searchParams.get("pageSize") ?? "20", 10);

    // Use MatchService to fetch matches
    let result;
    if (cargoId) {
      result = await matchService.getMatchesForCargo(cargoId, {
        page,
        limit: pageSize,
      });
    } else if (shipId) {
      result = await matchService.getMatchesForShip(shipId, {
        page,
        limit: pageSize,
      });
    } else {
      throw new Error("cargoId or shipId is required");
    }

    // Sort matches by compatibility
    const sorted = sortMatchesByCompatibility(result.data);

    // Return response in legacy format for backward compatibility
    return NextResponse.json({
      data: sorted,
      total: result.pagination.total,
      page: result.pagination.page,
      pageSize: result.pagination.limit,
      hasMore: result.pagination.hasMore,
    });
  } catch (error) {
    console.error("Error fetching matches:", error);
    return NextResponse.json(
      { error: "Failed to fetch matches" },
      { status: 500 }
    );
  }
}
