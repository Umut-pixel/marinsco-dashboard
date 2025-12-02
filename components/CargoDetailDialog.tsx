"use client";

import { useEffect, useMemo, useState, type ComponentType, type ReactNode, type CSSProperties } from "react";
import { toast } from "sonner";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  AlertDialog,
  AlertDialogTrigger,
  AlertDialogPopup,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogPortal,
  AlertDialogBackdrop,
  AlertDialogClose,
} from "@/components/animate-ui/primitives/base/alert-dialog";
import { CargoItem, type CargoDetailPayload } from "@/lib/types";
import {
  Package,
  Globe,
  DollarSign,
  Zap,
  Anchor,
  Compass,
  Calendar,
  Loader2,
  Ship,
  MapPin,
} from "lucide-react";
import { StatusBadge } from "./StatusBadge";
import { Tag } from "./Tag";
import { DetailRouteMap } from "./DetailRouteMap";
import { useCargoDetail } from "@/lib/hooks/useCargoDetail";
import { useGeocode } from "@/lib/hooks/useGeocode";
import { cn } from "@/lib/utils";
import { getStatusTheme } from "@/lib/ui/statusTheme";
import { Input } from "@/components/ui/input";

interface CargoDetailDialogProps {
  cargo: CargoItem | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  detail?: CargoDetailPayload | null;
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

export function CargoDetailDialog({
  cargo,
  open,
  onOpenChange,
  detail: externalDetail,
  detailLoading,
}: CargoDetailDialogProps) {
  const cargoId = cargo?.id ?? null;
  const shouldFetch = !externalDetail && Boolean(cargoId) && open;
  const { data: internalDetail, loading: internalLoading } = useCargoDetail({ cargoId, enabled: shouldFetch });
  const detail = externalDetail ?? internalDetail;
  const loading = detailLoading ?? internalLoading;
  const activeCargo = detail?.cargo ?? cargo;

  const [isEditing, setIsEditing] = useState(false);
  const [displayCargo, setDisplayCargo] = useState<CargoItem | null>(activeCargo ?? null);
  const [formValues, setFormValues] = useState(() => createFormValues(activeCargo));
  const [showSaveAlert, setShowSaveAlert] = useState(false);

  // Check if form values have changed
  const hasChanges = useMemo(() => {
    if (!activeCargo) return false;
    const originalValues = createFormValues(activeCargo);
    return (
      formValues.port !== originalValues.port ||
      formValues.dischargePort !== originalValues.dischargePort ||
      formValues.estimatedValue !== originalValues.estimatedValue ||
      formValues.weight !== originalValues.weight ||
      formValues.laycanStart !== originalValues.laycanStart ||
      formValues.laycanEnd !== originalValues.laycanEnd ||
      formValues.broker !== originalValues.broker
    );
  }, [formValues, activeCargo]);

  useEffect(() => {
    setDisplayCargo(activeCargo ?? null);
    setFormValues(createFormValues(activeCargo));
    setIsEditing(false);
  }, [activeCargo]);

  const geocodeInputs = useMemo(
    () => [displayCargo?.port, displayCargo?.dischargePort, displayCargo?.destination],
    [displayCargo?.port, displayCargo?.dischargePort, displayCargo?.destination]
  );

  const { results: geoResults } = useGeocode(geocodeInputs, open);

  const locationMap = useMemo(() => {
   const map = new Map<string, { coords: [number, number] | null }>();
   geoResults.forEach((entry) => {
     map.set(entry.query, { coords: entry.coordinates as [number, number] | null });
   });
   return map;
  }, [geoResults]);

  const mapPoints = useMemo(() => {
    if (!displayCargo) return [];
    const points = [] as Array<{
      id: string;
      label: string;
      coordinates: [number, number] | null;
      color: string;
    }>;

    if (displayCargo.port) {
      points.push({
        id: "origin",
        label: `Yükleme: ${displayCargo.port}`,
        coordinates: locationMap.get(displayCargo.port)?.coords ?? null,
        color: "#4d7c0f",
      });
    }

    if (displayCargo.dischargePort || displayCargo.destination) {
      const label = displayCargo.dischargePort ?? displayCargo.destination;
      points.push({
        id: "destination",
        label: `Tahliye: ${label}`,
        coordinates: label ? locationMap.get(label)?.coords ?? null : null,
        color: "#f59e0b",
      });
    }

    return points;
  }, [displayCargo, locationMap]);

  if (!displayCargo) return null;

  const statusTheme = getStatusTheme(displayCargo.status);

  const relatedShips = detail?.relatedShips ?? [];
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
              <Package className="h-5 w-5 text-sea-green" />
            </span>
            <span>{displayCargo.name}</span>
            <StatusBadge variant={displayCargo.status} className="ml-auto">
              {displayCargo.status.charAt(0).toUpperCase() + displayCargo.status.slice(1)}
            </StatusBadge>
          </DialogTitle>
          <DialogDescription className="flex items-center gap-2 text-xs uppercase tracking-[0.2em] text-muted-foreground/70">
            {displayCargo.type}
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
                  Overview
                </span>
              </div>

              <div className="mt-4 grid grid-cols-2 gap-4">
                <EditableDetailRow
                  icon={Compass}
                  label="Yükleme Limanı"
                  value={displayCargo.port ?? "Belirtilmedi"}
                  editingValue={formValues.port}
                  isEditing={isEditing}
                  onChange={(value) => updateFormValue(setFormValues, "port", value)}
                  accentColor={statusTheme.accentHex}
                  rowBackground={statusTheme.rowBackground}
                  rowBorder={statusTheme.rowBorder}
                />
                <EditableDetailRow
                  icon={Globe}
                  label="Tahliye Limanı"
                  value={displayCargo.dischargePort ?? displayCargo.destination}
                  editingValue={formValues.dischargePort}
                  isEditing={isEditing}
                  onChange={(value) => updateFormValue(setFormValues, "dischargePort", value)}
                  accentColor={statusTheme.accentHex}
                  rowBackground={statusTheme.rowBackground}
                  rowBorder={statusTheme.rowBorder}
                />
                <EditableDetailRow
                  icon={DollarSign}
                  label="Tahmini Değer"
                  value={displayCargo.estimatedValue}
                  editingValue={formValues.estimatedValue}
                  isEditing={isEditing}
                  onChange={(value) => updateFormValue(setFormValues, "estimatedValue", value)}
                  accentColor={statusTheme.accentHex}
                  rowBackground={statusTheme.rowBackground}
                  rowBorder={statusTheme.rowBorder}
                />
                <EditableDetailRow
                  icon={Package}
                  label="Yük Miktarı"
                  value={displayCargo.weight}
                  editingValue={formValues.weight}
                  isEditing={isEditing}
                  onChange={(value) => updateFormValue(setFormValues, "weight", value)}
                  accentColor={statusTheme.accentHex}
                  rowBackground={statusTheme.rowBackground}
                  rowBorder={statusTheme.rowBorder}
                />
                <EditableDetailRow
                  icon={Calendar}
                  label="Laycan"
                  value={`${formatDate(displayCargo.laycanStart)} → ${formatDate(displayCargo.laycanEnd)}`}
                  isEditing={isEditing}
                  customEditing={
                    <div className="grid grid-cols-2 gap-2">
                      <Input
                        value={formValues.laycanStart}
                        onChange={(event) => updateFormValue(setFormValues, "laycanStart", event.target.value)}
                        placeholder="Başlangıç"
                        className="h-9 border-0 bg-black/20 text-sm focus-visible:ring-0"
                      />
                      <Input
                        value={formValues.laycanEnd}
                        onChange={(event) => updateFormValue(setFormValues, "laycanEnd", event.target.value)}
                        placeholder="Bitiş"
                        className="h-9 border-0 bg-black/20 text-sm focus-visible:ring-0"
                      />
                    </div>
                  }
                  accentColor={statusTheme.accentHex}
                  rowBackground={statusTheme.rowBackground}
                  rowBorder={statusTheme.rowBorder}
                />
                <EditableDetailRow
                  icon={Anchor}
                  label="Broker"
                  value={displayCargo.broker ?? "Belirtilmedi"}
                  editingValue={formValues.broker}
                  isEditing={isEditing}
                  onChange={(value) => updateFormValue(setFormValues, "broker", value)}
                  accentColor={statusTheme.accentHex}
                  rowBackground={statusTheme.rowBackground}
                  rowBorder={statusTheme.rowBorder}
                />
              </div>

              <div className="mt-5 flex items-center justify-between text-[11px] uppercase tracking-[0.3em] text-muted-foreground/70">
                <span>{displayCargo.tags.length} Tags</span>
                <span>{displayCargo.connection.toUpperCase()}</span>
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
                {displayCargo.remarks ?? "Bu yük için ek remark bilgisi paylaşılmadı."}
              </p>
              <div className="mt-4 flex flex-wrap gap-2">
                <StatusBadge variant={displayCargo.connection}>
                  {displayCargo.connection === "very-strong"
                    ? "Çok Güçlü Bağlantı"
                    : displayCargo.connection.charAt(0).toUpperCase() + displayCargo.connection.slice(1)}
                </StatusBadge>
                {displayCargo.tags.map((tag, idx) => (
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
                  <Ship className="h-4 w-4" style={{ color: statusTheme.accentHex }} />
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
                        <MatchBadge active={Boolean(match.scoreSummary.time)} accentColor={statusTheme.accentHex}>
                          Zaman
                        </MatchBadge>
                        <MatchBadge active={Boolean(match.scoreSummary.geo)} accentColor={statusTheme.accentHex}>
                          Lokasyon
                        </MatchBadge>
                        <MatchBadge active={Boolean(match.scoreSummary.capacity)} accentColor={statusTheme.accentHex}>
                          Kapasite
                        </MatchBadge>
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
                <h3 className="text-sm font-semibold text-foreground">Rota Haritası</h3>
                <MapPin className="h-4 w-4" style={{ color: statusTheme.accentHex }} />
              </div>
              <DetailRouteMap points={mapPoints} />
            </div>

            {relatedShips.length > 0 && (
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
                  <Ship className="h-4 w-4" style={{ color: statusTheme.accentHex }} />
                  <h3 className="text-sm font-semibold text-foreground">İlişkili Gemiler</h3>
                </div>
                <div className="space-y-3">
                  {relatedShips.slice(0, 3).map((ship) => (
                    <div key={ship.id} className="rounded-xl border border-border/40 bg-background/30 p-3">
                      <p className="text-sm font-semibold text-foreground">{ship.name}</p>
                      <p className="text-xs text-muted-foreground">
                        {ship.type} • {ship.capacity}
                      </p>
                      <div className="mt-2 flex items-center gap-2 text-[10px] uppercase tracking-[0.2em] text-muted-foreground">
                        <StatusBadge variant={ship.status}>{ship.status}</StatusBadge>
                        <span>{ship.location}</span>
                      </div>
                    </div>
                  ))}
                  {relatedShips.length > 3 && (
                    <p className="text-xs text-muted-foreground">
                      {relatedShips.length - 3} farklı gemi daha bu yük ile eşleşti.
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
                  setFormValues(createFormValues(displayCargo));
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
                    // No changes, save directly without dialog
                  if (!displayCargo) return;
                  const updated: CargoItem = {
                    ...displayCargo,
                    port: emptyToNull(formValues.port),
                    dischargePort: emptyToNull(formValues.dischargePort),
                    destination: emptyToNull(formValues.dischargePort) ?? displayCargo.destination,
                    estimatedValue: formValues.estimatedValue || "N/A",
                    weight: formValues.weight || "N/A",
                    laycanStart: emptyToNull(formValues.laycanStart),
                    laycanEnd: emptyToNull(formValues.laycanEnd),
                    broker: emptyToNull(formValues.broker),
                  };
                  setDisplayCargo(updated);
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
                        Yaptığınız değişiklikleri kaydetmek istediğinizden emin misiniz? Bu işlem cargo bilgilerini güncelleyecektir.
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
                          if (!displayCargo) return;
                          const updated: CargoItem = {
                            ...displayCargo,
                            port: emptyToNull(formValues.port),
                            dischargePort: emptyToNull(formValues.dischargePort),
                            destination: emptyToNull(formValues.dischargePort) ?? displayCargo.destination,
                            estimatedValue: formValues.estimatedValue || "N/A",
                            weight: formValues.weight || "N/A",
                            laycanStart: emptyToNull(formValues.laycanStart),
                            laycanEnd: emptyToNull(formValues.laycanEnd),
                            broker: emptyToNull(formValues.broker),
                          };
                          setDisplayCargo(updated);
                          setIsEditing(false);
                          setShowSaveAlert(false);
                          toast.success("Değişiklikler kaydedildi", {
                            description: "Cargo bilgileri başarıyla güncellendi.",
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

function MatchBadge({
  active,
  children,
  accentColor,
}: {
  active?: boolean | null;
  children: React.ReactNode;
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

interface EditableDetailRowProps {
  icon: ComponentType<{ className?: string }>;
  label: string;
  value: string;
  editingValue?: string;
  isEditing: boolean;
  onChange?: (value: string) => void;
  customEditing?: React.ReactNode;
  accentColor: string;
  rowBackground: string;
  rowBorder: string;
}

function EditableDetailRow({
  icon: IconComponent,
  label,
  value,
  editingValue = "",
  isEditing,
  onChange,
  customEditing,
  accentColor,
  rowBackground,
  rowBorder,
}: EditableDetailRowProps) {
  if (!isEditing) {
    return (
      <DetailRow
        icon={IconComponent}
        label={label}
        value={value}
        style={{
          background: rowBackground,
          borderColor: rowBorder,
        }}
        className="shadow-none"
        iconColor={accentColor}
      />
    );
  }

  return (
    <div
      className="rounded-xl px-4 py-3 backdrop-blur-sm"
      style={{
        background: rowBackground,
        border: `1px solid ${rowBorder}`,
      }}
    >
      <div className="flex items-center gap-2 text-[11px] uppercase tracking-[0.3em] text-muted-foreground/70">
        {/* @ts-ignore */}
        {IconComponent && <IconComponent className="h-3.5 w-3.5" style={{ color: accentColor }} />}
        {label}
      </div>
      <div className="mt-2">
        {customEditing ? (
          customEditing
        ) : (
          <Input
            value={editingValue}
            onChange={(event) => onChange?.(event.target.value)}
            className="h-9 border-0 bg-black/20 text-sm focus-visible:ring-0"
          />
        )}
      </div>
    </div>
  );
}

type FormValues = {
  port: string;
  dischargePort: string;
  estimatedValue: string;
  weight: string;
  laycanStart: string;
  laycanEnd: string;
  broker: string;
};

function createFormValues(cargo: CargoItem | null | undefined): FormValues {
  return {
    port: cargo?.port ?? "",
    dischargePort: cargo?.dischargePort ?? cargo?.destination ?? "",
    estimatedValue: cargo?.estimatedValue ?? "",
    weight: cargo?.weight ?? "",
    laycanStart: cargo?.laycanStart ?? "",
    laycanEnd: cargo?.laycanEnd ?? "",
    broker: cargo?.broker ?? "",
  };
}

function updateFormValue(
  setState: React.Dispatch<React.SetStateAction<FormValues>>,
  key: keyof FormValues,
  value: string
) {
  setState((prev) => ({ ...prev, [key]: value }));
}

function emptyToNull(value: string) {
  const trimmed = value.trim();
  return trimmed.length === 0 ? null : trimmed;
}

