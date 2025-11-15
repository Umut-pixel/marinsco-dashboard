import { useMemo } from "react";
import { CargoItem, PaginatedResponse } from "@/lib/types/database";
import { usePagination } from "@/lib/hooks/usePagination";

async function fetchCargo(
  page: number,
  pageSize: number,
  filters?: { search?: string; status?: string }
): Promise<PaginatedResponse<CargoItem>> {
  const params = new URLSearchParams({
    page: page.toString(),
    pageSize: pageSize.toString(),
  });

  if (filters?.search) params.set("search", filters.search);
  if (filters?.status) params.set("status", filters.status);

  const response = await fetch(`/api/cargo?${params.toString()}`);

  if (!response.ok) {
    throw new Error("Failed to fetch cargo");
  }

  return response.json();
}

export function useCargo(search?: string, status?: string) {
  const filterMemo = useMemo(
    () => ({ search, status }),
    [search, status]
  );

  return usePagination(fetchCargo, 20, filterMemo);
}
