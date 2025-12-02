import { useMemo } from "react";
import { ShipItem, LegacyPaginatedResponse } from "@/lib/types";
import { ShipFilters } from "@/lib/types/filters";
import { usePagination } from "@/lib/hooks/usePagination";

async function fetchShips(
  page: number,
  pageSize: number,
  filters?: ShipFilters
): Promise<LegacyPaginatedResponse<ShipItem>> {
  const params = new URLSearchParams({
    page: page.toString(),
    pageSize: pageSize.toString(),
  });

  if (filters?.search) params.set("search", filters.search);
  if (filters?.status) params.set("status", filters.status);
  if (filters?.minDwt !== undefined) params.set("minDwt", filters.minDwt.toString());
  if (filters?.maxDwt !== undefined) params.set("maxDwt", filters.maxDwt.toString());
  if (filters?.openDateStart) params.set("openDateStart", filters.openDateStart);
  if (filters?.openDateEnd) params.set("openDateEnd", filters.openDateEnd);
  if (filters?.openArea) params.set("openArea", filters.openArea);
  if (filters?.geared) params.set("geared", filters.geared);
  if (filters?.vesselType) params.set("vesselType", filters.vesselType);

  const response = await fetch(`/api/ships?${params.toString()}`);

  if (!response.ok) {
    throw new Error("Failed to fetch ships");
  }

  return response.json();
}

export function useShips(filters?: ShipFilters) {
  const filterMemo = useMemo(() => filters, [filters]);

  return usePagination(fetchShips, 20, filterMemo as any);
}
