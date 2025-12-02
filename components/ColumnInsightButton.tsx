"use client";

import { useMemo, useState } from "react";
import type { ReactNode } from "react";
import { PencilLine, MapPin } from "lucide-react";
import { cn } from "@/lib/utils";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { DetailRouteMap } from "./DetailRouteMap";
import { useGeocode } from "@/lib/hooks/useGeocode";

interface DetailField {
  label: string;
  value?: ReactNode;
  hint?: string;
}

interface GeoLocation {
  label: string;
  value?: string | null;
  color?: string;
}

interface ColumnInsightButtonProps {
  label: string;
  value?: ReactNode;
  description?: string;
  detailFields?: DetailField[];
  geoLocations?: GeoLocation[];
  triggerClassName?: string;
}

export function ColumnInsightButton({
  label,
  value,
  description,
  detailFields = [],
  geoLocations = [],
  triggerClassName,
}: ColumnInsightButtonProps) {
  const [open, setOpen] = useState(false);

  const normalizedLocations = useMemo(
    () =>
      geoLocations.map((loc, index) => ({
        ...loc,
        key: `${label}-${index}`,
        query: (loc.value ?? "").trim(),
      })),
    [geoLocations, label]
  );

  const geocodeQueries = useMemo(
    () =>
      normalizedLocations
        .map((loc) => loc.query)
        .filter((query) => query.length > 0),
    [normalizedLocations]
  );

  const geocodeEnabled = open && geocodeQueries.length > 0;
  const { results, loading } = useGeocode(geocodeQueries, geocodeEnabled);

  const coordsMap = useMemo(() => {
    const map = new Map<string, (typeof results)[number]["coordinates"]>();
    for (const result of results) {
      map.set(result.query, result.coordinates);
    }
    return map;
  }, [results]);

  const mapPoints = useMemo(
    () =>
      normalizedLocations.map((loc) => ({
        id: loc.key,
        label: loc.value ? `${loc.label}: ${loc.value}` : loc.label,
        coordinates:
          loc.query.length > 0 ? coordsMap.get(loc.query) ?? null : null,
        color: loc.color,
      })),
    [normalizedLocations, coordsMap]
  );

  const geoSummary = normalizedLocations.length
    ? normalizedLocations.map((loc) => loc.value?.trim()).filter(Boolean)
    : [];

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <Tooltip>
        <TooltipTrigger asChild>
          <DialogTrigger asChild>
            <button
              type="button"
              onClick={(event) => event.stopPropagation()}
              className={cn(
                "inline-flex h-7 w-7 items-center justify-center rounded-full border border-transparent text-muted-foreground/70 transition-colors hover:border-border hover:text-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-sea-green/60",
                open && "border-border text-foreground",
                triggerClassName
              )}
              aria-label={`${label} detaylarını aç`}
            >
              <PencilLine className="h-3 w-3" />
            </button>
          </DialogTrigger>
        </TooltipTrigger>
        <TooltipContent side="top">Kolon detayını aç</TooltipContent>
      </Tooltip>

      <DialogContent className="sm:max-w-xl gap-5 border border-border/60 bg-card text-foreground">
        <DialogHeader className="text-left space-y-1.5">
          <DialogTitle>{label} detay inceleme</DialogTitle>
          <DialogDescription className="text-sm text-muted-foreground">
            {description ??
              `${label} kolonu için semantik özet ve harita görünümü`}
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4">
          {value && (
            <div className="rounded-xl border border-border/70 bg-muted/20 px-4 py-3">
              <p className="text-[11px] uppercase tracking-[0.3em] text-muted-foreground">
                Aktif değer
              </p>
              <div className="mt-1 text-lg font-semibold text-foreground">
                {value}
              </div>
            </div>
          )}

          {detailFields.length > 0 && (
            <div className="rounded-xl border border-border/70 bg-muted/10 px-4 py-3 space-y-2">
              {detailFields.map((field) => (
                <div
                  key={field.label}
                  className="flex items-center justify-between text-sm"
                >
                  <span className="text-muted-foreground">{field.label}</span>
                  <span className="font-medium text-right text-foreground">
                    {field.value ?? (
                      <span className="italic text-muted-foreground">
                        No data
                      </span>
                    )}
                  </span>
                </div>
              ))}
            </div>
          )}

          <div className="space-y-3">
            <div className="flex items-center justify-between text-[11px] uppercase tracking-[0.3em] text-muted-foreground">
              <span>Coğrafik görünüm</span>
              {loading && <span className="text-[10px]">Konum aranıyor…</span>}
            </div>

            {geoSummary.length > 0 && (
              <div className="flex flex-wrap gap-2 text-xs text-muted-foreground">
                {normalizedLocations.map((loc) => (
                  <span
                    key={loc.key}
                    className="inline-flex items-center gap-1 rounded-full border border-border/60 px-2 py-0.5"
                  >
                    <MapPin className="h-3 w-3 text-sea-green" />
                    {loc.value ?? "No data"}
                  </span>
                ))}
              </div>
            )}

            <DetailRouteMap points={mapPoints} />
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}


