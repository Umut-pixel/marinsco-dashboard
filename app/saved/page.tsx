"use client";

import { useState, useEffect, useMemo } from "react";
import { Navbar } from "@/components/Navbar";
import { CargoItem, ShipItem, SavedItem } from "@/lib/types";
import { CargoDetailDialog } from "@/components/CargoDetailDialog";
import { FleetDetailDialog } from "@/components/FleetDetailDialog";
import { BookmarkIcon } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import { TooltipProvider } from "@/components/animate-ui/primitives/radix/tooltip";
import { StatusBadge } from "@/components/StatusBadge";
import { Button } from "@/components/ui/button";
import { MobileDockNav } from "@/components/MobileDockNav";

export default function SavedPage() {
  const [savedCargo, setSavedCargo] = useState<CargoItem[]>([]);
  const [savedShips, setSavedShips] = useState<ShipItem[]>([]);
  const [savedItems, setSavedItems] = useState<SavedItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [cargoDetail, setCargoDetail] = useState<CargoItem | null>(null);
  const [cargoDetailOpen, setCargoDetailOpen] = useState(false);
  const [fleetDetail, setFleetDetail] = useState<ShipItem | null>(null);
  const [fleetDetailOpen, setFleetDetailOpen] = useState(false);

  useEffect(() => {
    fetchSavedItems();
  }, []);

  const fetchSavedItems = async () => {
    try {
      setLoading(true);
      
      // Fetch saved items
      console.log('Fetching saved items from /api/saved...');
      const savedResponse = await fetch("/api/saved");
      
      console.log('Response status:', savedResponse.status);
      console.log('Response ok:', savedResponse.ok);
      
      if (!savedResponse.ok) {
        const errorText = await savedResponse.text();
        console.error('Failed to fetch saved items:', savedResponse.status, errorText);
        return;
      }

      const savedData = await savedResponse.json();
      console.log('Raw saved data:', savedData);
      console.log('Type of savedData:', typeof savedData);
      console.log('Is savedData an array?', Array.isArray(savedData));

      // Check if there's an error property
      if (savedData && typeof savedData === 'object' && 'error' in savedData) {
        console.error('API returned error:', savedData.error);
        return;
      }

      // Check if savedData is an array
      if (!Array.isArray(savedData)) {
        console.error('Saved data is not an array. Type:', typeof savedData, 'Value:', savedData);
        return;
      }

      console.log('Number of saved items:', savedData.length);
      setSavedItems(savedData);

      // Extract cargo and ship identifiers from saved data
      // Prefer cargo_identifier/ship_identifier (MailID format), fallback to cargo_id/ship_id
      const cargoIds = savedData
        .filter((item: SavedItem) => item.cargo_identifier || item.cargo_id)
        .map((item: SavedItem) => item.cargo_identifier || item.cargo_id!)
        .filter(Boolean);
      const shipIds = savedData
        .filter((item: SavedItem) => item.ship_identifier || item.ship_id)
        .map((item: SavedItem) => item.ship_identifier || item.ship_id!)
        .filter(Boolean);

      console.log('Saved Cargo IDs (from Supabase):', cargoIds);
      console.log('Saved Ship IDs (from Supabase):', shipIds);

      if (cargoIds.length > 0) {
        const cargoPromises = Array.from(new Set(cargoIds)).map(async (id) => {
          try {
            const encodedId = encodeURIComponent(id);
            const res = await fetch(`/api/cargo/${encodedId}`);
            if (res.ok) {
              const data = await res.json();
              return data.cargo;
            } else {
              console.error(`Failed to fetch cargo ${id}: ${res.status}`);
            }
          } catch (err) {
            console.error(`Error fetching cargo ${id}:`, err);
          }
          return null;
        });
        const fetchedCargo = await Promise.all(cargoPromises);
        setSavedCargo(fetchedCargo.filter(Boolean) as CargoItem[]);
      } else {
        setSavedCargo([]);
      }

      // Fetch ship details individually
      if (shipIds.length > 0) {
        const shipPromises = Array.from(new Set(shipIds)).map(async (id) => {
          try {
            const encodedId = encodeURIComponent(id);
            const res = await fetch(`/api/ships/${encodedId}`);
            if (res.ok) {
              const data = await res.json();
              return data.ship;
            } else {
              console.error(`Failed to fetch ship ${id}: ${res.status}`);
            }
          } catch (err) {
            console.error(`Error fetching ship ${id}:`, err);
          }
          return null;
        });
        const fetchedShips = await Promise.all(shipPromises);
        setSavedShips(fetchedShips.filter(Boolean) as ShipItem[]);
      } else {
        setSavedShips([]);
      }
    } catch (error) {
      console.error("Error fetching saved items:", error);
    } finally {
      setLoading(false);
    }
  };

  const cargoEntries = useMemo(
    () => savedItems.filter((item) => item.cargo_id || item.cargo_identifier),
    [savedItems]
  );

  const shipEntries = useMemo(
    () => savedItems.filter((item) => item.ship_id || item.ship_identifier),
    [savedItems]
  );

  const cargoDetailMap = useMemo(() => {
    const map = new Map<string, CargoItem>();
    savedCargo.forEach((cargo) => {
      if (cargo.id) map.set(cargo.id, cargo);
      if (cargo.mailId) map.set(cargo.mailId, cargo);
      // Also map by the compound identifier format
      const compoundId = cargo.mailId || cargo.id;
      if (compoundId) map.set(compoundId, cargo);
    });
    return map;
  }, [savedCargo]);

  const shipDetailMap = useMemo(() => {
    const map = new Map<string, ShipItem>();
    savedShips.forEach((ship) => {
      if (ship.id) map.set(ship.id, ship);
      if (ship.mailId) map.set(ship.mailId, ship);
      // Also map by the compound identifier format
      const compoundId = ship.mailId || ship.id;
      if (compoundId) map.set(compoundId, ship);
    });
    return map;
  }, [savedShips]);

  const handleInspectCargo = async (identifier?: string | null) => {
    if (!identifier) return;
    const cached = cargoDetailMap.get(identifier) ?? null;
    if (cached) {
      setCargoDetail(cached);
      setCargoDetailOpen(true);
      return;
    }
    try {
      const encodedId = encodeURIComponent(identifier);
      const res = await fetch(`/api/cargo/${encodedId}`);
      if (res.ok) {
        const data = await res.json();
        if (data?.cargo) {
          setCargoDetail(data.cargo);
          setCargoDetailOpen(true);
        }
      }
    } catch (error) {
      console.error("Error loading cargo detail:", error);
    }
  };

  const handleInspectShip = async (identifier?: string | null) => {
    if (!identifier) return;
    const cached = shipDetailMap.get(identifier) ?? null;
    if (cached) {
      setFleetDetail(cached);
      setFleetDetailOpen(true);
      return;
    }
    try {
      const encodedId = encodeURIComponent(identifier);
      const res = await fetch(`/api/ships/${encodedId}`);
      if (res.ok) {
        const data = await res.json();
        if (data?.ship) {
          setFleetDetail(data.ship);
          setFleetDetailOpen(true);
        }
      }
    } catch (error) {
      console.error("Error loading ship detail:", error);
    }
  };

  const isEmpty = savedItems.length === 0;

  return (
    <TooltipProvider>
      <div className="flex h-screen w-full flex-col overflow-hidden bg-background">
        <Navbar />

        <div className="flex-1 overflow-hidden">
          <div className="h-full max-w-screen-2xl mx-auto px-6 py-8">
            {/* Header */}
            <div className="mb-8">
              <div className="flex items-center gap-3 mb-2">
                <BookmarkIcon className="h-6 w-6 text-sea-green" />
                <h1 className="text-page-title">Kaydedilenler</h1>
              </div>
              <p className="text-sm text-muted-foreground">
                Kaydedilmiş cargo ve gemi listeleri
              </p>
            </div>

            {loading ? (
              <div className="space-y-4">
                {[...Array(3)].map((_, index) => (
                  <Skeleton key={index} className="h-32 w-full rounded-2xl" />
                ))}
              </div>
            ) : isEmpty ? (
              <div className="flex h-[60vh] flex-col items-center justify-center text-center">
                <BookmarkIcon className="mb-4 h-16 w-16 text-muted-foreground/30" />
                <h2 className="mb-2 text-2xl font-semibold">
                  Burası boş görünüyor...
                </h2>
                <p className="max-w-md text-muted-foreground">
                  Henüz kaydedilmiş cargo veya gemi yok. Ana sayfadan bookmark
                  ikonuna tıklayarak favori öğelerinizi kaydedin.
                </p>
              </div>
            ) : (
              <div className="space-y-6">
                <SavedCargoTable
                  title={`Cargo Entries (${cargoEntries.length})`}
                  subtitle="Dashboard kolonlarıyla aynı alanlar gösterilir"
                  rows={cargoEntries}
                  detailMap={cargoDetailMap}
                  onRefresh={fetchSavedItems}
                  onInspectCargo={handleInspectCargo}
                />
                <SavedShipTable
                  title={`Ship Entries (${shipEntries.length})`}
                  subtitle="Fleet kolonları ile uyumlu görünüm"
                  rows={shipEntries}
                  detailMap={shipDetailMap}
                  onRefresh={fetchSavedItems}
                  onInspectShip={handleInspectShip}
                />
              </div>
            )}
          </div>
        </div>

        <MobileDockNav />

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

interface SavedCargoTableProps {
  title: string;
  subtitle: string;
  rows: SavedItem[];
  detailMap: Map<string, CargoItem>;
  onInspectCargo: (identifier?: string | null) => void;
  onRefresh: () => void;
}

interface SavedShipTableProps {
  title: string;
  subtitle: string;
  rows: SavedItem[];
  detailMap: Map<string, ShipItem>;
  onInspectShip: (identifier?: string | null) => void;
  onRefresh: () => void;
}

function SavedCargoTable({
  title,
  subtitle,
  rows,
  detailMap,
  onInspectCargo,
  onRefresh,
}: SavedCargoTableProps) {
  const sortedRows = [...rows].sort((a, b) => {
    const aDate = a.matched_at ? new Date(a.matched_at).getTime() : 0;
    const bDate = b.matched_at ? new Date(b.matched_at).getTime() : 0;
    return bDate - aDate;
  });

  return (
    <section className="rounded-2xl border border-border/60 bg-card/40 p-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-semibold">{title}</h2>
          <p className="text-sm text-muted-foreground">{subtitle}</p>
        </div>
        <Button variant="outline" size="sm" onClick={onRefresh}>
          Yenile
        </Button>
      </div>
      <div className="mt-4 overflow-x-auto rounded-xl border border-border/50 bg-background/40">
        <table className="w-full min-w-[820px] text-sm">
          <thead className="bg-muted/30 text-[11px] uppercase tracking-[0.3em] text-muted-foreground">
            <tr>
              <th className="px-4 py-3 text-left">ID</th>
              <th className="px-4 py-3 text-left">Cargo</th>
              <th className="px-4 py-3 text-left">Route</th>
              <th className="px-4 py-3 text-left">Laycan</th>
              <th className="px-4 py-3 text-left">Status</th>
              <th className="px-4 py-3 text-left">Actions</th>
            </tr>
          </thead>
          <tbody>
            {sortedRows.map((item) => {
              const identifier = item.cargo_identifier ?? item.cargo_id ?? "";
              const detail = identifier ? detailMap.get(identifier) : undefined;
              const route = detail
                ? `${detail.port ?? "—"} → ${
                    detail.dischargePort ?? detail.destination ?? "—"
                  }`
                : "—";
              const laycan = formatLaycan(detail?.laycanStart, detail?.laycanEnd);
              const status = detail?.status ?? item.status ?? "—";
              return (
                <tr
                  key={`${item.id ?? ""}-${identifier}`}
                  className="border-t border-border/50"
                >
                  <td className="px-4 py-3 text-xs text-muted-foreground">
                    <div className="font-mono text-[11px]">{identifier || "—"}</div>
                    {item.cargo_id && (
                      <div className="text-[10px] text-muted-foreground/70">DB: {item.cargo_id}</div>
                    )}
                  </td>
                  <td className="px-4 py-3">
                    <div className="font-semibold">
                      {detail?.name ?? "Yük verisi bulunamadı"}
                    </div>
                    <div className="text-[12px] text-muted-foreground">
                      {detail?.type ?? "—"}
                    </div>
                  </td>
                  <td className="px-4 py-3">{route}</td>
                  <td className="px-4 py-3">{laycan}</td>
                  <td className="px-4 py-3">
                    <StatusBadge variant={status as any}>{status}</StatusBadge>
                  </td>
                  <td className="px-4 py-3">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => onInspectCargo(identifier)}
                      disabled={!identifier}
                    >
                      Görüntüle
                    </Button>
                  </td>
                </tr>
              );
            })}
            {sortedRows.length === 0 && (
              <tr>
                <td
                  colSpan={6}
                  className="px-4 py-6 text-center text-sm text-muted-foreground"
                >
                  Bu kategori için kayıt bulunmuyor.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </section>
  );
}

function SavedShipTable({
  title,
  subtitle,
  rows,
  detailMap,
  onInspectShip,
  onRefresh,
}: SavedShipTableProps) {
  const sortedRows = [...rows].sort((a, b) => {
    const aDate = a.matched_at ? new Date(a.matched_at).getTime() : 0;
    const bDate = b.matched_at ? new Date(b.matched_at).getTime() : 0;
    return bDate - aDate;
  });

  return (
    <section className="rounded-2xl border border-border/60 bg-card/40 p-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-semibold">{title}</h2>
          <p className="text-sm text-muted-foreground">{subtitle}</p>
        </div>
        <Button variant="outline" size="sm" onClick={onRefresh}>
          Yenile
        </Button>
      </div>
      <div className="mt-4 overflow-x-auto rounded-xl border border-border/50 bg-background/40">
        <table className="w-full min-w-[820px] text-sm">
          <thead className="bg-muted/30 text-[11px] uppercase tracking-[0.3em] text-muted-foreground">
            <tr>
              <th className="px-4 py-3 text-left">ID</th>
              <th className="px-4 py-3 text-left">Ship</th>
              <th className="px-4 py-3 text-left">Open Area</th>
              <th className="px-4 py-3 text-left">Open Date</th>
              <th className="px-4 py-3 text-left">DWT</th>
              <th className="px-4 py-3 text-left">Status</th>
              <th className="px-4 py-3 text-left">Actions</th>
            </tr>
          </thead>
          <tbody>
            {sortedRows.map((item) => {
              const identifier = item.ship_identifier ?? item.ship_id ?? "";
              const detail = identifier ? detailMap.get(identifier) : undefined;
              const openArea = detail?.location ?? "—";
              const openDate = formatDate(detail?.openDate);
              const dwt =
                detail?.dwt !== undefined && detail?.dwt !== null
                  ? `${detail.dwt.toLocaleString("tr-TR")} MT`
                  : detail?.capacity ?? "—";
              const status = detail?.status ?? item.status ?? "—";
              return (
                <tr
                  key={`${item.id ?? ""}-${identifier}`}
                  className="border-t border-border/50"
                >
                  <td className="px-4 py-3 text-xs text-muted-foreground">
                    <div className="font-mono text-[11px]">{identifier || "—"}</div>
                    {item.ship_id && (
                      <div className="text-[10px] text-muted-foreground/70">DB: {item.ship_id}</div>
                    )}
                  </td>
                  <td className="px-4 py-3">
                    <div className="font-semibold">
                      {detail?.name ?? "Gemi verisi bulunamadı"}
                    </div>
                    <div className="text-[12px] text-muted-foreground">
                      {detail?.type ?? "—"}
                    </div>
                  </td>
                  <td className="px-4 py-3">{openArea}</td>
                  <td className="px-4 py-3">{openDate}</td>
                  <td className="px-4 py-3">{dwt}</td>
                  <td className="px-4 py-3">
                    <StatusBadge variant={status as any}>{status}</StatusBadge>
                  </td>
                  <td className="px-4 py-3">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => onInspectShip(identifier)}
                      disabled={!identifier}
                    >
                      Görüntüle
                    </Button>
                  </td>
                </tr>
              );
            })}
            {sortedRows.length === 0 && (
              <tr>
                <td
                  colSpan={7}
                  className="px-4 py-6 text-center text-sm text-muted-foreground"
                >
                  Bu kategori için kayıt bulunmuyor.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </section>
  );
}

function formatLaycan(
  start?: string | null,
  end?: string | null
) {
  if (!start && !end) return "—";
  return `${formatDate(start)} → ${formatDate(end)}`;
}

function formatDate(value?: string | null) {
  if (!value) return "—";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) {
    return value;
  }
  return date.toLocaleDateString("tr-TR");
}

