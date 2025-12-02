"use client";

import { useState, useMemo, useEffect, useCallback } from "react";
import { Navbar } from "@/components/Navbar";
import { ResizablePanels } from "@/components/ResizablePanels";
import { CargoCard } from "@/components/CargoCard";
import { FleetCard } from "@/components/FleetCard";
import { QuickFilters } from "@/components/QuickFilters";
import { CargoAdvancedFilters } from "@/components/CargoAdvancedFilters";
import { FleetAdvancedFilters } from "@/components/FleetAdvancedFilters";
import { AIAssistBar } from "@/components/AIAssistBar";
import { LiveFeedBanner } from "@/components/LiveFeedBanner";
import { AnalyticsDrawer, AnalyticsPayload } from "@/components/AnalyticsDrawer";
import { MobileDockNav } from "@/components/MobileDockNav";
import { useCargo } from "@/lib/hooks/useCargo";
import { useShips } from "@/lib/hooks/useShips";
import { useMatches } from "@/lib/hooks/useMatches";
import { useRealtime } from "@/lib/hooks/useRealtime";
import { CargoItem, ShipItem, MatchItem } from "@/lib/types";
import { CargoFilters, ShipFilters } from "@/lib/types/filters";
import { CargoDetailDialog } from "@/components/CargoDetailDialog";
import { FleetDetailDialog } from "@/components/FleetDetailDialog";
import { MatchSummaryDialog } from "@/components/MatchSummaryDialog";
import { Search, SlidersHorizontal, ArrowDownUp } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { TooltipProvider } from "@/components/animate-ui/primitives/radix/tooltip";
import { Skeleton } from "@/components/ui/skeleton";
import { motion, AnimatePresence } from "motion/react";
import { gsap } from "gsap";
import { cn } from "@/lib/utils";

const connectionStatusMap: Record<"very-strong" | "strong" | "good" | "weak", "excellent" | "good" | "medium" | "low"> = {
  "very-strong": "excellent",
  strong: "good",
  good: "medium",
  weak: "low",
};

const matchToShipItem = (match: MatchItem): ShipItem => ({
  id: match.shipId,
  name: match.name,
  type: match.type,
  capacity: "N/A",
  status: connectionStatusMap[match.connection],
  location: "Unknown",
  estimatedARR: "N/A",
  connection: match.connection,
  tags: match.tags,
});

