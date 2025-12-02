"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { TooltipProvider } from "@/components/animate-ui/primitives/radix/tooltip";
import { Navbar } from "@/components/Navbar";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { StatusBadge } from "@/components/StatusBadge";
import { Skeleton } from "@/components/ui/skeleton";
import { ParsingDataRow, CargoItem, ShipItem } from "@/lib/types";
import { MatchSummaryDialog } from "@/components/MatchSummaryDialog";
import { AIAssistBar } from "@/components/AIAssistBar";
import { MobileDockNav } from "@/components/MobileDockNav";
import { Search, RefreshCw } from "lucide-react";

const PAGE_SIZE = 50;

export default function MatchResultsPage() {
  const [items, setItems] = useState<ParsingDataRow[]>([]);
  const [loading, setLoading] = useState(false);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(false);
  const [search, setSearch] = useState("");
  const [shipDetails, setShipDetails] = useState<Record<string, ShipItem>>({});
  const [cargoDetails, setCargoDetails] = useState<Record<string, CargoItem>>({});
  const [selectedShip, setSelectedShip] = useState<ShipItem | null>(null);
  const [selectedCargo, setSelectedCargo] = useState<CargoItem | null>(null);
  const [matchDialogOpen, setMatchDialogOpen] = useState(false);

  const shipDetailsRef = useRef<Record<string, ShipItem>>({});
  const cargoDetailsRef = useRef<Record<string, CargoItem>>({});
  const pendingShipFetch = useRef(new Set<string>());
  const pendingCargoFetch = useRef(new Set<string>());

  useEffect(() => {
    shipDetailsRef.current = shipDetails;
  }, [shipDetails]);

  useEffect(() => {
    cargoDetailsRef.current = cargoDetails;
  }, [cargoDetails]);

  const fetchResults = useCallback(async (pageParam: number, append: boolean) => {
    try {
      setLoading(true);
      const response = await fetch(
        `/api/parsingdata?page=${pageParam}&pageSize=${PAGE_SIZE}&search=${encodeURIComponent(
          search
        )}`
      );
      if (!response.ok) {
        throw new Error("Failed to load match results");
      }
      const payload = await response.json();
      setItems((prev) =>
        append ? [...prev, ...(payload.data ?? [])] : payload.data ?? []
      );
      setPage(pageParam);
      setHasMore(payload.hasMore ?? false);
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  }, [search]);

  useEffect(() => {
    fetchResults(1, false);
  }, [fetchResults]);

  const loadShipDetail = useCallback(async (identifier?: string | null) => {
    if (!identifier) return null;
    if (shipDetailsRef.current[identifier]) {
      return shipDetailsRef.current[identifier];
    }
    if (pendingShipFetch.current.has(identifier)) {
      return shipDetailsRef.current[identifier] ?? null;
    }
    pendingShipFetch.current.add(identifier);
    try {
      const response = await fetch(`/api/ships/${encodeURIComponent(identifier)}`);
      if (!response.ok) {
        return null;
      }
      const payload = await response.json();
      const detail: ShipItem | null = payload?.ship ?? null;
      if (detail) {
        setShipDetails((prev) => {
          const next = { ...prev };
          if (detail.id) next[detail.id] = detail;
          if (detail.mailId) next[detail.mailId] = detail;
          next[identifier] = detail;
          shipDetailsRef.current = next;
          return next;
        });
      }
      return detail;
    } catch (error) {
      console.error("Ship detail error:", error);
      return null;
    } finally {
      pendingShipFetch.current.delete(identifier);
    }
  }, []);

  const loadCargoDetail = useCallback(async (identifier?: string | null) => {
    if (!identifier) return null;
    if (cargoDetailsRef.current[identifier]) {
      return cargoDetailsRef.current[identifier];
    }
    if (pendingCargoFetch.current.has(identifier)) {
      return cargoDetailsRef.current[identifier] ?? null;
    }
    pendingCargoFetch.current.add(identifier);
    try {
      const response = await fetch(`/api/cargo/${encodeURIComponent(identifier)}`);
      if (!response.ok) {
        return null;
      }
      const payload = await response.json();
      const detail: CargoItem | null = payload?.cargo ?? null;
      if (detail) {
        setCargoDetails((prev) => {
          const next = { ...prev };
          if (detail.id) next[detail.id] = detail;
          if (detail.mailId) next[detail.mailId] = detail;
          next[identifier] = detail;
          cargoDetailsRef.current = next;
          return next;
        });
      }
      return detail;
    } catch (error) {
      console.error("Cargo detail error:", error);
      return null;
    } finally {
      pendingCargoFetch.current.delete(identifier);
    }
  }, []);

  useEffect(() => {
    const shipIds = new Set<string>();
    const cargoIds = new Set<string>();
    items.forEach((row) => {
      const shipId = getShipIdentifier(row);
      if (shipId) shipIds.add(shipId);
      const cargoId = getCargoIdentifier(row);
      if (cargoId) cargoIds.add(cargoId);
    });
    shipIds.forEach((id) => {
      if (!shipDetailsRef.current[id]) {
        loadShipDetail(id);
      }
    });
    cargoIds.forEach((id) => {
      if (!cargoDetailsRef.current[id]) {
        loadCargoDetail(id);
      }
    });
  }, [items, loadShipDetail, loadCargoDetail]);

  useEffect(() => {
    if (!selectedCargo || !selectedShip) {
      setMatchDialogOpen(false);
    }
  }, [selectedCargo, selectedShip]);

  const handleRowSelect = useCallback(
    async (row: ParsingDataRow) => {
      const shipId = getShipIdentifier(row);
      const cargoId = getCargoIdentifier(row);
      const [ship, cargo] = await Promise.all([
        loadShipDetail(shipId),
        loadCargoDetail(cargoId),
      ]);
      if (ship) {
        setSelectedShip(ship);
      }
      if (cargo) {
        setSelectedCargo(cargo);
      }
    },
    [loadShipDetail, loadCargoDetail]
  );

  const filteredItems = useMemo(() => {
    let filtered = items;
    
    if (search.trim()) {
      const term = search.toLowerCase();
      filtered = items.filter((row) => {
        return (
          row.ship_name?.toLowerCase().includes(term) ||
          row.ship_id?.toString().includes(term) ||
          row.cargo_id?.toString().includes(term) ||
          row.overall_result?.toLowerCase().includes(term)
        );
      });
    }
    
    // Sort by score (highest first)
    return [...filtered].sort((a, b) => {
      const scoreA = deriveScore(a).scoreValue;
      const scoreB = deriveScore(b).scoreValue;
      return scoreB - scoreA; // Descending order (highest score first)
    });
  }, [items, search]);

  return (
    <TooltipProvider>
      <div className="flex h-screen w-full flex-col bg-background">
        <Navbar />
        <div className="flex-1 overflow-hidden">
          <div className="mx-auto flex h-full max-w-screen-2xl flex-col px-4 py-6 sm:px-6">
            <header className="mb-6 space-y-2">
              <p className="text-[11px] font-semibold uppercase tracking-[0.35em] text-muted-foreground/70">
                Intelligence
              </p>
              <div className="flex flex-wrap items-center gap-3">
                <h1 className="text-2xl font-semibold tracking-tight">
                  Match Results
                </h1>
                <StatusBadge variant="excellent" className="text-xs">
                  Parsingdata
                </StatusBadge>
              </div>
              <p className="text-sm text-muted-foreground">
                Eşleştirme mekanizmasının Supabase&apos;te tuttuğu tüm kayıtlar.
              </p>
            </header>

            <div className="mb-4 flex flex-wrap items-center gap-3">
              <div className="relative flex-1 min-w-[220px]">
                <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                <Input
                  value={search}
                  onChange={(event) => setSearch(event.target.value)}
                  placeholder="Ship, cargo veya sonuç ara..."
                  className="pl-9"
                />
              </div>
              <Button
                variant="outline"
                size="sm"
                onClick={() => fetchResults(1, false)}
                className="gap-2"
              >
                <RefreshCw className="h-4 w-4" />
                Yenile
              </Button>
            </div>

            <div className="flex-1 overflow-hidden rounded-2xl border border-border/70 bg-card/40">
              <div className="max-h-full overflow-auto">
                <table className="w-full min-w-[940px] text-sm">
                  <thead className="sticky top-0 bg-background/90 backdrop-blur">
                    <tr className="text-left text-[11px] uppercase tracking-[0.3em] text-muted-foreground">
                      <th className="px-4 py-3">Ship</th>
                      <th className="px-4 py-3">Cargo</th>
                      <th className="px-4 py-3">Result</th>
                      <th className="px-4 py-3">Matches</th>
                      <th className="px-4 py-3">Match Note</th>
                      <th className="px-4 py-3 text-right">Score</th>
                    </tr>
                  </thead>
                  <tbody>
                    <AnimatePresence initial={false}>
                      {filteredItems.map((row) => {
                        const { scoreValue, variant, label } =
                          deriveScore(row);
                        const shipId = getShipIdentifier(row);
                        const cargoId = getCargoIdentifier(row);
                        const shipDetail: ShipItem | null =
                          (shipId && shipDetailsRef.current[shipId]) || null;
                        const cargoDetail: CargoItem | null =
                          (cargoId && cargoDetailsRef.current[cargoId]) || null;
                        return (
                          <motion.tr
                            key={row.id}
                            initial={{ opacity: 0, y: 6 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: -6 }}
                            transition={{ duration: 0.15 }}
                            className="border-t border-border/60 text-[13px] cursor-pointer hover:bg-card/60"
                            onClick={() => handleRowSelect(row)}
                          >
                            <td className="px-4 py-4">
                              <div className="flex flex-col">
                                <span className="font-semibold">
                                  {shipDetail?.name ?? row.ship_name ?? "—"}
                                </span>
                                <span className="text-[12px] text-muted-foreground">
                                  ID: {shipId ?? "—"} ·{" "}
                                  {shipDetail?.type ?? row.ship_type ?? "—"}
                                </span>
                              </div>
                            </td>
                            <td className="px-4 py-4">
                              <div className="flex flex-col">
                                <span className="font-semibold">
                                  {cargoDetail?.name ?? cargoId ?? "—"}
                                </span>
                                <span className="text-[12px] text-muted-foreground">
                                  {cargoDetail
                                    ? `${cargoDetail.port ?? "—"} → ${
                                        cargoDetail.dischargePort ??
                                        cargoDetail.destination ??
                                        "—"
                                      }`
                                    : "Rota bilgisi yok"}
                                </span>
                              </div>
                            </td>
                            <td className="px-4 py-4">
                              <p className="font-medium">
                                {row.overall_result ?? "—"}
                              </p>
                              <p className="text-[12px] text-muted-foreground">
                                {row.missing_fields ?? "Eksik alan belirtilmedi"}
                              </p>
                            </td>
                            <td className="px-4 py-4">
                              <MatchFlags row={row} />
                            </td>
                            <td className="px-4 py-4 text-[12px] text-muted-foreground">
                              {row.notes ?? "—"}
                            </td>
                            <td className="px-4 py-4 text-right">
                              <StatusBadge variant={variant}>
                                {label} ({Math.round(scoreValue * 100)})
                              </StatusBadge>
                            </td>
                          </motion.tr>
                        );
                      })}
                    </AnimatePresence>
                  </tbody>
                </table>
                {loading && (
                  <div className="space-y-2 p-4">
                    {[...Array(3)].map((_, index) => (
                      <Skeleton key={index} className="h-12 w-full" />
                    ))}
                  </div>
                )}
                {!loading && filteredItems.length === 0 && (
                  <p className="p-6 text-center text-sm text-muted-foreground">
                    Gösterilecek eşleşme bulunamadı.
                  </p>
                )}
              </div>
            </div>

            {hasMore && (
              <div className="mt-4 flex justify-center">
                <Button
                  variant="outline"
                  disabled={loading}
                  onClick={() => fetchResults(page + 1, true)}
                >
                  Daha fazla yükle
                </Button>
              </div>
            )}
          </div>
        </div>
        <MobileDockNav hidden={Boolean(selectedCargo && selectedShip)} />
        {selectedCargo && selectedShip && (
          <AIAssistBar onMatchClick={() => setMatchDialogOpen(true)} />
        )}
        <MatchSummaryDialog
          open={matchDialogOpen}
          onOpenChange={setMatchDialogOpen}
          cargo={selectedCargo}
          ship={selectedShip}
        />
      </div>
    </TooltipProvider>
  );
}

function MatchFlags({ row }: { row: ParsingDataRow }) {
  const fields: Array<{ label: string; value: boolean | number | string | null }> =
    [
      { label: "Time", value: row.time_match },
      { label: "Geo", value: row.geo_match },
      { label: "Capacity", value: row.capacity_match },
    ];

  return (
    <div className="flex flex-wrap gap-2">
      {fields.map((field) => {
        const normalized = normalizeMatchValue(field.value);
        const active = normalized >= 0.7;
        const borderline = normalized >= 0.4 && normalized < 0.7;
        const stateClass = active
          ? "bg-emerald-500/15 text-emerald-400 border-emerald-500/40"
          : borderline
            ? "bg-amber-500/15 text-amber-300 border-amber-500/40"
            : "bg-rose-500/10 text-rose-300 border-rose-500/40";
        return (
          <span
            key={field.label}
            className={`inline-flex items-center rounded-full border px-3 py-1 text-[11px] font-medium ${stateClass}`}
          >
            {field.label}
          </span>
        );
      })}
    </div>
  );
}

function deriveScore(row: ParsingDataRow) {
  const baseScore =
    row.parsing_score ??
    row.calculated_score ??
    (normalizeMatchValue(row.capacity_match) * 0.35 +
      normalizeMatchValue(row.time_match) * 0.3 +
      normalizeMatchValue(row.geo_match) * 0.35);

  const scoreValue = Number.isFinite(baseScore) ? Number(baseScore) : 0;

  if (scoreValue >= 0.8) {
    return { scoreValue, variant: "excellent" as const, label: "Excellent" };
  }
  if (scoreValue >= 0.6) {
    return { scoreValue, variant: "good" as const, label: "Good" };
  }
  if (scoreValue >= 0.4) {
    return { scoreValue, variant: "medium" as const, label: "Medium" };
  }
  return { scoreValue, variant: "low" as const, label: "Low" };
}

function normalizeMatchValue(
  value: boolean | number | string | null | undefined
) {
  if (value === null || value === undefined) return 0;
  if (typeof value === "boolean") return value ? 1 : 0;
  if (typeof value === "number") {
    return clamp01(value);
  }
  const parsed = Number.parseFloat(value);
  return Number.isFinite(parsed) ? clamp01(parsed) : 0;
}

function clamp01(value: number) {
  if (Number.isNaN(value)) return 0;
  return Math.min(1, Math.max(0, value));
}

function getShipIdentifier(row: ParsingDataRow) {
  return row.ship_id ?? row.shipId ?? row.shipID ?? null;
}

function getCargoIdentifier(row: ParsingDataRow) {
  return row.cargo_id ?? row.cargoId ?? row.cargoID ?? null;
}

