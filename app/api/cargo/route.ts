import { NextRequest, NextResponse } from "next/server";
import { cargoService } from "@/services";
import type { CargoItem } from "@/lib/types";

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;

    // Parse pagination
    const page = Number.parseInt(searchParams.get("page") ?? "1", 10);
    const pageSize = Number.parseInt(searchParams.get("pageSize") ?? "20", 10);

    // Parse filters
    const search = searchParams.get("search") || undefined;
    const minQuantity = searchParams.get("minQuantity")
      ? Number.parseFloat(searchParams.get("minQuantity")!)
      : undefined;
    const maxQuantity = searchParams.get("maxQuantity")
      ? Number.parseFloat(searchParams.get("maxQuantity")!)
      : undefined;
    const laycanStart = searchParams.get("laycanStart") || undefined;
    const laycanEnd = searchParams.get("laycanEnd") || undefined;
    const loadPort = searchParams.get("loadingPort") || undefined;
    const cargoType = searchParams.get("cargoType") || undefined;

    // Fetch cargo using service
    const result = await cargoService.getCargo(
      {
        search,
        minQuantity,
        maxQuantity,
        laycanStart,
        laycanEnd,
        loadPort,
        cargoType,
      },
      { page, limit: pageSize }
    );

    // Apply client-side filters (status, readySpot)
    let filtered = result.data;

    const statusFilter = searchParams.get("status");
    if (statusFilter) {
      filtered = filtered.filter((item: CargoItem) => item.status === statusFilter);
    }

    const readySpot = searchParams.get("readySpot");
    if (readySpot === "true") {
      const today = new Date();
      const nextWeek = new Date(today);
      nextWeek.setDate(today.getDate() + 7);
      filtered = filtered.filter((item: CargoItem) => {
        if (!item.laycanStart) return false;
        const laycanDate = new Date(item.laycanStart);
        return laycanDate >= today && laycanDate <= nextWeek;
      });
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
    console.error("Error fetching cargo:", error);
    return NextResponse.json(
      { error: "Failed to fetch cargo" },
      { status: 500 }
    );
  }
}
