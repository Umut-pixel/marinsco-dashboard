import { useEffect, useState } from "react";
import { CargoDetailPayload } from "@/lib/types/database";

interface UseCargoDetailOptions {
  cargoId: string | null | undefined;
  enabled?: boolean;
}

export function useCargoDetail({ cargoId, enabled = true }: UseCargoDetailOptions) {
  const [data, setData] = useState<CargoDetailPayload | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!cargoId || !enabled) {
      return;
    }

    let isCancelled = false;
    setLoading(true);
    setError(null);

    fetch(`/api/cargo/${encodeURIComponent(cargoId)}`)
      .then(async (response) => {
        if (!response.ok) {
          throw new Error(await response.text());
        }
        return response.json() as Promise<CargoDetailPayload>;
      })
      .then((payload) => {
        if (!isCancelled) {
          setData(payload);
        }
      })
      .catch((err) => {
        if (!isCancelled) {
          setError(err instanceof Error ? err.message : "Unknown error");
        }
      })
      .finally(() => {
        if (!isCancelled) {
          setLoading(false);
        }
      });

    return () => {
      isCancelled = true;
    };
  }, [cargoId, enabled]);

  return { data, loading, error };
}






