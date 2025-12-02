import { useEffect, useMemo, useState } from "react";
import type { LatLngTuple } from "leaflet";

type GeocodeResult = {
  query: string;
  coordinates: LatLngTuple | null;
};

const cache = new Map<string, LatLngTuple | null>();

async function fetchCoordinates(query: string): Promise<LatLngTuple | null> {
  if (!query) return null;

  if (cache.has(query)) {
    return cache.get(query) ?? null;
  }

  try {
    const response = await fetch(
      `https://nominatim.openstreetmap.org/search?format=json&limit=1&q=${encodeURIComponent(query)}`,
      {
        headers: {
          "Accept-Language": "en",
        },
      }
    );

    if (!response.ok) {
      throw new Error("Failed to geocode");
    }

    const data = (await response.json()) as Array<{ lat: string; lon: string }> | undefined;
    const first = data?.[0];

    if (!first) {
      cache.set(query, null);
      return null;
    }

    const coordinates: LatLngTuple = [Number.parseFloat(first.lat), Number.parseFloat(first.lon)];
    cache.set(query, coordinates);
    return coordinates;
  } catch (error) {
    console.warn("Geocode failed for", query, error);
    cache.set(query, null);
    return null;
  }
}

export function useGeocode(locations: Array<string | null | undefined>, enabled = true) {
  const [results, setResults] = useState<GeocodeResult[]>([]);
  const [loading, setLoading] = useState(false);

  const locationsKey = JSON.stringify(locations);

  const normalizedLocations = useMemo(() => {
    const rawValues = JSON.parse(locationsKey) as Array<string | null>;
    const seen = new Set<string>();
    const deduped: string[] = [];

    for (const value of rawValues) {
      const trimmed = (value ?? "").trim();
      if (!trimmed || seen.has(trimmed)) continue;
      seen.add(trimmed);
      deduped.push(trimmed);
    }

    return deduped;
  }, [locationsKey]);

  useEffect(() => {
    if (!enabled || normalizedLocations.length === 0) {
      setLoading(false);
      setResults((prev) => (prev.length === 0 ? prev : []));
      return;
    }

    let isCancelled = false;
    setLoading(true);

    Promise.all(
      normalizedLocations.map(async (query) => ({
        query,
        coordinates: await fetchCoordinates(query),
      }))
    )
      .then((payload) => {
        if (!isCancelled) {
          setResults(payload);
        }
      })
      .catch((error) => {
        console.warn("Geocode batch failed", error);
        if (!isCancelled) {
          setResults(
            normalizedLocations.map((query) => ({
              query,
              coordinates: null,
            }))
          );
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
  }, [enabled, normalizedLocations]);

  return { results, loading };
}