export default function TradingDesk() {
  const [cargoSearch, setCargoSearch] = useState("");
  const [fleetSearch, setFleetSearch] = useState("");
  const [selectedCargo, setSelectedCargo] = useState<CargoItem | null>(null);
  const [selectedShip, setSelectedShip] = useState<ShipItem | null>(null);
  const [cargoFilters, setCargoFilters] = useState<string[]>([]);
  const [fleetFilters, setFleetFilters] = useState<string[]>([]);
  const [cargoAdvancedFilters, setCargoAdvancedFilters] = useState<CargoFilters>({});
  const [fleetAdvancedFilters, setFleetAdvancedFilters] = useState<ShipFilters>({});
  const [cargoDetailOpen, setCargoDetailOpen] = useState(false);
  const [fleetDetailOpen, setFleetDetailOpen] = useState(false);
  const [cargoDetail, setCargoDetail] = useState<CargoItem | null>(null);
  const [fleetDetail, setFleetDetail] = useState<ShipItem | null>(null);
  const [matchOpen, setMatchOpen] = useState(false);
  const [analyticsOpen, setAnalyticsOpen] = useState(false);
  const [analyticsType, setAnalyticsType] = useState<"cargo" | "fleet">("cargo");
  const [mobileTab, setMobileTab] = useState<"cargo" | "fleet">("cargo");
  const [showMobileFilters, setShowMobileFilters] = useState(false);
  const [mobileSearchExpanded, setMobileSearchExpanded] = useState(false);
  const [cargoSortOrder, setCargoSortOrder] = useState<"desc" | "asc">("desc");
  const [fleetSortOrder, setFleetSortOrder] = useState<"desc" | "asc">("desc");

  // Combine search and advanced filters
  const cargoFilterObject = useMemo<CargoFilters>(() => ({
    search: cargoSearch || undefined,
    status: cargoFilters[0] || undefined,
    ...cargoAdvancedFilters,
  }), [cargoSearch, cargoFilters, cargoAdvancedFilters]);

  const fleetFilterObject = useMemo<ShipFilters>(() => ({
    search: fleetSearch || undefined,
    status: fleetFilters[0] || undefined,
    ...fleetAdvancedFilters,
  }), [fleetSearch, fleetFilters, fleetAdvancedFilters]);

  const {
    data: cargoData,
    loading: cargoLoading,
    hasMore: cargoHasMore,
    loadMore: loadMoreCargo,
    refresh: refreshCargo,
  } = useCargo(cargoFilterObject);

  const {
    data: shipData,
    loading: shipLoading,
    hasMore: shipHasMore,
    loadMore: loadMoreShips,
    refresh: refreshShips,
  } = useShips(fleetFilterObject);

  const {
    data: matchData,
    loading: matchLoading,
    hasMore: matchHasMore,
    loadMore: loadMoreMatches,
    refresh: refreshMatches,
  } = useMatches(selectedCargo?.id, fleetSearch);

  useRealtime(
    "cargodata",
    useCallback(() => {
      refreshCargo();
    }, [refreshCargo])
  );

  useRealtime(
    "shipdata",
    useCallback(() => {
      refreshShips();
    }, [refreshShips])
  );

  useRealtime(
    "parsingdata",
    useCallback(
      (payload: { new?: { cargo_id?: string } | null }) => {
        if (!selectedCargo) return;
        if (payload?.new?.cargo_id === selectedCargo.id) {
          refreshMatches();
        }
      },
      [refreshMatches, selectedCargo]
    ),
    selectedCargo ? `cargo_id=eq.${selectedCargo.id}` : undefined
  );

  const cargoDataUnique = useMemo(() => dedupeById(cargoData), [cargoData]);

  const filteredCargoData = useMemo(() => {
    if (cargoFilters.length === 0) return cargoDataUnique;
    const filterSet = new Set(cargoFilters);
    return cargoDataUnique.filter((item) => filterSet.has(item.status));
  }, [cargoDataUnique, cargoFilters]);

  const orderedCargoData = useMemo(
    () =>
      sortByUpcomingDate(filteredCargoData, (item) => {
        return item.laycanStart ?? item.laycanEnd ?? item.emailDate ?? null;
      }),
    [filteredCargoData]
  );

  function dedupeById<T extends { id: string }>(arr: T[]): T[] {
    const seen = new Set<string>();
    const out: T[] = [];
    for (const item of arr) {
      const key = String(item.id);
      if (seen.has(key)) continue;
      seen.add(key);
      out.push(item);
    }
    return out;
  }

  const matchShips = useMemo(
    () => dedupeById(matchData.map(matchToShipItem)),
    [matchData]
  );

  const shipDataUnique = useMemo(() => dedupeById(shipData), [shipData]);

  const baseFleetData = useMemo<ShipItem[]>(
    () => (selectedCargo && matchShips.length > 0 ? matchShips : shipDataUnique),
    [selectedCargo, matchShips, shipDataUnique]
  );

  const filteredFleetData = useMemo(() => {
    if (fleetFilters.length === 0) return baseFleetData;
    const filterSet = new Set(fleetFilters);
    return baseFleetData.filter((item) => filterSet.has(item.status));
  }, [baseFleetData, fleetFilters]);

  const orderedFleetData = useMemo(
    () =>
      sortByUpcomingDate(filteredFleetData, (item) => {
        return item.openDate ?? item.matchUpdatedAt ?? null;
      }),
    [filteredFleetData]
  );

  const mobileCargoList = useMemo(() => {
    const sorted = [...orderedCargoData];
    return cargoSortOrder === "desc" ? sorted : [...sorted].reverse();
  }, [orderedCargoData, cargoSortOrder]);

  const mobileFleetList = useMemo(() => {
    const sorted = [...orderedFleetData];
    return fleetSortOrder === "desc" ? sorted : [...sorted].reverse();
  }, [orderedFleetData, fleetSortOrder]);

  const cargoAnalytics = useMemo(
    () => buildCargoAnalytics(orderedCargoData),
    [orderedCargoData]
  );

  const fleetAnalytics = useMemo(
    () => buildFleetAnalytics(orderedFleetData),
    [orderedFleetData]
  );

  const fleetLoading = selectedCargo ? matchLoading : shipLoading;
  const fleetHasMore = selectedCargo ? matchHasMore : shipHasMore;
  const loadMoreFleet = selectedCargo ? loadMoreMatches : loadMoreShips;

  const mobileList = mobileTab === "cargo" ? mobileCargoList : mobileFleetList;
  const mobileLoading = mobileTab === "cargo" ? cargoLoading : fleetLoading;
  const mobileHasMore = mobileTab === "cargo" ? cargoHasMore : fleetHasMore;
  const mobileLoadMore = mobileTab === "cargo" ? loadMoreCargo : loadMoreFleet;
  const mobileFiltersActive =
    mobileTab === "cargo" ? cargoFilters.length > 0 : fleetFilters.length > 0;
  const mobileSortIndicator =
    mobileTab === "cargo"
      ? cargoSortOrder === "desc"
        ? "↓"
        : "↑"
      : fleetSortOrder === "desc"
        ? "↓"
        : "↑";

  const handleMobileResetFilters = () => {
    if (mobileTab === "cargo") {
      setCargoFilters([]);
    } else {
      setFleetFilters([]);
    }
  };

  const handleMobileSortToggle = () => {
    if (mobileTab === "cargo") {
      setCargoSortOrder((prev) => (prev === "desc" ? "asc" : "desc"));
    } else {
      setFleetSortOrder((prev) => (prev === "desc" ? "asc" : "desc"));
    }
  };

  const handleMobileSearchChange = (value: string) => {
    if (mobileTab === "cargo") {
      setCargoSearch(value);
    } else {
      setFleetSearch(value);
    }
  };

  // GSAP entry animation for cards when data changes
  useEffect(() => {
    const cards = document.querySelectorAll(".cargo-card, .fleet-card");
    gsap.fromTo(
      cards,
      { opacity: 0, y: 8, scale: 0.98 },
      {
        opacity: 1,
        y: 0,
        scale: 1,
        duration: 0.3,
        stagger: 0.03,
        ease: "power2.out",
        clearProps: "all",
      }
    );
  }, [orderedCargoData.length, orderedFleetData.length]);

  const handleCargoClick = (cargo: CargoItem) => {
    setSelectedCargo(cargo);
    // Reset ship selection when cargo changes to avoid mismatched pairs
    setSelectedShip(null);
  };

  const handleFleetClick = (fleet: ShipItem) => {
    setSelectedShip((prev) => (prev?.id === fleet.id ? null : fleet));
  };

  const cargoFilterOptions = [
    { label: "Excellent", value: "excellent" },
    { label: "Good", value: "good" },
    { label: "Medium", value: "medium" },
    { label: "Low", value: "low" },
  ];

  const fleetFilterOptions = [
    { label: "Excellent", value: "excellent" },
    { label: "Good", value: "good" },
    { label: "Medium", value: "medium" },
    { label: "Low", value: "low" },
  ];

  return (
    <TooltipProvider>
      <div className="flex h-screen w-full flex-col bg-background">
        {/* Desktop layout */}
        <div className="hidden h-full flex-col overflow-hidden lg:flex">
          <Navbar />
          <div className="flex-1 overflow-hidden">
            <ResizablePanels
              leftPanel={
                <div className="flex h-full flex-col bg-background">
                  <div className="flex h-14 items-center justify-between border-b border-neutral-800/50 px-6">
                    <h2 className="text-section-title">Cargo</h2>
                    <div className="flex items-center gap-2">
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => {
                          setAnalyticsType("cargo");
                          setAnalyticsOpen(true);
                        }}
                      >
                        View analytics
                      </Button>
                      {selectedCargo && (
                        <motion.button
                          initial={{ opacity: 0, x: -10 }}
                          animate={{ opacity: 1, x: 0 }}
                          onClick={() => setSelectedCargo(null)}
                          className="text-xs text-muted-foreground transition-colors hover:text-foreground"
                        >
                          Clear selection
                        </motion.button>
                      )}
                    </div>
                  </div>

                  <div className="border-b bg-card/30 px-6 py-3">
                    <QuickFilters
                      filters={cargoFilterOptions.map((opt) => ({
                        id: opt.value,
                        label: opt.label,
                      }))}
                      activeFilters={cargoFilters}
                      onFilterChange={setCargoFilters}
                    />
                  </div>

                  <div className="border-b bg-card/30 px-6 py-3">
                    <CargoAdvancedFilters
                      filters={cargoAdvancedFilters}
                      onFiltersChange={setCargoAdvancedFilters}
                      onApply={refreshCargo}
                    />
                  </div>

                  <div className="flex items-center gap-3 border-b bg-card/30 px-6 py-3">
                    <div className="relative flex-1">
                      <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                      <Input
                        placeholder="Search cargo..."
                        value={cargoSearch}
                        onChange={(e) => setCargoSearch(e.target.value)}
                        className="rounded-lg border-border bg-background/50 pl-9"
                      />
                    </div>
                  </div>

                  <div className="custom-scrollbar flex-1 overflow-y-auto p-5 pb-24">
                    <div className="grid auto-rows-max grid-cols-1 gap-2">
                      <AnimatePresence mode="popLayout">
                        {orderedCargoData.map((cargo, index) => (
                          <motion.div
                            key={cargo.id}
                            layout
                            initial={{ opacity: 0, scale: 0.9 }}
                            animate={{ opacity: 1, scale: 1 }}
                            exit={{ opacity: 0, scale: 0.9 }}
                            transition={{ duration: 0.2 }}
                            className="cargo-card"
                          >
                            <CargoCard
                              cargo={cargo}
                              onClick={handleCargoClick}
                              isSelected={selectedCargo?.id === cargo.id}
                              index={index}
                              variant="compact"
                              onDetail={(detail) => {
                                setCargoDetail(detail);
                                setCargoDetailOpen(true);
                              }}
                            />
                          </motion.div>
                        ))}
                      </AnimatePresence>
                    </div>
                    {cargoLoading && (
                      <div className="grid grid-cols-1 gap-2 p-5">
                        {[...Array(3)].map((_, i) => (
                          <Skeleton key={i} className="h-10 w-full rounded-lg" />
                        ))}
                      </div>
                    )}
                    {orderedCargoData.length === 0 && !cargoLoading && (
                      <div className="flex h-full items-center justify-center text-sm text-muted-foreground">
                        No cargo found
                      </div>
                    )}
                    {cargoHasMore && (
                      <div className="mt-4 flex justify-center">
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={loadMoreCargo}
                          disabled={cargoLoading}
                        >
                          Load more cargo
                        </Button>
                      </div>
                    )}
                  </div>
                </div>
              }
              rightPanel={
                <div className="flex h-full flex-col bg-background">
                  <div className="flex h-14 items-center justify-between border-b border-neutral-800/50 px-6">
                    <h2 className="text-section-title">Fleet</h2>
                    <div className="flex items-center gap-2">
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => {
                          setAnalyticsType("fleet");
                          setAnalyticsOpen(true);
                        }}
                      >
                        View analytics
                      </Button>
                      {selectedCargo && (
                        <motion.span
                          initial={{ opacity: 0 }}
                          animate={{ opacity: 1 }}
                          className="text-xs font-medium text-sea-green"
                        >
                          Matching: {selectedCargo.name}
                        </motion.span>
                      )}
                    </div>
                  </div>

                  <div className="border-b bg-card/30 px-6 py-3">
                    <QuickFilters
                      filters={fleetFilterOptions.map((opt) => ({
                        id: opt.value,
                        label: opt.label,
                      }))}
                      activeFilters={fleetFilters}
                      onFilterChange={setFleetFilters}
                    />
                  </div>

                  <div className="border-b bg-card/30 px-6 py-3">
                    <FleetAdvancedFilters
                      filters={fleetAdvancedFilters}
                      onFiltersChange={setFleetAdvancedFilters}
                      onApply={refreshShips}
                    />
                  </div>

                  <div className="flex items-center gap-3 border-b bg-card/30 px-6 py-3">
                    <div className="relative flex-1">
                      <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                      <Input
                        placeholder="Search fleet..."
                        value={fleetSearch}
                        onChange={(e) => setFleetSearch(e.target.value)}
                        className="rounded-lg border-border bg-background/50 pl-9"
                      />
                    </div>
                  </div>

                  <div className="custom-scrollbar flex-1 overflow-y-auto p-5 pb-24">
                    <div className="grid auto-rows-max grid-cols-1 gap-2">
                      <AnimatePresence mode="popLayout">
                        {orderedFleetData.map((fleet, index) => (
                          <motion.div
                            key={fleet.id}
                            layout
                            initial={{ opacity: 0, scale: 0.9 }}
                            animate={{ opacity: 1, scale: 1 }}
                            exit={{ opacity: 0, scale: 0.9 }}
                            transition={{ duration: 0.2 }}
                            className="fleet-card"
                          >
                            <FleetCard
                              fleet={fleet}
                              onClick={handleFleetClick}
                              isSelected={selectedShip?.id === fleet.id}
                              index={index}
                              variant="compact"
                              onDetail={(detail) => {
                                setFleetDetail(detail);
                                setFleetDetailOpen(true);
                              }}
                            />
                          </motion.div>
                        ))}
                      </AnimatePresence>
                    </div>
                    {fleetLoading && (
                      <div className="grid grid-cols-1 gap-2 p-5">
                        {[...Array(3)].map((_, i) => (
                          <Skeleton key={i} className="h-10 w-full rounded-lg" />
                        ))}
                      </div>
                    )}
                    {orderedFleetData.length === 0 && !fleetLoading && (
                      <div className="flex h-full items-center justify-center text-sm text-muted-foreground">
                        {selectedCargo
                          ? "No matching vessels found for selected cargo"
                          : "No fleet found"}
                      </div>
                    )}
                    {fleetHasMore && (
                      <div className="mt-4 flex justify-center">
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={loadMoreFleet}
                          disabled={fleetLoading}
                        >
                          Load more vessels
                        </Button>
                      </div>
                    )}
                  </div>
                </div>
              }
              defaultLeftWidth={50}
              minLeftWidth={25}
              minRightWidth={25}
            />
            <LiveFeedBanner
              items={[
                {
                  id: "1",
                  message: "New cargo available: Steel Products to Busan",
                  timestamp: "2 minutes ago",
                },
              ]}
            />
          </div>
        </div>

        {/* Mobile layout */}
        <div className="flex h-full flex-col overflow-hidden lg:hidden">
          <header className="border-b border-border px-5 py-3 text-center text-base font-semibold tracking-wide">
            Trading Desk
          </header>

          <div className="space-y-3 border-b border-border/70 bg-background/95 px-5 py-4">
            <div className="flex items-center gap-3">
              <div className="flex flex-1 gap-1 rounded-full bg-muted/70 p-1">
                {(["cargo", "fleet"] as const).map((tab) => (
                  <button
                    key={tab}
                    type="button"
                    className={cn(
                      "flex-1 rounded-full px-3 py-2 text-sm font-semibold transition",
                      mobileTab === tab
                        ? "bg-background text-foreground shadow"
                        : "text-muted-foreground"
                    )}
                    onClick={() => {
                      setMobileTab(tab);
                      setShowMobileFilters(false);
                    }}
                  >
                    {tab === "cargo" ? "Cargo" : "Fleet"}
                  </button>
                ))}
              </div>
            </div>
            {selectedCargo && mobileTab === "fleet" && (
              <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-muted-foreground/80">
                Matching: {selectedCargo.name}
              </p>
            )}
            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={handleMobileResetFilters}
                className={cn(
                  "flex items-center justify-center gap-2 rounded-2xl border px-3 py-2 text-sm font-semibold transition",
                  mobileFiltersActive
                    ? "border-primary/40 text-foreground"
                    : "border-border text-muted-foreground"
                )}
              >
                <span className="flex items-center gap-0.5">
                  <span className="h-2 w-2 rounded-full bg-emerald-400" />
                  <span className="h-2 w-2 rounded-full bg-yellow-300" />
                  <span className="h-2 w-2 rounded-full bg-rose-400" />
                </span>
                All
              </button>
              <button
                type="button"
                onClick={() => setShowMobileFilters((prev) => !prev)}
                className={cn(
                  "flex items-center justify-center gap-2 rounded-2xl border px-3 py-2 text-sm font-semibold transition",
                  showMobileFilters
                    ? "border-primary/40 text-foreground"
                    : "border-border text-muted-foreground"
                )}
              >
                <SlidersHorizontal className="h-4 w-4" />
                Filter
              </button>
              <button
                type="button"
                onClick={handleMobileSortToggle}
                className="flex items-center justify-center gap-2 rounded-2xl border border-border px-3 py-2 text-sm font-semibold text-muted-foreground transition hover:border-primary/40 hover:text-foreground"
              >
                <ArrowDownUp className="h-4 w-4" />
                Sort {mobileSortIndicator}
              </button>
              <button
                type="button"
                onClick={() => setMobileSearchExpanded((prev) => !prev)}
                className={cn(
                  "flex items-center justify-center gap-2 rounded-2xl border px-3 py-2 text-sm font-semibold transition",
                  mobileSearchExpanded
                    ? "border-primary/40 text-foreground"
                    : "border-border text-muted-foreground"
                )}
              >
                <Search className="h-4 w-4" />
                Search
              </button>
            </div>
          </div>

          {mobileSearchExpanded && (
            <div className="border-b border-border/70 bg-background/95 px-5 py-3">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                <Input
                  value={mobileTab === "cargo" ? cargoSearch : fleetSearch}
                  onChange={(event) => handleMobileSearchChange(event.target.value)}
                  placeholder={`Search ${mobileTab}...`}
                  className="rounded-xl border-border bg-card/40 pl-9"
                />
              </div>
            </div>
          )}

          {showMobileFilters && (
            <div className="border-b border-border/70 bg-card/40 px-5 py-4">
              <div className="rounded-2xl border border-border/60 bg-background/80 p-4">
                {mobileTab === "cargo" ? (
                  <CargoAdvancedFilters
                    filters={cargoAdvancedFilters}
                    onFiltersChange={setCargoAdvancedFilters}
                    onApply={() => {
                      refreshCargo();
                      setShowMobileFilters(false);
                    }}
                  />
                ) : (
                  <FleetAdvancedFilters
                    filters={fleetAdvancedFilters}
                    onFiltersChange={setFleetAdvancedFilters}
                    onApply={() => {
                      refreshShips();
                      setShowMobileFilters(false);
                    }}
                  />
                )}
              </div>
            </div>
          )}

          <div className="flex-1 space-y-3 overflow-y-auto px-4 pb-16 pt-4">
            {mobileTab === "cargo"
              ? mobileCargoList.map((cargo, index) => (
                  <CargoCard
                    key={cargo.id}
                    cargo={cargo}
                    variant="mobile"
                    onClick={handleCargoClick}
                    isSelected={selectedCargo?.id === cargo.id}
                    index={index}
                    onDetail={(detail) => {
                      setCargoDetail(detail);
                      setCargoDetailOpen(true);
                    }}
                  />
                ))
              : mobileFleetList.map((fleet, index) => (
                  <FleetCard
                    key={fleet.id}
                    fleet={fleet}
                    variant="mobile"
                    onClick={handleFleetClick}
                    isSelected={selectedShip?.id === fleet.id}
                    index={index}
                    onDetail={(detail) => {
                      setFleetDetail(detail);
                      setFleetDetailOpen(true);
                    }}
                  />
                ))}
            {mobileLoading && (
              <div className="space-y-2">
                {[...Array(3)].map((_, i) => (
                  <Skeleton key={i} className="h-28 w-full rounded-2xl" />
                ))}
              </div>
            )}
            {mobileList.length === 0 && !mobileLoading && (
              <div className="flex h-full items-center justify-center text-sm text-muted-foreground">
                No {mobileTab} records found
              </div>
            )}
            {mobileHasMore && (
              <div className="flex justify-center pt-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={mobileLoadMore}
                  disabled={mobileLoading}
                >
                  Load more
                </Button>
              </div>
            )}
          </div>

          <MobileDockNav hidden={Boolean(selectedCargo && selectedShip)} />
        </div>

        {selectedCargo && selectedShip && (
          <AIAssistBar onMatchClick={() => setMatchOpen(true)} />
        )}

        <CargoDetailDialog
          cargo={cargoDetail}
          open={cargoDetailOpen}
          onOpenChange={setCargoDetailOpen}
        />
        <FleetDetailDialog
          fleet={fleetDetail}
          open={fleetDetailOpen}
          onOpenChange={setFleetDetailOpen}
        />
        <MatchSummaryDialog
          open={matchOpen}
          onOpenChange={setMatchOpen}
          cargo={selectedCargo}
          ship={selectedShip}
        />
        <AnalyticsDrawer
          open={analyticsOpen}
          onOpenChange={setAnalyticsOpen}
          type={analyticsType}
          data={analyticsType === "cargo" ? cargoAnalytics : fleetAnalytics}
        />
      </div>
    </TooltipProvider>
  );
}

