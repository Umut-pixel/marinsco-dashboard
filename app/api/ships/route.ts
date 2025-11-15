import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { transformShipData } from "@/lib/api/ships";
import { ShipItem, PaginatedResponse } from "@/lib/types/database";

export async function GET(request: NextRequest) {
  try {
    const supabase = await createClient();
    const searchParams = request.nextUrl.searchParams;

    const page = Number.parseInt(searchParams.get("page") ?? "1", 10);
    const pageSize = Number.parseInt(searchParams.get("pageSize") ?? "20", 10);
    const offset = (page - 1) * pageSize;
    const search = searchParams.get("search") ?? "";
    const statusFilter = searchParams.get("status") ?? "";

    let query = supabase
      .from("shipdata")
      .select("*", { count: "exact" })
      .order("EmailDate", { ascending: false, nullsFirst: false })
      .range(offset, offset + pageSize - 1);

    if (search) {
      query = query.or(
        `shipName.ilike.%${search}%,Position.ilike.%${search}%,Gear.ilike.%${search}%`
      );
    }

    const { data, error, count } = await query;

    if (error) {
      throw error;
    }

    const transformed = (data ?? []).map(transformShipData);
    const filtered = statusFilter
      ? transformed.filter((item) => item.status === statusFilter)
      : transformed;

    const response: PaginatedResponse<ShipItem> = {
      data: filtered,
      total: count ?? filtered.length,
      page,
      pageSize,
      hasMore: (count ?? 0) > offset + pageSize,
    };

    return NextResponse.json(response);
  } catch (error) {
    console.error("Error fetching ships:", error);
    return NextResponse.json(
      { error: "Failed to fetch ships" },
      { status: 500 }
    );
  }
}
