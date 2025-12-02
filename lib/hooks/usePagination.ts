import { useState, useEffect, useCallback } from "react";
import { LegacyPaginatedResponse } from "@/lib/types";

export function usePagination<T>(
  fetchFn: (page: number, pageSize: number, filters?: Record<string, unknown>) => Promise<LegacyPaginatedResponse<T>>,
  pageSize = 20,
  filters?: Record<string, unknown>
) {
  const [data, setData] = useState<T[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);
  const [total, setTotal] = useState(0);

  const fetchPage = useCallback(
    async (pageNumber: number, append = false) => {
      try {
        setLoading(true);
        setError(null);

        const response = await fetchFn(pageNumber, pageSize, filters);

        setData((prev) => (append ? [...prev, ...response.data] : response.data));
        setHasMore(response.hasMore);
        setTotal(response.total);
        setPage(pageNumber);
      } catch (err) {
        const errorInstance = err instanceof Error ? err : new Error("Unknown error");
        setError(errorInstance);
      } finally {
        setLoading(false);
      }
    },
    [fetchFn, pageSize, filters]
  );

  const loadMore = useCallback(() => {
    if (!loading && hasMore) {
      fetchPage(page + 1, true);
    }
  }, [fetchPage, hasMore, loading, page]);

  const refresh = useCallback(() => {
    fetchPage(1, false);
  }, [fetchPage]);

  useEffect(() => {
    fetchPage(1, false);
  }, [fetchPage]);

  return {
    data,
    loading,
    error,
    page,
    pageSize,
    hasMore,
    total,
    loadMore,
    refresh,
    refetch: () => fetchPage(page, false),
  };
}