type HistogramRange = { label: string; min?: number; max?: number };

const cargoQuantityRanges: HistogramRange[] = [
  { label: "<10k MT", max: 10000 },
  { label: "10k – 30k MT", min: 10000, max: 30000 },
  { label: "30k – 50k MT", min: 30000, max: 50000 },
  { label: "50k+ MT", min: 50000 },
];

const fleetDWTRanges: HistogramRange[] = [
  { label: "<20k MT", max: 20000 },
  { label: "20k – 40k MT", min: 20000, max: 40000 },
  { label: "40k – 60k MT", min: 40000, max: 60000 },
  { label: "60k+ MT", min: 60000 },
];

function buildCargoAnalytics(rows: CargoItem[]): AnalyticsPayload | null {
  if (!rows.length) return null;

  const quantityValues = rows
    .map((row) => row.quantityMT ?? parseNumericValue(row.weight))
    .filter((value): value is number => typeof value === "number");

  const quantityMetrics = createHistogram(
    quantityValues,
    cargoQuantityRanges,
    quantityValues.length
  );

  const routeCounts = new Map<string, number>();
  rows.forEach((row) => {
    const origin = row.port ?? "Unknown POL";
    const destination =
      row.dischargePort ?? row.destination ?? "Unknown POD";
    const key = `${origin} → ${destination}`;
    routeCounts.set(key, (routeCounts.get(key) ?? 0) + 1);
  });
  const routeMetrics = buildTopMetrics(routeCounts, rows.length);

  const laycanCounts = new Map<string, number>();
  rows.forEach((row) => {
    const bucket = formatDateBucket(row.laycanStart ?? row.laycanEnd);
    if (!bucket) return;
    laycanCounts.set(bucket, (laycanCounts.get(bucket) ?? 0) + 1);
  });
  const laycanBase = Array.from(laycanCounts.values()).reduce(
    (sum, value) => sum + value,
    0
  );
  const laycanMetrics = buildTopMetrics(laycanCounts, laycanBase || rows.length);

  return {
    title: "Cargo Column Insights",
    description: `Synthesized from ${rows.length} cargo rows.`,
    sections: [
      {
        title: "Quantity Overview",
        helper: "MT buckets for current list",
        metrics: quantityMetrics,
      },
      {
        title: "Route Overview",
        helper: "Top 5 POL → POD pairs",
        metrics: routeMetrics,
      },
      {
        title: "Laycan Spread",
        helper: "Upcoming laycan clusters",
        metrics: laycanMetrics,
      },
    ],
  };
}

