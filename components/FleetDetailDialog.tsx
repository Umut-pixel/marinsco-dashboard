"use client";

import { useMemo, useState, useEffect, type ComponentType, type ReactNode, type CSSProperties } from "react";
import { toast } from "sonner";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { ShipItem, type ShipDetailPayload } from "@/lib/types";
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
  UserRound,
} from "lucide-react";
import { StatusBadge } from "./StatusBadge";
import { Tag } from "./Tag";
import { DetailRouteMap } from "./DetailRouteMap";
import { useShipDetail } from "@/lib/hooks/useShipDetail";
import { useGeocode } from "@/lib/hooks/useGeocode";
import { cn } from "@/lib/utils";
import { getStatusTheme } from "@/lib/ui/statusTheme";
import { Input } from "@/components/ui/input";
import {
  AlertDialog,
  AlertDialogPortal,
  AlertDialogBackdrop,
  AlertDialogPopup,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogDescription,
  AlertDialogFooter,
} from "@/components/animate-ui/primitives/base/alert-dialog";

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

  const [isEditing, setIsEditing] = useState(false);
  const [displayShip, setDisplayShip] = useState<ShipItem | null>(activeShip ?? null);
  const [formValues, setFormValues] = useState(() => createFormValues(activeShip));
  const [showSaveAlert, setShowSaveAlert] = useState(false);

  // Check if form values have changed
  const hasChanges = useMemo(() => {
    if (!activeShip) return false;
    const originalValues = createFormValues(activeShip);
    return (
      formValues.location !== originalValues.location ||
      formValues.capacity !== originalValues.capacity ||
      formValues.type !== originalValues.type ||
      formValues.estimatedARR !== originalValues.estimatedARR ||
      formValues.broker !== originalValues.broker
    );
  }, [formValues, activeShip]);

  useEffect(() => {
    setDisplayShip(activeShip ?? null);
    setFormValues(createFormValues(activeShip));
    setIsEditing(false);
  }, [activeShip]);

  const geocodeInputs = useMemo(() => [activeShip?.location], [activeShip?.location]);

  const { results: geoResults } = useGeocode(geocodeInputs, open);

  const locationMap = useMemo(() => {
   const map = new Map<string, { coords: [number, number] | null }>();
   geoResults.forEach((entry) => {
     map.set(entry.query, { coords: entry.coordinates as [number, number] | null });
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
      <DialogContent
        className={cn(
          "max-w-5xl w-[min(100%,calc(100vw-1.5rem))] gap-0 border border-border/60 bg-card p-0 text-foreground shadow-xl",
          "rounded-3xl sm:rounded-[32px]",
          "max-h-[calc(100vh-1.5rem)] overflow-y-auto sm:max-h-[90vh]",
          "dark:bg-gradient-to-br dark:from-[#0c0a09] dark:via-[#1a2e05]/60 dark:to-[#0a0a0a]"
        )}
      >
        <DialogHeader className="border-b border-border/50 bg-card/60 px-4 py-4 backdrop-blur sm:px-6 sm:py-5">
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

        <div className="grid gap-5 px-4 py-5 sm:gap-6 sm:px-6 sm:py-6 lg:grid-cols-12">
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
                <EditableDetailRow
                  icon={Globe}
                  label="Aktif Konum"
                  value={displayShip?.location || "N/A"}
                  editingValue={formValues.location}
                  isEditing={isEditing}
                  onChange={(value) => setFormValues(prev => ({ ...prev, location: value }))}
                  style={{
                    background: statusTheme.rowBackground,
                    borderColor: statusTheme.rowBorder,
                  }}
                  iconColor={statusTheme.accentHex}
                />
                <EditableDetailRow
                  icon={Gauge}
                  label="Kapasite"
                  value={displayShip?.capacity || "N/A"}
                  editingValue={formValues.capacity}
                  isEditing={isEditing}
                  onChange={(value) => setFormValues(prev => ({ ...prev, capacity: value }))}
                  style={{
                    background: statusTheme.rowBackground,
                    borderColor: statusTheme.rowBorder,
                  }}
                  iconColor={statusTheme.accentHex}
                />
                <EditableDetailRow
                  icon={Ship}
                  label="Gemi Tipi"
                  value={displayShip?.type || "N/A"}
                  editingValue={formValues.type}
                  isEditing={isEditing}
                  onChange={(value) => setFormValues(prev => ({ ...prev, type: value }))}
                  style={{
                    background: statusTheme.rowBackground,
                    borderColor: statusTheme.rowBorder,
                  }}
                  iconColor={statusTheme.accentHex}
                />
                <EditableDetailRow
                  icon={DollarSign}
                  label="Tahmini ARR"
                  value={displayShip?.estimatedARR || "N/A"}
                  editingValue={formValues.estimatedARR}
                  isEditing={isEditing}
                  onChange={(value) => setFormValues(prev => ({ ...prev, estimatedARR: value }))}
                  style={{
                    background: statusTheme.rowBackground,
                    borderColor: statusTheme.rowBorder,
                  }}
                  iconColor={statusTheme.accentHex}
                />
                <EditableDetailRow
                  icon={UserRound}
                  label="Broker"
                  value={displayShip?.broker ?? "Belirtilmedi"}
                  editingValue={formValues.broker}
                  isEditing={isEditing}
                  onChange={(value) => setFormValues((prev) => ({ ...prev, broker: value }))}
                  style={{
                    background: statusTheme.rowBackground,
                    borderColor: statusTheme.rowBorder,
                  }}
                  iconColor={statusTheme.accentHex}
                />
                <DetailRow
                  icon={Calendar}
                  label="Açık Tarih"
                  value={formatDate(displayShip?.openDate)}
                  style={{
                    background: statusTheme.rowBackground,
                    borderColor: statusTheme.rowBorder,
                  }}
                  iconColor={statusTheme.accentHex}
                />
                <DetailRow
                  icon={Anchor}
                  label="Draft / DWT"
                  value={`${displayShip?.draft ? `${displayShip.draft} m` : "?"} • ${displayShip?.dwt ? `${displayShip.dwt.toLocaleString()} DWT` : "?"}`}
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
                {activeShip.tags.map((tag: string, idx: number) => (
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
                        <MatchBadge active={Boolean(match.scoreSummary.time)} accentColor={statusTheme.accentHex}>Zaman</MatchBadge>
                        <MatchBadge active={Boolean(match.scoreSummary.geo)} accentColor={statusTheme.accentHex}>Lokasyon</MatchBadge>
                        <MatchBadge active={Boolean(match.scoreSummary.capacity)} accentColor={statusTheme.accentHex}>Kapasite</MatchBadge>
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

        <div className="flex justify-end gap-3 border-t border-border/40 bg-card/60 px-6 py-4">
          {isEditing ? (
            <>
              <button
                type="button"
                onClick={() => {
                  setIsEditing(false);
                  setFormValues(createFormValues(displayShip));
                }}
                className="rounded-md border border-border bg-background/40 px-4 py-2 text-xs font-semibold uppercase tracking-[0.2em] text-muted-foreground hover:bg-muted/40"
              >
                İptal
              </button>
              <button
                type="button"
                onClick={() => {
                  if (hasChanges) {
                    setShowSaveAlert(true);
                  } else {
                    if (!displayShip) return;
                    const updated: ShipItem = {
                      ...displayShip,
                      location: formValues.location || "N/A",
                      capacity: formValues.capacity || "N/A",
                      type: formValues.type || "N/A",
                      estimatedARR: formValues.estimatedARR || "N/A",
                      broker: formValues.broker || displayShip.broker || "Belirtilmedi",
                    };
                    setDisplayShip(updated);
                    setIsEditing(false);
                    toast.info("Değişiklik yapılmadı", {
                      description: "Hiçbir alan değiştirilmemiş.",
                    });
                  }
                }}
                className="rounded-md bg-sea-green px-4 py-2 text-xs font-semibold uppercase tracking-[0.2em] text-white shadow-lg shadow-sea-green/20 hover:bg-sea-green/90"
              >
                Kaydet
              </button>
              <AlertDialog open={showSaveAlert} onOpenChange={setShowSaveAlert}>
                <AlertDialogPortal container={document.body}>
                  <AlertDialogBackdrop className="fixed inset-0 z-[200] bg-black/80" />
                  <AlertDialogPopup
                    className="sm:max-w-md fixed left-[50%] top-[50%] translate-x-[-50%] translate-y-[-50%] z-[200] border bg-card rounded-lg p-6 shadow-lg pointer-events-auto"
                  >
                    <AlertDialogHeader>
                      <AlertDialogTitle className="text-lg font-semibold">
                        Değişiklikleri Kaydet
                      </AlertDialogTitle>
                      <AlertDialogDescription className="text-sm text-muted-foreground mt-2">
                        Yaptığınız değişiklikleri kaydetmek istediğinizden emin misiniz? Bu işlem gemi bilgilerini güncelleyecektir.
                      </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter className="mt-6 flex justify-end gap-2">
                      <button
                        type="button"
                        onClick={(e) => {
                          e.preventDefault();
                          e.stopPropagation();
                          setShowSaveAlert(false);
                        }}
                        className="rounded-md border border-border bg-background px-4 py-2 text-sm font-medium hover:bg-muted cursor-pointer z-10 relative"
                      >
                        İptal
                      </button>
                      <button
                        type="button"
                        onClick={(e) => {
                          e.preventDefault();
                          e.stopPropagation();
                          if (!displayShip) return;
                          const updated: ShipItem = {
                            ...displayShip,
                            location: formValues.location || "N/A",
                            capacity: formValues.capacity || "N/A",
                            type: formValues.type || "N/A",
                            estimatedARR: formValues.estimatedARR || "N/A",
                            broker: formValues.broker || displayShip.broker || "Belirtilmedi",
                          };
                          setDisplayShip(updated);
                          setIsEditing(false);
                          setShowSaveAlert(false);
                          toast.success("Değişiklikler kaydedildi", {
                            description: "Gemi bilgileri başarıyla güncellendi.",
                          });
                        }}
                        className="rounded-md bg-sea-green px-4 py-2 text-sm font-semibold text-white shadow-lg shadow-sea-green/20 hover:bg-sea-green/90 cursor-pointer z-10 relative"
                      >
                        Kaydet
                      </button>
                    </AlertDialogFooter>
                  </AlertDialogPopup>
                </AlertDialogPortal>
              </AlertDialog>
            </>
          ) : (
            <button
              type="button"
              onClick={() => setIsEditing(true)}
              className="rounded-md border border-sea-green/40 bg-background/60 px-4 py-2 text-xs font-semibold uppercase tracking-[0.2em] text-sea-green hover:bg-sea-green/10"
            >
              Alanları Düzenle
            </button>
          )}
        </div>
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
        {/* @ts-ignore */}
        <Icon className="h-3.5 w-3.5" style={{ color: iconColor ?? "#4d7c0f" }} />
        {label}
      </div>
      <p className="mt-2 text-sm font-semibold text-foreground">{value}</p>
    </div>
  );
}

interface EditableDetailRowProps {
  icon: ComponentType<{ className?: string }>;
  label: string;
  value: string;
  editingValue?: string;
  isEditing: boolean;
  onChange?: (value: string) => void;
  className?: string;
  style?: CSSProperties;
  iconColor?: string;
}

function EditableDetailRow({ 
  icon: Icon, 
  label, 
  value, 
  editingValue = "",
  isEditing, 
  onChange,
  className, 
  style, 
  iconColor 
}: EditableDetailRowProps) {
  if (!isEditing) {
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
          {/* @ts-ignore */}
        <Icon className="h-3.5 w-3.5" style={{ color: iconColor ?? "#4d7c0f" }} />
          {label}
        </div>
        <p className="mt-2 text-sm font-semibold text-foreground">{value}</p>
      </div>
    );
  }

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
        {/* @ts-ignore */}
        <Icon className="h-3.5 w-3.5" style={{ color: iconColor ?? "#4d7c0f" }} />
        {label}
      </div>
      <div className="mt-2">
        <Input
          value={editingValue}
          onChange={(e) => onChange?.(e.target.value)}
          className="h-8 text-sm font-semibold bg-background/50 border-border"
        />
      </div>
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

interface FormValues {
  location: string;
  capacity: string;
  type: string;
  estimatedARR: string;
  broker: string;
}

function createFormValues(ship: ShipItem | null | undefined): FormValues {
  return {
    location: ship?.location ?? "",
    capacity: ship?.capacity ?? "",
    type: ship?.type ?? "",
    estimatedARR: ship?.estimatedARR ?? "",
    broker: ship?.broker ?? "",
  };
}

