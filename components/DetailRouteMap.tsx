"use client";

import { useEffect, useMemo, useState } from "react";
import { useTheme } from "next-themes";
import type { LatLngTuple } from "leaflet";
import "leaflet/dist/leaflet.css";

interface MapPoint {
  id: string;
  label: string;
  coordinates?: LatLngTuple | null;
  color?: string;
}

interface DetailRouteMapProps {
  points: MapPoint[];
  className?: string;
}

const defaultColors = ["#22c55e", "#6366f1", "#f97316", "#ec4899"];

export function DetailRouteMap({ points, className }: DetailRouteMapProps) {
  const { resolvedTheme } = useTheme();
  const [leaflet, setLeaflet] = useState<{
    MapContainer: typeof import("react-leaflet").MapContainer;
    TileLayer: typeof import("react-leaflet").TileLayer;
    Polyline: typeof import("react-leaflet").Polyline;
    CircleMarker: typeof import("react-leaflet").CircleMarker;
    Tooltip: typeof import("react-leaflet").Tooltip;
  } | null>(null);

  const validPoints = useMemo(
    () => points.filter((point) => point.coordinates),
    [points]
  );

  useEffect(() => {
    let isMounted = true;

    if (typeof window === "undefined") {
      return () => {
        /* noop */
      };
    }

    import("react-leaflet").then((module) => {
      if (!isMounted) return;
      setLeaflet({
        MapContainer: module.MapContainer,
        TileLayer: module.TileLayer,
        Polyline: module.Polyline,
        CircleMarker: module.CircleMarker,
        Tooltip: module.Tooltip,
      });
    });

    return () => {
      isMounted = false;
    };
  }, []);

  const mapTheme = useMemo(() => {
    if (resolvedTheme === "dark") {
      return {
        tileUrl: "https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png",
        attribution: '&copy; <a href="https://carto.com/attributions">CARTO</a>',
      };
    }
    return {
      tileUrl: "https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png",
      attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',
    };
  }, [resolvedTheme]);

  const center = useMemo<LatLngTuple>(() => {
    if (validPoints.length === 0) {
      return [0, 0];
    }

    const [latSum, lonSum] = validPoints.reduce(
      (acc, point) => {
        if (!point.coordinates) return acc;
        return [acc[0] + point.coordinates[0], acc[1] + point.coordinates[1]];
      },
      [0, 0]
    );

    return [
      latSum / validPoints.length,
      lonSum / validPoints.length,
    ];
  }, [validPoints]);

  if (validPoints.length === 0) {
    return (
      <div
        className={`flex h-64 w-full items-center justify-center rounded-lg border border-border bg-muted/30 text-sm text-muted-foreground ${className ?? ""}`}
      >
        Konum verisi mevcut değil
      </div>
    );
  }

  if (!leaflet) {
    return (
      <div
        className={`flex h-64 w-full items-center justify-center rounded-lg border border-border bg-muted/30 text-sm text-muted-foreground ${className ?? ""}`}
      >
        Harita yükleniyor...
      </div>
    );
  }

  const { MapContainer, TileLayer, Polyline, CircleMarker, Tooltip } = leaflet;

  const polylinePositions = validPoints
    .map((point) => point.coordinates!)
    .filter(Boolean);

  return (
    <MapContainer
      center={center}
      zoom={3}
      scrollWheelZoom={false}
      className={`h-64 w-full rounded-lg shadow-inner shadow-black/20 ${className ?? ""}`}
    >
      <TileLayer url={mapTheme.tileUrl} attribution={mapTheme.attribution} />

      {polylinePositions.length > 1 && (
        <Polyline
          positions={polylinePositions}
          pathOptions={{ color: "#4d7c0f", weight: 2, opacity: 0.8, dashArray: "6, 6" }}
        />
      )}

      {validPoints.map((point, index) => (
        <CircleMarker
          key={point.id}
          center={point.coordinates as LatLngTuple}
          radius={8}
          pathOptions={{
            color: point.color ?? defaultColors[index % defaultColors.length],
            weight: 2,
            fillOpacity: 0.8,
            fillColor: point.color ?? defaultColors[index % defaultColors.length],
          }}
        >
          <Tooltip direction="top" offset={[0, -8]} opacity={1} permanent={false}>
            {point.label}
          </Tooltip>
        </CircleMarker>
      ))}
    </MapContainer>
  );
}

