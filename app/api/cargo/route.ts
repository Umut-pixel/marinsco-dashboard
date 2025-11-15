import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { transformCargoData } from "@/lib/api/cargo";
import { CargoItem, PaginatedResponse } from "@/lib/types/database";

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
      .from("cargodata")
      .select("*", { count: "exact" })
      .order("EmailDate", { ascending: false, nullsFirst: false })
      .range(offset, offset + pageSize - 1);

    if (search) {
      query = query.or(
        `CargoName.ilike.%${search}%,Port.ilike.%${search}%,DischargePort.ilike.%${search}%`
      );
    }

    const { data, error, count } = await query;

    if (error) {
      throw error;
    }

    const transformed = (data ?? []).map(transformCargoData);
    const filtered = statusFilter
      ? transformed.filter((item) => item.status === statusFilter)
      : transformed;

    const response: PaginatedResponse<CargoItem> = {
      data: filtered,
      total: count ?? filtered.length,
      page,
      pageSize,
      hasMore: (count ?? 0) > offset + pageSize,
    };

    return NextResponse.json(response);
  } catch (error) {
    console.error("Error fetching cargo:", error);
    return NextResponse.json(
      { error: "Failed to fetch cargo" },
      { status: 500 }
    );
  }
}