function buildFleetAnalytics(rows: ShipItem[]): AnalyticsPayload | null {
  if (!rows.length) return null;

  const dwtValues = rows
    .map((row) => row.dwt ?? parseNumericValue(row.capacity))
    .filter((value): value is number => typeof value === "number");

  const dwtMetrics = createHistogram(dwtValues, fleetDWTRanges, dwtValues.length);

  const areaCounts = new Map<string, number>();
  rows.forEach((row) => {
    const key = row.location?.trim() || "Unknown area";
    areaCounts.set(key, (areaCounts.get(key) ?? 0) + 1);
  });
  const areaMetrics = buildTopMetrics(areaCounts, rows.length);

  const openDateCounts = new Map<string, number>();
  rows.forEach((row) => {
    const bucket = formatDateBucket(row.openDate);
    if (!bucket) return;
    openDateCounts.set(bucket, (openDateCounts.get(bucket) ?? 0) + 1);
  });
  const openBase = Array.from(openDateCounts.values()).reduce(
    (sum, value) => sum + value,
    0
  );
  const openMetrics = buildTopMetrics(openDateCounts, openBase || rows.length);

  return {
    title: "Fleet Column Insights",
    description: `Synthesized from ${rows.length} vessel rows.`,
    sections: [
      {
        title: "DWT Histogram",
        helper: "Capacity buckets for active vessels",
        metrics: dwtMetrics,
      },
      {
        title: "Open Areas Distribution",
        helper: "Top clusters of declared positions",
        metrics: areaMetrics,
      },
      {
        title: "Open Date Cluster",
        helper: "Near-term opening dates",
        metrics: openMetrics,
      },
    ],
  };
}

