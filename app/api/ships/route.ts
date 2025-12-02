import { NextRequest, NextResponse } from "next/server";
import { shipService } from "@/services";
import type { ShipItem } from "@/lib/types";

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;

    // Parse pagination
    const page = Number.parseInt(searchParams.get("page") ?? "1", 10);
    const pageSize = Number.parseInt(searchParams.get("pageSize") ?? "20", 10);

    // Parse filters
    const search = searchParams.get("search") || undefined;
    const minDwt = searchParams.get("minDwt")
      ? Number.parseFloat(searchParams.get("minDwt")!)
      : undefined;
    const maxDwt = searchParams.get("maxDwt")
      ? Number.parseFloat(searchParams.get("maxDwt")!)
      : undefined;
    const openDateFrom = searchParams.get("openDateStart") || undefined;
    const openDateTo = searchParams.get("openDateEnd") || undefined;
    const openArea = searchParams.get("openArea") || undefined;

    // Fetch ships using service
    const result = await shipService.getShips(
      {
        search,
        minDwt,
        maxDwt,
        openDateFrom,
        openDateTo,
        openArea,
      },
      { page, limit: pageSize }
    );

    // Apply client-side filters (status, vesselType, geared)
    let filtered = result.data;

    const statusFilter = searchParams.get("status");
    if (statusFilter) {
      filtered = filtered.filter((item: ShipItem) => item.status === statusFilter);
    }

    const vesselType = searchParams.get("vesselType");
    if (vesselType) {
      filtered = filtered.filter((item: ShipItem) => {
        const type = item.type.toLowerCase();
        const typeMap: Record<string, string[]> = {
          "bulk-carrier": ["bulk"],
          handysize: ["handy"],
          handymax: ["handymax"],
          panamax: ["panamax"],
          capesize: ["cape"],
        };
        const keywords = typeMap[vesselType] || [];
        return keywords.some((keyword) => type.includes(keyword));
      });
    }

    const geared = searchParams.get("geared");
    if (geared === "geared") {
      filtered = filtered.filter(
        (item: ShipItem) => item.gear && item.gear.trim() !== ""
      );
    } else if (geared === "gearless") {
      filtered = filtered.filter(
        (item: ShipItem) => !item.gear || item.gear.trim() === ""
      );
    }

    // Return response in legacy format for backward compatibility
    return NextResponse.json({
      data: filtered,
      total: result.pagination.total,
      page: result.pagination.page,
      pageSize: result.pagination.limit,
      hasMore: result.pagination.hasMore,
    });
  } catch (error) {
    console.error("Error fetching ships:", error);
    return NextResponse.json(
      { error: "Failed to fetch ships" },
      { status: 500 }
    );
  }
}
