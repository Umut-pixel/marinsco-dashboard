"use client";

import { motion } from "motion/react";
import { CargoItem } from "@/lib/types";
import { Package, Globe, DollarSign, BookmarkIcon } from "lucide-react";
import { StatusBadge } from "./StatusBadge";
import { Tag } from "./Tag";
import { Toggle } from "./ui/toggle";
import { cn } from "@/lib/utils";
import { useState, useEffect } from "react";
import { toast } from "sonner";
import { SemanticField } from "./SemanticField";
import { ColumnInsightButton } from "./ColumnInsightButton";

interface CargoCardProps {
  cargo: CargoItem;
  onClick?: (cargo: CargoItem) => void;
  isSelected?: boolean;
  index?: number;
  onDetail?: (cargo: CargoItem) => void;
  variant?: "card" | "compact" | "mobile";
}

export function CargoCard({
  cargo,
  onClick,
  isSelected = false,
  index = 0,
  onDetail,
  variant = "compact",
}: CargoCardProps) {
  const [isSaved, setIsSaved] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  // Check if cargo is saved on mount
  useEffect(() => {
    checkIfSaved();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [cargo.id]);

  const cargoIdentifier = cargo.id;

  const checkIfSaved = async () => {
    try {
      if (!cargoIdentifier) return;
      const params = new URLSearchParams();
      params.set("cargoIdentifier", cargoIdentifier);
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
      if (!cargoIdentifier) {
        throw new Error("Invalid cargo identifier");
      }
      if (isSaved) {
        // Remove from saved
        const params = new URLSearchParams();
        params.set("cargoIdentifier", cargoIdentifier);
        const response = await fetch(`/api/saved?${params.toString()}`, {
          method: "DELETE",
        });

        if (response.ok) {
          setIsSaved(false);
          toast.success('Kayıtlardan kaldırıldı', {
            description: 'Cargo kaydedilenlerden çıkarıldı.',
          });
        }
      } else {
        // Add to saved
        const response = await fetch("/api/saved", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            cargoIdentifier,
          }),
        });

        if (response.ok) {
          setIsSaved(true);
          toast.success('Kaydedildi', {
            description: 'Cargo kaydedilenlere eklendi.',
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

  const formatDateValue = (value?: string | null) => {
    if (!value) return undefined;
    const date = new Date(value);
    return isNaN(date.getTime()) ? value : date.toLocaleDateString();
  };

  const quantityValue =
    cargo.weight ??
    (cargo.quantityMT ? `${cargo.quantityMT.toLocaleString()} MT` : undefined);

  const routeOrigin = cargo.port ?? null;
  const routeDestination = cargo.dischargePort ?? cargo.destination ?? null;
  const renderEndpoint = (value?: string | null, extra?: string) =>
    value ? (
      <span className={cn("truncate", extra)}>{value}</span>
    ) : (
      <span className={cn("truncate text-muted-foreground italic", extra)}>
        No data
      </span>
    );

  const routeValue =
    routeOrigin || routeDestination ? (
      <>
        {renderEndpoint(routeOrigin, "max-w-[45%]")}
        <span className="text-muted-foreground/60">→</span>
        {renderEndpoint(routeDestination, "max-w-[45%]")}
      </>
    ) : undefined;
  const routePartial =
    Boolean(routeOrigin && !routeDestination) ||
    Boolean(!routeOrigin && routeDestination);

  const routeDisplayText =
    routeOrigin || routeDestination
      ? `${routeOrigin ?? "No data"} → ${routeDestination ?? "No data"}`
      : undefined;

  const laycanValue =
    cargo.laycanStart || cargo.laycanEnd ? (
      <span className="inline-flex items-center gap-1">
        <span
          className={cn(!cargo.laycanStart && "text-muted-foreground italic")}
        >
          {cargo.laycanStart ? formatDateValue(cargo.laycanStart) : "No data"}
        </span>
        <span className="text-muted-foreground/60">–</span>
        <span
          className={cn(!cargo.laycanEnd && "text-muted-foreground italic")}
        >
          {cargo.laycanEnd ? formatDateValue(cargo.laycanEnd) : "No data"}
        </span>
      </span>
    ) : undefined;
  const laycanPartial =
    Boolean(cargo.laycanStart && !cargo.laycanEnd) ||
    Boolean(!cargo.laycanStart && cargo.laycanEnd);

  const laycanDisplayText =
    cargo.laycanStart || cargo.laycanEnd
      ? `${formatDateValue(cargo.laycanStart) ?? "No data"} → ${
          formatDateValue(cargo.laycanEnd) ?? "No data"
        }`
      : undefined;

  const geoLocations = [
    { label: "Loading", value: cargo.port },
    { label: "Discharge", value: cargo.dischargePort ?? cargo.destination },
    { label: "Destination", value: cargo.destination },
  ];

  const statusLabel =
    cargo.status.charAt(0).toUpperCase() + cargo.status.slice(1);

  const cargoInsightFields = [
    { label: "Quantity", value: quantityValue },
    { label: "Route", value: routeDisplayText },
    { label: "Laycan", value: laycanDisplayText },
    { label: "Loading port", value: cargo.port },
    { label: "Discharge port", value: cargo.dischargePort },
    { label: "Destination", value: cargo.destination },
    { label: "Broker", value: cargo.broker },
    { label: "Remarks", value: cargo.remarks },
  ];

  const handleCardKeyDown = (event: React.KeyboardEvent) => {
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      onClick?.(cargo);
    }
  };

  if (variant === "mobile") {
    return (
      <motion.div
        role="button"
        tabIndex={0}
        whileTap={{ scale: 0.995 }}
        className={cn(
          "cargo-card relative flex w-full flex-col rounded-[18px] border border-white/10 bg-gradient-to-br from-[#142139] via-[#0f1a2f] to-[#0b1324] p-4 text-left text-white shadow-[0_15px_35px_rgba(5,9,20,0.45)] transition",
          "dark:from-[#111827] dark:via-[#0c1424] dark:to-[#070f1b]",
          isSelected && "ring-2 ring-sea-green/60"
        )}
        onClick={() => onClick?.(cargo)}
        onKeyDown={handleCardKeyDown}
      >
        <div className="flex items-center justify-between text-[11px] uppercase tracking-[0.35em] text-white/60">
          <span className="flex items-center gap-1">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
            ---
          </span>
          <StatusBadge
            variant={cargo.status}
            className="min-w-[70px] border-white/10 bg-white/10 text-[10px] text-white"
          >
            {statusLabel}
          </StatusBadge>
        </div>
        <div className="mt-1 text-lg font-semibold leading-tight">{cargo.name}</div>
        <p className="text-sm text-white/70">
          {quantityValue ?? (
            <span className="italic text-white/50">Quantity unknown</span>
          )}
        </p>
        <p className="text-[11px] uppercase tracking-[0.4em] text-white/40">
          {cargo.type || "Cargo"}
        </p>
        {cargo.tags.length > 0 && (
          <div className="mt-2 flex flex-wrap gap-1.5">
            {cargo.tags.slice(0, 2).map((tag, idx) => (
              <Tag key={idx}>{tag}</Tag>
            ))}
            {cargo.tags.length > 2 && <Tag>+{cargo.tags.length - 2}</Tag>}
          </div>
        )}
        <div className="mt-4 grid grid-cols-2 gap-3 text-sm">
          <div>
            <p className="text-[10px] uppercase tracking-[0.35em] text-white/40">POL</p>
            <p className="font-semibold">
              {cargo.port ?? <span className="italic text-white/60">No data</span>}
            </p>
            <p className="text-[11px] text-white/60">Origin</p>
          </div>
          <div>
            <p className="text-[10px] uppercase tracking-[0.35em] text-white/40">POD</p>
            <p className="font-semibold">
              {cargo.dischargePort ?? cargo.destination ?? (
                <span className="italic text-white/60">No data</span>
              )}
            </p>
            <p className="text-[11px] text-white/60">Destination</p>
          </div>
        </div>
        <div className="mt-3 border-t border-white/5 pt-3 text-[13px] text-white/80">
          <p className="text-[10px] uppercase tracking-[0.35em] text-white/50">Laycan</p>
          <p>{laycanDisplayText ?? "No laycan window"}</p>
        </div>
        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 text-xs">
          <ColumnInsightButton
            label="Detay"
            value={cargo.name}
            detailFields={cargoInsightFields}
            geoLocations={geoLocations}
            description="Bu kargo satırı için detaylı kolon analizi"
          />
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={(event) => {
                event.stopPropagation();
                onDetail?.(cargo);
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
        onClick={() => onClick?.(cargo)}
      >
        <div className="grid w-full grid-cols-[minmax(0,3fr)_minmax(0,1.4fr)_minmax(0,2.6fr)_minmax(0,2.1fr)_auto] items-center gap-4">
          {/* Name + type */}
          <div className="flex min-w-0 items-center gap-2">
            <div className="rounded-md bg-muted p-1.5 shrink-0">
              <Package className="h-3.5 w-3.5 text-muted-foreground" />
            </div>
            <div className="min-w-0">
              <div className="truncate text-[13px] font-semibold">{cargo.name}</div>
              <div className="truncate text-[11px] text-muted-foreground/80">{cargo.type}</div>
            </div>
          </div>

          {/* Quantity/Weight */}
          <div className="min-w-0">
            <div className="text-[12px] text-muted-foreground/70">Qty</div>
            <SemanticField
              label="Quantity"
              value={quantityValue}
              className="text-[13px] font-medium min-w-0"
              textClassName="truncate"
              missingReason="Email contained no quantity info."
            />
          </div>

          {/* Route */}
          <div className="min-w-0">
            <div className="text-[12px] text-muted-foreground/70">Route</div>
            <SemanticField
              label="Route"
              value={routeValue}
              isPartial={routePartial}
              className="text-[13px] font-medium inline-flex min-w-0 items-center gap-1"
              textClassName="inline-flex min-w-0 items-center gap-1 whitespace-nowrap truncate gap-1"
              missingReason="Email contained no route information."
            />
          </div>

          {/* Laycan */}
          <div className="min-w-0">
            <div className="text-[12px] text-muted-foreground/70">Laycan</div>
            <SemanticField
              label="Laycan"
              value={laycanValue}
              isPartial={laycanPartial}
              className="text-[13px] font-medium min-w-0"
              textClassName="truncate"
              missingReason="Email contained no laycan window."
            />
          </div>

          {/* Right actions */}
          <div className="flex items-center justify-end gap-2">
            <ColumnInsightButton
              label="Detay"
              value={cargo.name}
              detailFields={cargoInsightFields}
              geoLocations={geoLocations}
              description="Bu kargo satırı için detaylı kolon analizi"
            />
            <StatusBadge variant={cargo.status}>{statusLabel}</StatusBadge>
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
      onClick={() => onClick?.(cargo)}
    >
      {/* Top: Icon + Title + Status Badge */}
      <div className="flex items-start justify-between gap-3 mb-3">
        <div className="flex items-start gap-3 flex-1 min-w-0">
          <div className="rounded-lg bg-muted p-2 shrink-0">
            <Package className="h-4 w-4 text-muted-foreground" />
          </div>
          <div className="min-w-0 flex-1">
            <h3 className="text-item-name truncate mb-0.5">
              {cargo.name}
            </h3>
            <p className="text-metadata opacity-70 truncate">
              {cargo.type} •{" "}
              <SemanticField
                label="Quantity"
                value={quantityValue}
                textClassName="text-metadata font-medium"
              />
            </p>
          </div>
        </div>
        <StatusBadge variant={cargo.status}>{statusLabel}</StatusBadge>
      </div>

      {/* Middle: Metadata rows */}
      <div className="space-y-2 mb-3">
        <div className="flex items-center gap-2 text-metadata opacity-70">
          <Globe className="h-4 w-4 shrink-0" />
          <SemanticField
            label="Destination"
            value={cargo.destination}
            className="flex-1 min-w-0"
            textClassName="truncate"
            missingReason="Email contained no destination info."
          />
        </div>
        <div className="flex items-center gap-2 text-metadata opacity-70">
          <DollarSign className="h-4 w-4 shrink-0" />
          <SemanticField
            label="Estimated value"
            value={cargo.estimatedValue}
            className="min-w-0"
            textClassName="truncate"
            missingReason="No pricing context provided."
          />
        </div>
      </div>

      {/* Bottom: Tags */}
      {cargo.tags.length > 0 && (
        <div className="flex gap-1.5 flex-wrap">
          {cargo.tags.slice(0, 3).map((tag, idx) => (
            <Tag key={idx}>{tag}</Tag>
          ))}
          {cargo.tags.length > 3 && (
            <Tag>+{cargo.tags.length - 3}</Tag>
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
            onDetail?.(cargo);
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
