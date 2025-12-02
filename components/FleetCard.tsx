"use client";

import { motion } from "motion/react";
import { ShipItem } from "@/lib/types";
import { Ship, Globe, Anchor, BookmarkIcon } from "lucide-react";
import { StatusBadge } from "./StatusBadge";
import { Tag } from "./Tag";
import { Toggle } from "./ui/toggle";
import { cn } from "@/lib/utils";
import { useState, useEffect } from "react";
import { toast } from "sonner";
import { SemanticField } from "./SemanticField";
import { ColumnInsightButton } from "./ColumnInsightButton";

const parseNumericFromString = (value?: string | null) => {
  if (!value) return undefined;
  const normalized = value.toLowerCase();
  const multiplier = normalized.includes("k") ? 1000 : 1;
  const numeric = parseFloat(normalized.replace(/[^0-9.]/g, ""));
  return Number.isFinite(numeric) ? numeric * multiplier : undefined;
};

interface FleetCardProps {
  fleet: ShipItem;
  onClick?: (fleet: ShipItem) => void;
  index?: number;
  onDetail?: (fleet: ShipItem) => void;
  isSelected?: boolean;
  variant?: "card" | "compact" | "mobile";
}

export function FleetCard({
  fleet,
  onClick,
  index = 0,
  onDetail,
  isSelected = false,
  variant = "compact",
}: FleetCardProps) {
  const [isSaved, setIsSaved] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  // Check if ship is saved on mount
  useEffect(() => {
    checkIfSaved();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [fleet.id]);

  const shipIdentifier = fleet.id;

  const checkIfSaved = async () => {
    try {
      if (!shipIdentifier) return;
      const params = new URLSearchParams();
      params.set("shipIdentifier", shipIdentifier);
      const response = await fetch(`/api/saved/check?${params.toString()}`);
      if (response.ok) {
        const data = await response.json();
        setIsSaved(data.isSaved);
      }
    } catch (error) {
      console.error('Error checking saved status:', error);
    }
  };

  const handleToggleSave = async () => {
    setIsLoading(true);

    try {
      if (!shipIdentifier) {
        throw new Error("Invalid ship identifier");
      }
      if (isSaved) {
        // Remove from saved
        const params = new URLSearchParams();
        params.set("shipIdentifier", shipIdentifier);
        const response = await fetch(`/api/saved?${params.toString()}`, {
          method: "DELETE",
        });

        if (response.ok) {
          setIsSaved(false);
          toast.success('Kayıtlardan kaldırıldı', {
            description: 'Gemi kaydedilenlerden çıkarıldı.',
          });
        }
      } else {
        // Add to saved
        const response = await fetch("/api/saved", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            shipIdentifier,
          }),
        });

        if (response.ok) {
          setIsSaved(true);
          toast.success('Kaydedildi', {
            description: 'Gemi kaydedilenlere eklendi.',
          });
        }
      }
    } catch (error) {
      console.error('Error toggling save:', error);
      toast.error('Hata oluştu', {
        description: 'Kaydetme işlemi başarısız oldu.',
      });
    } finally {
      setIsLoading(false);
    }
  };

  const formatDate = (value?: string | null) => {
    if (!value) return undefined;
    const d = new Date(value);
    return isNaN(d.getTime()) ? value : d.toLocaleDateString();
  };

  const dwtValue = fleet.dwt ?? parseNumericFromString(fleet.capacity);
  const dwtDisplay =
    dwtValue !== undefined && !Number.isNaN(dwtValue)
      ? `${Math.round(dwtValue).toLocaleString()} MT`
      : fleet.capacity;
  const openDateDisplay = formatDate(fleet.openDate);

  const fleetGeoLocations = [
    { label: "Open area", value: fleet.location },
    { label: "ETA port", value: fleet.estimatedARR },
  ];

  const statusLabel =
    fleet.status.charAt(0).toUpperCase() + fleet.status.slice(1);

  const fleetInsightFields = [
    { label: "DWT", value: dwtDisplay },
    { label: "Open area", value: fleet.location },
    { label: "Open date", value: openDateDisplay },
    { label: "ETA", value: fleet.estimatedARR },
    { label: "Gear", value: fleet.gear },
    { label: "Holds", value: fleet.holds ? `${fleet.holds}` : undefined },
    { label: "Remarks", value: fleet.remarks },
    { label: "Broker", value: fleet.broker },
  ];

  const handleCardKeyDown = (event: React.KeyboardEvent) => {
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      onClick?.(fleet);
    }
  };

  if (variant === "mobile") {
    return (
      <motion.div
        role="button"
        tabIndex={0}
        whileTap={{ scale: 0.995 }}
        className={cn(
          "fleet-card flex w-full flex-col rounded-[18px] border border-white/10 bg-gradient-to-br from-[#0f1f2c] via-[#0a1825] to-[#07101c] p-4 text-left text-white shadow-[0_15px_35px_rgba(2,6,14,0.5)] transition",
          "dark:from-[#0b1522] dark:via-[#07101a] dark:to-[#040b12]",
          isSelected && "ring-2 ring-sea-green/60"
        )}
        onClick={() => onClick?.(fleet)}
        onKeyDown={handleCardKeyDown}
      >
        <div className="flex items-center justify-between text-[11px] uppercase tracking-[0.35em] text-white/60">
          <span className="flex items-center gap-1">
            <Ship className="h-3.5 w-3.5 text-white/60" />
            ---
          </span>
          <StatusBadge
            variant={fleet.status}
            className="min-w-[70px] border-white/10 bg-white/10 text-[10px] text-white"
          >
            {statusLabel}
          </StatusBadge>
        </div>
        <div className="mt-1 text-lg font-semibold leading-tight">{fleet.name}</div>
        <p className="text-sm text-white/70">
          {fleet.type || "Vessel"} •{" "}
          {dwtDisplay ?? <span className="italic text-white/50">DWT unknown</span>}
        </p>
        {fleet.tags.length > 0 && (
          <div className="mt-2 flex flex-wrap gap-1.5">
            {fleet.tags.slice(0, 2).map((tag, idx) => (
              <Tag key={idx}>{tag}</Tag>
            ))}
            {fleet.tags.length > 2 && <Tag>+{fleet.tags.length - 2}</Tag>}
          </div>
        )}
        <div className="mt-4 grid grid-cols-2 gap-3 text-sm">
          <div>
            <p className="text-[10px] uppercase tracking-[0.35em] text-white/40">Open area</p>
            <p className="font-semibold">
              {fleet.location ?? <span className="italic text-white/60">No data</span>}
            </p>
            <p className="text-[11px] text-white/60">Current</p>
          </div>
          <div>
            <p className="text-[10px] uppercase tracking-[0.35em] text-white/40">Open date</p>
            <p className="font-semibold">
              {openDateDisplay ?? <span className="italic text-white/60">No data</span>}
            </p>
            <p className="text-[11px] text-white/60">Schedule</p>
          </div>
        </div>
        <div className="mt-3 grid grid-cols-2 gap-3 text-sm">
          <div>
            <p className="text-[10px] uppercase tracking-[0.35em] text-white/40">DWT</p>
            <p className="font-semibold">
              {dwtDisplay ?? <span className="italic text-white/60">Unknown</span>}
            </p>
          </div>
          <div>
            <p className="text-[10px] uppercase tracking-[0.35em] text-white/40">ETA</p>
            <p className="font-semibold">
              {fleet.estimatedARR ?? <span className="italic text-white/60">No ETA</span>}
            </p>
          </div>
        </div>
        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 text-xs">
          <ColumnInsightButton
            label="Detay"
            value={fleet.name}
            detailFields={fleetInsightFields}
            geoLocations={fleetGeoLocations}
            description="Bu gemi satırı için detaylı kolon analizi"
          />
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={(event) => {
                event.stopPropagation();
                onDetail?.(fleet);
              }}
              className="text-[12px] font-semibold text-white/80 underline underline-offset-2"
            >
              Card
            </button>
            <Toggle
              pressed={isSaved}
              onPressedChange={() => {}}
              disabled={isLoading}
              size="sm"
              variant="outline"
              onClick={(e) => {
                e.stopPropagation();
                handleToggleSave();
              }}
              className="h-8 w-8 rounded-full border-white/40 bg-white/10 text-white data-[state=on]:bg-sea-green/30 data-[state=on]:text-white"
              aria-label="Toggle bookmark"
            >
              <BookmarkIcon className="h-3.5 w-3.5" />
            </Toggle>
          </div>
        </div>
      </motion.div>
    );
  }

  if (variant === "compact") {
    return (
      <motion.div
        initial={{ opacity: 0, y: 4 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: 4 }}
        transition={{ duration: 0.15, ease: "easeOut" }}
        whileHover={{ scale: 1.005 }}
        whileTap={{ scale: 0.995 }}
        className={cn(
          "group relative rounded-lg border bg-card px-3 py-2 cursor-pointer transition-colors",
          isSelected ? "border-sea-green ring-1 ring-sea-green/30" : "border-border hover:border-sea-green/40"
        )}
        onClick={() => onClick?.(fleet)}
      >
        <div className="grid w-full grid-cols-[minmax(0,3fr)_minmax(0,1.4fr)_minmax(0,2.6fr)_minmax(0,2.1fr)_auto] items-center gap-4">
          {/* Name + type */}
          <div className="flex min-w-0 items-center gap-2">
            <div className="rounded-md bg-muted p-1.5 shrink-0">
              <Ship className="h-3.5 w-3.5 text-muted-foreground" />
            </div>
            <div className="min-w-0">
              <div className="truncate text-[13px] font-semibold">{fleet.name}</div>
              <div className="truncate text-[11px] text-muted-foreground/80">{fleet.type}</div>
            </div>
          </div>

          {/* Capacity / DWT */}
          <div className="min-w-0">
            <div className="text-[12px] text-muted-foreground/70">DWT</div>
            <SemanticField
              label="DWT"
              value={dwtDisplay}
              className="text-[13px] font-medium min-w-0"
              textClassName="truncate"
              missingReason="Email contained no DWT info."
            />
          </div>

          {/* Location */}
          <div className="min-w-0">
            <div className="text-[12px] text-muted-foreground/70">Open Area</div>
            <SemanticField
              label="Open area"
              value={fleet.location}
              className="text-[13px] font-medium min-w-0"
              textClassName="truncate"
              missingReason="Email contained no open area info."
            />
          </div>

          {/* Open date */}
          <div className="min-w-0">
            <div className="text-[12px] text-muted-foreground/70">Open Date</div>
            <SemanticField
              label="Open date"
              value={formatDate(fleet.openDate)}
              className="text-[13px] font-medium min-w-0"
              textClassName="truncate"
              missingReason="Email contained no open date."
            />
          </div>

          {/* Right actions */}
          <div className="flex items-center justify-end gap-2">
            <ColumnInsightButton
              label="Detay"
              value={fleet.name}
              detailFields={fleetInsightFields}
              geoLocations={fleetGeoLocations}
              description="Bu gemi satırı için detaylı kolon analizi"
            />
            <StatusBadge variant={fleet.status}>{statusLabel}</StatusBadge>
            <Toggle
              pressed={isSaved}
              onPressedChange={() => {}}
              disabled={isLoading}
              size="sm"
              variant="outline"
              onClick={(e) => {
                e.stopPropagation();
                handleToggleSave();
              }}
              className="h-7 w-7 p-0 data-[state=on]:bg-transparent data-[state=on]:*:[svg]:fill-sea-green data-[state=on]:*:[svg]:stroke-sea-green"
              aria-label="Toggle bookmark"
            >
              <BookmarkIcon className="h-3.5 w-3.5" />
            </Toggle>
          </div>
        </div>
      </motion.div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 4 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: 4 }}
      transition={{ duration: 0.15, ease: "easeOut" }}
      whileHover={{ scale: 1.01 }}
      whileTap={{ scale: 0.99 }}
      className={cn(
        "group relative min-h-[240px] rounded-xl border bg-card p-4 cursor-pointer transition-all duration-200",
        "shadow-[0_0_0_1px_rgba(255,255,255,0.04)] dark:shadow-[0_0_0_1px_rgba(255,255,255,0.04)]",
        isSelected
          ? "border-sea-green ring-2 ring-sea-green/20"
          : "border-border hover:border-sea-green/50"
      )}
      onClick={() => onClick?.(fleet)}
    >
      {/* Top: Icon + Title + Status Badge */}
      <div className="flex items-start justify-between gap-3 mb-3">
        <div className="flex items-start gap-3 flex-1 min-w-0">
          <div className="rounded-lg bg-muted p-2 shrink-0">
            <Ship className="h-4 w-4 text-muted-foreground" />
          </div>
          <div className="min-w-0 flex-1">
            <h3 className="text-item-name truncate mb-0.5">
              {fleet.name}
            </h3>
            <p className="text-metadata opacity-70 truncate">
              {fleet.type} •{" "}
              <SemanticField
                label="Capacity"
                value={dwtDisplay}
              textClassName="text-metadata font-medium truncate"
              className="inline-flex min-w-0"
              />
            </p>
          </div>
        </div>
        <StatusBadge variant={fleet.status}>{statusLabel}</StatusBadge>
      </div>

      {/* Middle: Metadata rows */}
      <div className="space-y-2 mb-3">
        <div className="flex items-center gap-2 text-metadata opacity-70">
          <Globe className="h-4 w-4 shrink-0" />
          <SemanticField
            label="Open area"
            value={fleet.location}
            className="flex-1 min-w-0"
            textClassName="truncate"
            missingReason="Email contained no open area info."
          />
        </div>
        <div className="flex items-center gap-2 text-metadata opacity-70">
          <Anchor className="h-4 w-4 shrink-0" />
          <SemanticField
            label="ETA"
            value={fleet.estimatedARR}
            textClassName="truncate"
            className="min-w-0"
            missingReason="No ETA provided."
          />
        </div>
      </div>

      {/* Bottom: Tags */}
      {fleet.tags.length > 0 && (
        <div className="flex gap-1.5 flex-wrap">
          {fleet.tags.slice(0, 3).map((tag, idx) => (
            <Tag key={idx}>{tag}</Tag>
          ))}
          {fleet.tags.length > 3 && (
            <Tag>+{fleet.tags.length - 3}</Tag>
          )}
        </div>
      )}

      {/* Action Buttons */}
      <div className="mt-3 flex justify-between items-center">
        <Toggle
          pressed={isSaved}
          onPressedChange={() => {}}
          disabled={isLoading}
          size="sm"
          variant="outline"
          onClick={(e) => {
            e.stopPropagation();
            handleToggleSave();
          }}
          className="data-[state=on]:bg-transparent data-[state=on]:*:[svg]:fill-sea-green data-[state=on]:*:[svg]:stroke-sea-green"
          aria-label="Toggle bookmark"
        >
          <BookmarkIcon className="h-4 w-4" />
        </Toggle>
        <button
          type="button"
          onClick={(event) => {
            event.stopPropagation();
            onDetail?.(fleet);
          }}
          className="text-sm font-semibold text-primary hover:underline"
        >
          Detailed Overview
        </button>
      </div>

      {isSelected && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="absolute inset-0 rounded-xl border-2 border-sea-green pointer-events-none"
        />
      )}
    </motion.div>
  );
}
