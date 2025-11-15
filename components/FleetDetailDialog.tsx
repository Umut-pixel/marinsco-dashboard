"use client";

import { useMemo, type ComponentType, type ReactNode, type CSSProperties } from "react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { ShipItem, type ShipDetailPayload } from "@/lib/types/database";
import {
  Ship,
  Globe,
  DollarSign,
  Zap,
  Gauge,
  Anchor,
  Calendar,
  Loader2,
  Package,
  MapPin,
} from "lucide-react";
import { StatusBadge } from "./StatusBadge";
import { Tag } from "./Tag";
import { DetailRouteMap } from "./DetailRouteMap";
import { useShipDetail } from "@/lib/hooks/useShipDetail";
import { useGeocode } from "@/lib/hooks/useGeocode";
import { cn } from "@/lib/utils";
import { getStatusTheme } from "@/lib/ui/statusTheme";

interface FleetDetailDialogProps {
  fleet: ShipItem | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  detail?: ShipDetailPayload | null;
  detailLoading?: boolean;
}

const formatter = new Intl.DateTimeFormat("tr-TR", {
  day: "2-digit",
  month: "short",
  year: "numeric",
});

function formatDate(date?: string | null) {
  if (!date) return "Belirtilmedi";
  const parsed = new Date(date);
  if (Number.isNaN(parsed.getTime())) return date;
  return formatter.format(parsed);
}

