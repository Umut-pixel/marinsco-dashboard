import { useMemo } from "react";
import { CargoItem, LegacyPaginatedResponse } from "@/lib/types";
import { CargoFilters } from "@/lib/types/filters";
import { usePagination } from "@/lib/hooks/usePagination";

async function fetchCargo(
  page: number,
  pageSize: number,
  filters?: CargoFilters
): Promise<LegacyPaginatedResponse<CargoItem>> {
  const params = new URLSearchParams({
    page: page.toString(),
    pageSize: pageSize.toString(),
  });

  if (filters?.search) params.set("search", filters.search);
  if (filters?.status) params.set("status", filters.status);
  if (filters?.minQuantity !== undefined) params.set("minQuantity", filters.minQuantity.toString());
  if (filters?.maxQuantity !== undefined) params.set("maxQuantity", filters.maxQuantity.toString());
  if (filters?.laycanStart) params.set("laycanStart", filters.laycanStart);
  if (filters?.laycanEnd) params.set("laycanEnd", filters.laycanEnd);
  if (filters?.loadingPort) params.set("loadingPort", filters.loadingPort);
  if (filters?.cargoType) params.set("cargoType", filters.cargoType);
  if (filters?.readySpot !== undefined) params.set("readySpot", filters.readySpot.toString());

  const response = await fetch(`/api/cargo?${params.toString()}`);

  if (!response.ok) {
    throw new Error("Failed to fetch cargo");
  }

  return response.json();
}

export function useCargo(filters?: CargoFilters) {
  const filterMemo = useMemo(() => filters, [filters]);

  return usePagination(fetchCargo, 20, filterMemo as any);
}