function createHistogram(
  values: number[],
  ranges: HistogramRange[],
  base: number
) {
  const safeBase = base || 1;
  return ranges.map((range) => {
    const count = values.filter((value) => {
      if (range.min !== undefined && value < range.min) return false;
      if (range.max !== undefined && value >= range.max) return false;
      return true;
    }).length;
    return {
      label: range.label,
      value: count,
      percentage: Math.round((count / safeBase) * 100),
    };
  });
}

function buildTopMetrics(
  counts: Map<string, number>,
  base: number,
  limit = 5
) {
  const safeBase = base || 1;
  return Array.from(counts.entries())
    .sort((a, b) => b[1] - a[1])
    .slice(0, limit)
    .map(([label, value]) => ({
      label,
      value,
      percentage: Math.round((value / safeBase) * 100),
    }));
}

function parseNumericValue(value?: string | number | null): number | null {
  if (value === null || value === undefined) return null;
  if (typeof value === "number") {
    return Number.isFinite(value) ? value : null;
  }
  const normalized = value.toString().trim().toLowerCase();
  if (!normalized) return null;
  let multiplier = 1;
  if (normalized.includes("k")) multiplier = 1000;
  if (normalized.includes("m")) multiplier = 1_000_000;
  const numeric = parseFloat(normalized.replace(/[^0-9.]/g, ""));
  if (!Number.isFinite(numeric)) return null;
  return numeric * multiplier;
}

function formatDateBucket(value?: string | null) {
  if (!value) return null;
  const date = new Date(value);
  if (isNaN(date.getTime())) return null;
  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
  }).format(date);
}

function sortByUpcomingDate<T>(
  items: T[],
  getDate: (item: T) => string | null | undefined
) {
  return [...items].sort((a, b) => {
    const weightA = getDateWeight(getDate(a));
    const weightB = getDateWeight(getDate(b));
    return weightA - weightB;
  });
}

function getDateWeight(rawDate?: string | null) {
  if (!rawDate) {
    return Number.POSITIVE_INFINITY;
  }
  const value = new Date(rawDate).getTime();
  if (!Number.isFinite(value)) {
    return Number.POSITIVE_INFINITY;
  }
  const now = Date.now();
  const diff = value - now;
  return diff >= 0 ? diff : Math.abs(diff) + 365 * 24 * 60 * 60 * 1000;
}

