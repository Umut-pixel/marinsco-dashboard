import { useMemo } from "react";
import { ShipItem, PaginatedResponse } from "@/lib/types/database";
import { usePagination } from "@/lib/hooks/usePagination";

async function fetchShips(
  page: number,
  pageSize: number,
  filters?: { search?: string; status?: string }
): Promise<PaginatedResponse<ShipItem>> {
  const params = new URLSearchParams({
    page: page.toString(),
    pageSize: pageSize.toString(),
  });

  if (filters?.search) params.set("search", filters.search);
  if (filters?.status) params.set("status", filters.status);

  const response = await fetch(`/api/ships?${params.toString()}`);

  if (!response.ok) {
    throw new Error("Failed to fetch ships");
  }

  return response.json();
}

export function useShips(search?: string, status?: string) {
  const filterMemo = useMemo(
    () => ({ search, status }),
    [search, status]
  );

  return usePagination(fetchShips, 20, filterMemo);
}
