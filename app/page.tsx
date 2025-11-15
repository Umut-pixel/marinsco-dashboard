"use client";

import { useState, useMemo, useEffect, useCallback } from "react";
import { Sidebar } from "@/components/Sidebar";
import { ResizablePanels } from "@/components/ResizablePanels";
import { CargoCard } from "@/components/CargoCard";
import { FleetCard } from "@/components/FleetCard";
import { QuickFilters } from "@/components/QuickFilters";
import { AIAssistBar } from "@/components/AIAssistBar";
import { LiveFeedBanner } from "@/components/LiveFeedBanner";
import { useCargo } from "@/lib/hooks/useCargo";
import { useShips } from "@/lib/hooks/useShips";
import { useMatches } from "@/lib/hooks/useMatches";
import { useRealtime } from "@/lib/hooks/useRealtime";
import { CargoItem, ShipItem, MatchItem } from "@/lib/types/database";
import { CargoDetailDialog } from "@/components/CargoDetailDialog";
import { FleetDetailDialog } from "@/components/FleetDetailDialog";
import { Info, ChevronDown, Settings, Download, Upload, Search } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ThemeToggler } from "@/components/theme-toggler";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { TooltipProvider, Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { motion, AnimatePresence } from "motion/react";
import { gsap } from "gsap";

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
  const [cargoFilters, setCargoFilters] = useState<string[]>([]);
  const [fleetFilters, setFleetFilters] = useState<string[]>([]);
  const [cargoDetailOpen, setCargoDetailOpen] = useState(false);
  const [fleetDetailOpen, setFleetDetailOpen] = useState(false);
  const [cargoDetail, setCargoDetail] = useState<CargoItem | null>(null);
  const [fleetDetail, setFleetDetail] = useState<ShipItem | null>(null);

  const {
    data: cargoData,
    loading: cargoLoading,
    hasMore: cargoHasMore,
    loadMore: loadMoreCargo,
    refresh: refreshCargo,
  } = useCargo(cargoSearch, cargoFilters[0]);

  const {
    data: shipData,
    loading: shipLoading,
    hasMore: shipHasMore,
    loadMore: loadMoreShips,
    refresh: refreshShips,
  } = useShips(fleetSearch, fleetFilters[0]);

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

  const fleetLoading = selectedCargo ? matchLoading : shipLoading;
  const fleetHasMore = selectedCargo ? matchHasMore : shipHasMore;
  const loadMoreFleet = selectedCargo ? loadMoreMatches : loadMoreShips;

  // GSAP entry animation for cards when data changes
  useEffect(() => {
    const cards = document.querySelectorAll(".cargo-card, .fleet-card");
    gsap.fromTo(
      cards,
      { opacity: 0, y: 20 },
      {
        opacity: 1,
        y: 0,
        duration: 0.4,
        stagger: 0.05,
        ease: "power2.out",
      }
    );
  }, [filteredCargoData.length, filteredFleetData.length]);

  const handleCargoClick = (cargo: CargoItem) => {
    setSelectedCargo(cargo);
  };

  const handleFleetClick = (fleet: ShipItem) => {
    // Single click could be used for other actions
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
      <div className="flex h-screen w-full overflow-hidden">
        <Sidebar />

        <div className="flex flex-1 flex-col overflow-hidden bg-background">
          {/* Header */}
          <div className="flex h-14 items-center justify-between border-b px-6 bg-card/50 backdrop-blur-sm shrink-0">
            <div className="flex items-center gap-4">
              <h1 className="flex items-center gap-2 text-[18px] font-semibold">
                Marinsco Trading Desk
                <Tooltip>
                  <TooltipTrigger asChild>
                    <Info className="h-4 w-4 text-muted-foreground cursor-help" />
                  </TooltipTrigger>
                  <TooltipContent>Maritime Trading Analytics Dashboard</TooltipContent>
                </Tooltip>
              </h1>
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="ghost" size="sm" className="gap-2">
                    All views
                    <ChevronDown className="h-4 w-4" />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="start">
                  <DropdownMenuLabel>Views</DropdownMenuLabel>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem>All views</DropdownMenuItem>
                  <DropdownMenuItem>Cargo view</DropdownMenuItem>
                  <DropdownMenuItem>Fleet view</DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </div>

            <div className="flex items-center gap-2">
              <Tooltip>
                <TooltipTrigger asChild>
                  <Button variant="ghost" size="sm" className="gap-2">
                    <Settings className="h-4 w-4" />
                    View settings
                  </Button>
                </TooltipTrigger>
                <TooltipContent>View Settings</TooltipContent>
              </Tooltip>
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="ghost" size="sm" className="gap-2">
                    <Download className="h-4 w-4" />
                    Import / Export
                    <ChevronDown className="h-4 w-4" />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end">
                  <DropdownMenuLabel>Import / Export</DropdownMenuLabel>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem>
                    <Upload className="mr-2 h-4 w-4" />
                    Import CSV
                  </DropdownMenuItem>
                  <DropdownMenuItem>
                    <Download className="mr-2 h-4 w-4" />
                    Export CSV
                  </DropdownMenuItem>
                  <DropdownMenuItem>
                    <Download className="mr-2 h-4 w-4" />
                    Export Excel
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
              <ThemeToggler />
              <div className="flex -space-x-2">
                <div className="flex h-8 w-8 items-center justify-center rounded-full border-2 border-background bg-primary text-primary-foreground text-xs font-medium">
                  JD
                </div>
                <div className="flex h-8 w-8 items-center justify-center rounded-full border-2 border-background bg-secondary text-secondary-foreground text-xs font-medium">
                  SM
                </div>
                <div className="flex h-8 w-8 items-center justify-center rounded-full border-2 border-background bg-muted text-muted-foreground text-xs font-medium">
                  +2
                </div>
              </div>
            </div>
          </div>


          {/* AI Assist Bar - Fixed bottom */}
          <AIAssistBar />

          {/* Main Content - Resizable Panels */}
          <ResizablePanels
            leftPanel={
              <div className="flex h-full flex-col bg-background">
                {/* Cargo Header */}
                <div className="flex h-12 items-center border-b px-6 shrink-0 bg-card/50 backdrop-blur-sm">
                  <h2 className="text-sm font-semibold tracking-wide">Cargo</h2>
                  {selectedCargo && (
                    <motion.button
                      initial={{ opacity: 0, x: -10 }}
                      animate={{ opacity: 1, x: 0 }}
                      onClick={() => setSelectedCargo(null)}
                      className="ml-auto text-xs text-muted-foreground hover:text-foreground transition-colors"
                    >
                      Clear selection
                    </motion.button>
                  )}
                </div>

                {/* Quick Filters */}
                <div className="px-6 py-3 border-b shrink-0 bg-card/30">
                  <QuickFilters
                    filters={cargoFilterOptions.map((opt) => ({
                      id: opt.value,
                      label: opt.label,
                    }))}
                    activeFilters={cargoFilters}
                    onFilterChange={setCargoFilters}
                  />
                </div>

                {/* Search Bar */}
                <div className="flex items-center gap-3 px-6 py-3 border-b shrink-0 bg-card/30">
                  <div className="relative flex-1">
                    <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                    <Input
                      placeholder="Search cargo..."
                      value={cargoSearch}
                      onChange={(e) => setCargoSearch(e.target.value)}
                      className="pl-9 rounded-lg bg-background/50 border-border"
                    />
                  </div>
                </div>

                {/* Cargo Cards Grid */}
                <div className="flex-1 min-h-0 overflow-y-auto p-5 pb-24">
                  <div className="grid grid-cols-1 gap-[20px] auto-rows-max">
                    <AnimatePresence mode="popLayout">
                      {filteredCargoData.map((cargo, index) => (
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
                    <div className="py-4 text-xs text-muted-foreground">
                      Loading cargo...
                    </div>
                  )}
                  {filteredCargoData.length === 0 && !cargoLoading && (
                    <div className="flex items-center justify-center h-full text-sm text-muted-foreground">
                      No cargo found
                    </div>
                  )}
                  {cargoHasMore && (
                    <div className="flex justify-center mt-4">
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
                {/* Fleet Header */}
                <div className="flex h-12 items-center border-b px-6 shrink-0 bg-card/50 backdrop-blur-sm">
                  <h2 className="text-sm font-semibold tracking-wide">Fleet</h2>
                  {selectedCargo && (
                    <motion.span
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      className="ml-auto text-xs text-sea-green font-medium"
                    >
                      Matching: {selectedCargo.name}
                    </motion.span>
                  )}
                </div>

                {/* Quick Filters */}
                <div className="px-6 py-3 border-b shrink-0 bg-card/30">
                  <QuickFilters
                    filters={fleetFilterOptions.map((opt) => ({
                      id: opt.value,
                      label: opt.label,
                    }))}
                    activeFilters={fleetFilters}
                    onFilterChange={setFleetFilters}
                  />
                </div>

                {/* Search Bar */}
                <div className="flex items-center gap-3 px-6 py-3 border-b shrink-0 bg-card/30">
                  <div className="relative flex-1">
                    <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                    <Input
                      placeholder="Search fleet..."
                      value={fleetSearch}
                      onChange={(e) => setFleetSearch(e.target.value)}
                      className="pl-9 rounded-lg bg-background/50 border-border"
                    />
                  </div>
                </div>

                {/* Fleet Cards Grid */}
                <div className="flex-1 min-h-0 overflow-y-auto p-5 pb-24">
                  <div className="grid grid-cols-1 gap-[20px] auto-rows-max">
                    <AnimatePresence mode="popLayout">
                      {filteredFleetData.map((fleet, index) => (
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
                            index={index}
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
                    <div className="py-4 text-xs text-muted-foreground">
                      {selectedCargo ? "Loading matches..." : "Loading vessels..."}
                    </div>
                  )}
                  {filteredFleetData.length === 0 && !fleetLoading && (
                    <div className="flex items-center justify-center h-full text-sm text-muted-foreground">
                      {selectedCargo
                        ? "No matching vessels found for selected cargo"
                        : "No fleet found"}
                    </div>
                  )}
                  {fleetHasMore && (
                    <div className="flex justify-center mt-4">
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

          {/* Live Feed Banner */}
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
      </div>
    </TooltipProvider>
  );
}
