import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import type { PaginatedResponse, ParsingDataRow } from "@/lib/types";

export async function GET(request: NextRequest) {
  try {
    const supabase = await createClient();
    const searchParams = request.nextUrl.searchParams;

    const page = Number.parseInt(searchParams.get("page") ?? "1", 10);
    const pageSize = Number.parseInt(searchParams.get("pageSize") ?? "50", 10);
    const offset = (page - 1) * pageSize;
    const search = searchParams.get("search") ?? "";

    let query = supabase
      .from("parsingdata")
      .select("*", { count: "exact" })
      .order("id", { ascending: false, nullsFirst: false })
      .range(offset, offset + pageSize - 1);

    if (search) {
      query = query.or(
        `ship_name.ilike.%${search}%,overall_result.ilike.%${search}%,cargo_id.ilike.%${search}%,ship_id.ilike.%${search}%`
      );
    }

    const { data, error, count } = await query;

    if (error) {
      throw error;
    }

    // Return response in legacy format for backward compatibility
    return NextResponse.json({
      data: data ?? [],
      total: count ?? data?.length ?? 0,
      page,
      pageSize,
      hasMore: (count ?? 0) > offset + pageSize,
    });
  } catch (error) {
    console.error("Error fetching parsing data:", error);
    return NextResponse.json(
      { error: "Failed to fetch match results" },
      { status: 500 }
    );
  }
}

