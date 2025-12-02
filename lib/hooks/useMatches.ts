import { useMemo } from "react";
import { MatchItem, LegacyPaginatedResponse } from "@/lib/types";
import { usePagination } from "@/lib/hooks/usePagination";

async function fetchMatches(
  page: number,
  pageSize: number,
  filters?: { cargoId?: string; shipId?: string; search?: string }
): Promise<LegacyPaginatedResponse<MatchItem>> {
  if (!filters?.cargoId && !filters?.shipId) {
    return {
      data: [],
      total: 0,
      page: 1,
      pageSize,
      hasMore: false,
    };
  }

  const params = new URLSearchParams({
    page: page.toString(),
    pageSize: pageSize.toString(),
  });

  if (filters.cargoId) params.set("cargoId", filters.cargoId);
  if (filters.shipId) params.set("shipId", filters.shipId);
  if (filters.search) params.set("search", filters.search);

  const response = await fetch(`/api/matches?${params.toString()}`);

  if (!response.ok) {
    throw new Error("Failed to fetch matches");
  }

  return response.json();
}

export function useMatches(
  cargoId?: string,
  search?: string,
  shipId?: string
) {
  const filterMemo = useMemo(
    () => ({ cargoId, shipId, search }),
    [cargoId, shipId, search]
  );

  return usePagination(fetchMatches, 20, filterMemo);
}