export function FleetDetailDialog({
  fleet,
  open,
  onOpenChange,
  detail: externalDetail,
  detailLoading,
}: FleetDetailDialogProps) {
  const shipId = fleet?.id ?? null;
  const shouldFetch = !externalDetail && Boolean(shipId) && open;
  const { data: internalDetail, loading: internalLoading } = useShipDetail({ shipId, enabled: shouldFetch });
  const detail = externalDetail ?? internalDetail;
  const loading = detailLoading ?? internalLoading;
  const activeShip = detail?.ship ?? fleet;

  const geocodeInputs = useMemo(() => [activeShip?.location], [activeShip?.location]);

  const { results: geoResults } = useGeocode(geocodeInputs, open);

  const locationMap = useMemo(() => {
    const map = new Map<string, { coords: [number, number] | null }>();
    geoResults.forEach((entry) => {
      map.set(entry.query, { coords: entry.coordinates });
    });
    return map;
  }, [geoResults]);

  const mapPoints = useMemo(() => {
    if (!activeShip?.location) return [];
    return [
      {
        id: "position",
        label: `Pozisyon: ${activeShip.location}`,
        coordinates: locationMap.get(activeShip.location)?.coords ?? null,
        color: "#6366f1",
      },
    ];
  }, [activeShip, locationMap]);

  if (!activeShip) return null;

  const statusTheme = getStatusTheme(activeShip.status);

  const relatedCargo = detail?.relatedCargo ?? [];
  const matches = detail?.matches ?? [];

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-5xl gap-0 overflow-hidden border border-border/60 bg-gradient-to-br from-[#0c0a09] via-[#1a2e05]/60 to-[#0a0a0a] p-0 text-foreground shadow-xl">
        <DialogHeader className="border-b border-border/50 bg-card/60 px-6 py-5 backdrop-blur">
          <DialogTitle className="flex items-center gap-3 text-lg font-semibold">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-sea-green/10 shadow-inner shadow-sea-green/20">
              <Ship className="h-5 w-5 text-sea-green" />
            </span>
            <span>{activeShip.name}</span>
            <StatusBadge variant={activeShip.status} className="ml-auto">
              {activeShip.status.charAt(0).toUpperCase() + activeShip.status.slice(1)}
            </StatusBadge>
          </DialogTitle>
          <DialogDescription className="flex items-center gap-2 text-xs uppercase tracking-[0.2em] text-muted-foreground/70">
            {activeShip.type}
          </DialogDescription>
        </DialogHeader>

        <div className="grid gap-6 px-6 py-6 lg:grid-cols-12">
          <div className="space-y-6 lg:col-span-7">
            <section
              className={cn(
                "rounded-2xl border p-5 transition-all duration-300",
                statusTheme.hoverShadowClass
              )}
              style={{
                background: statusTheme.cardBackground,
                borderColor: statusTheme.cardBorder,
                boxShadow: statusTheme.cardShadow,
              }}
            >
              <div className="flex items-center justify-between border-b border-white/10 pb-4">
                <span
                  className="inline-flex items-center gap-2 rounded-md px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.25em]"
                  style={{
                    background: statusTheme.statusGradient,
                    color: statusTheme.statusTextColor,
                  }}
                >
                  {statusTheme.statusLabel}
                </span>
                <span className="text-[11px] uppercase tracking-[0.35em] text-muted-foreground/70">
                  Fleet Overview
                </span>
              </div>

              <div className="mt-4 grid grid-cols-2 gap-4">
                <DetailRow
                  icon={Globe}
                  label="Aktif Konum"
                  value={activeShip.location}
                  style={{
                    background: statusTheme.rowBackground,
                    borderColor: statusTheme.rowBorder,
                  }}
                  iconColor={statusTheme.accentHex}
                />
                <DetailRow
                  icon={Gauge}
                  label="Kapasite"
                  value={activeShip.capacity}
                  style={{
                    background: statusTheme.rowBackground,
                    borderColor: statusTheme.rowBorder,
                  }}
                  iconColor={statusTheme.accentHex}
                />
                <DetailRow
                  icon={DollarSign}
                  label="Tahmini ARR"
                  value={activeShip.estimatedARR}
                  style={{
                    background: statusTheme.rowBackground,
                    borderColor: statusTheme.rowBorder,
                  }}
                  iconColor={statusTheme.accentHex}
                />
                <DetailRow
                  icon={Calendar}
                  label="Açık Tarih"
                  value={formatDate(activeShip.openDate)}
                  style={{
                    background: statusTheme.rowBackground,
                    borderColor: statusTheme.rowBorder,
                  }}
                  iconColor={statusTheme.accentHex}
                />
                <DetailRow
                  icon={Anchor}
                  label="Draft / DWT"
                  value={`${activeShip.draft ? `${activeShip.draft} m` : "?"} • ${activeShip.dwt ? `${activeShip.dwt.toLocaleString()} DWT` : "?"}`}
                  style={{
                    background: statusTheme.rowBackground,
                    borderColor: statusTheme.rowBorder,
                  }}
                  iconColor={statusTheme.accentHex}
                />
                <DetailRow
                  icon={Package}
                  label="Yük Özellikleri"
                  value={(activeShip.gear ?? activeShip.tags.join(", ")) || "Belirtilmedi"}
                  style={{
                    background: statusTheme.rowBackground,
                    borderColor: statusTheme.rowBorder,
                  }}
                  iconColor={statusTheme.accentHex}
                />
              </div>

              <div className="mt-5 flex items-center justify-between text-[11px] uppercase tracking-[0.3em] text-muted-foreground/70">
                <span>{activeShip.tags.length} Tags</span>
                <span>{activeShip.connection.toUpperCase()}</span>
              </div>
            </section>

            <section
              className={cn(
                "rounded-2xl border p-5 transition-all duration-300",
                statusTheme.neutralHoverClass
              )}
              style={{
                background: statusTheme.neutralCardBackground,
                borderColor: statusTheme.neutralCardBorder,
                boxShadow: statusTheme.neutralCardShadow,
              }}
            >
              <h3 className="mb-4 text-xs font-semibold uppercase tracking-[0.25em] text-muted-foreground/80">
                Operasyonel Notlar
              </h3>
              <p className="text-sm leading-relaxed text-muted-foreground">
                {activeShip.remarks ?? "Bu gemi için ek remark bilgisi paylaşılmadı."}
              </p>
              <div className="mt-4 flex flex-wrap gap-2">
                <StatusBadge variant={activeShip.connection}>
                  {activeShip.connection === "very-strong"
                    ? "Çok Güçlü Bağlantı"
                    : activeShip.connection.charAt(0).toUpperCase() + activeShip.connection.slice(1)}
                </StatusBadge>
                {activeShip.tags.map((tag, idx) => (
                  <Tag key={idx} variant="outline" className="border-sea-green/20 text-xs text-foreground">
                    {tag}
                  </Tag>
                ))}
              </div>
            </section>

            {matches.length > 0 && (
              <section
                className={cn(
                  "rounded-2xl border p-5 transition-all duration-300",
                  statusTheme.neutralHoverClass
                )}
                style={{
                  background: statusTheme.neutralCardBackground,
                  borderColor: statusTheme.neutralCardBorder,
                  boxShadow: statusTheme.neutralCardShadow,
                }}
              >
                <div className="mb-4 flex items-center gap-2">
                  <Package className="h-4 w-4" style={{ color: statusTheme.accentHex }} />
                  <h3 className="text-sm font-semibold text-foreground">AI Eşleşme Skorları</h3>
                  {loading && <Loader2 className="h-4 w-4 animate-spin text-muted-foreground" />}
                </div>
                <div className="grid gap-3">
                  {matches.slice(0, 3).map((match) => (
                    <div
                      key={match.id}
                      className="flex items-start justify-between rounded-xl border border-border/40 bg-background/40 p-3"
                    >
                      <div>
                        <p className="text-sm font-semibold text-foreground">{match.name}</p>
                        <p className="text-xs text-muted-foreground">{match.type}</p>
                      </div>
                      <div className="flex items-center gap-2 text-[10px] uppercase tracking-[0.2em] text-muted-foreground">
                        <MatchBadge active={match.scoreSummary.time} accentColor={statusTheme.accentHex}>Zaman</MatchBadge>
                        <MatchBadge active={match.scoreSummary.geo} accentColor={statusTheme.accentHex}>Lokasyon</MatchBadge>
                        <MatchBadge active={match.scoreSummary.capacity} accentColor={statusTheme.accentHex}>Kapasite</MatchBadge>
                      </div>
                    </div>
                  ))}
                  {matches.length > 3 && (
                    <p className="text-xs text-muted-foreground">+{matches.length - 3} ek aday daha mevcut</p>
                  )}
                </div>
              </section>
            )}
          </div>

          <div className="space-y-6 lg:col-span-5">
            <div
              className={cn(
                "rounded-2xl border p-5 transition-all duration-300",
                statusTheme.neutralHoverClass
              )}
              style={{
                background: statusTheme.neutralCardBackground,
                borderColor: statusTheme.neutralCardBorder,
                boxShadow: statusTheme.neutralCardShadow,
              }}
            >
              <div className="mb-4 flex items-center justify-between">
                <h3 className="text-sm font-semibold text-foreground">Gemi Haritası</h3>
                <MapPin className="h-4 w-4" style={{ color: statusTheme.accentHex }} />
              </div>
              <DetailRouteMap points={mapPoints} />
            </div>

            {relatedCargo.length > 0 && (
              <div
                className={cn(
                  "rounded-2xl border p-5 transition-all duration-300",
                  statusTheme.neutralHoverClass
                )}
                style={{
                  background: statusTheme.neutralCardBackground,
                  borderColor: statusTheme.neutralCardBorder,
                  boxShadow: statusTheme.neutralCardShadow,
                }}
              >
                <div className="mb-4 flex items-center gap-2">
                  <Package className="h-4 w-4" style={{ color: statusTheme.accentHex }} />
                  <h3 className="text-sm font-semibold text-foreground">İlişkili Yükler</h3>
                </div>
                <div className="space-y-3">
                  {relatedCargo.slice(0, 3).map((cargo) => (
                    <div key={cargo.id} className="rounded-xl border border-border/40 bg-background/30 p-3">
                      <p className="text-sm font-semibold text-foreground">{cargo.name}</p>
                      <p className="text-xs text-muted-foreground">
                        {cargo.type} • {cargo.destination}
                      </p>
                      <div className="mt-2 flex items-center gap-2 text-[10px] uppercase tracking-[0.2em] text-muted-foreground">
                        <StatusBadge variant={cargo.status}>{cargo.status}</StatusBadge>
                        <span>{cargo.estimatedValue}</span>
                      </div>
                    </div>
                  ))}
                  {relatedCargo.length > 3 && (
                    <p className="text-xs text-muted-foreground">
                      {relatedCargo.length - 3} farklı yük daha bu gemi ile eşleşti.
                    </p>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>

        {loading && (
          <div className="flex items-center gap-2 border-t border-border/40 bg-card/50 px-6 py-3 text-xs text-muted-foreground">
            <Loader2 className="h-3.5 w-3.5 animate-spin" />
            Supabase verileri güncelleniyor...
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}

interface DetailRowProps {
  icon: ComponentType<{ className?: string }>;
  label: string;
  value: string;
  className?: string;
  style?: CSSProperties;
  iconColor?: string;
}

function DetailRow({ icon: Icon, label, value, className, style, iconColor }: DetailRowProps) {
  return (
    <div
      className={cn(
        "rounded-xl border px-4 py-3 shadow-inner backdrop-blur-sm",
        "border-white/10 bg-white/[0.02]",
        className
      )}
      style={style}
    >
      <div className="flex items-center gap-2 text-[11px] uppercase tracking-[0.3em] text-muted-foreground/70">
        <Icon className="h-3.5 w-3.5" style={{ color: iconColor ?? "#4d7c0f" }} />
        {label}
      </div>
      <p className="mt-2 text-sm font-semibold text-foreground">{value}</p>
    </div>
  );
}

function MatchBadge({
  active,
  children,
  accentColor,
}: {
  active?: boolean | null;
  children: ReactNode;
  accentColor: string;
}) {
  return (
    <span
      className="rounded-full px-2 py-1 text-[10px] font-semibold transition-colors duration-200"
      style={
        active
          ? {
              background: `${accentColor}33`,
              color: accentColor,
            }
          : {
              background: "rgba(255,255,255,0.08)",
              color: "rgba(255,255,255,0.55)",
            }
      }
    >
      {children}
    </span>
  );
}

