import { useEffect, useState } from "react";
import { ShipDetailPayload } from "@/lib/types";

interface UseShipDetailOptions {
  shipId: string | null | undefined;
  enabled?: boolean;
}

export function useShipDetail({ shipId, enabled = true }: UseShipDetailOptions) {
  const [data, setData] = useState<ShipDetailPayload | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!shipId || !enabled) {
      return;
    }

    let isCancelled = false;
    setLoading(true);
    setError(null);

    fetch(`/api/ships/${encodeURIComponent(shipId)}`)
      .then(async (response) => {
        if (!response.ok) {
          throw new Error(await response.text());
        }
        return response.json() as Promise<ShipDetailPayload>;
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
  }, [shipId, enabled]);

  return { data, loading, error };
}















