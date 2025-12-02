"use client";

import { useEffect, useMemo, useState, type ComponentType, type ReactNode } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { LiquidButton } from "@/components/animate-ui/components/buttons/liquid";
import { StatusBadge } from "./StatusBadge";
import { Tag } from "./Tag";
import {
  CargoItem,
  ShipItem,
  type CargoDetailPayload,
  type ShipDetailPayload,
  type MatchItem,
} from "@/lib/types";
import { Anchor, Copy, Mail, Package, Ship, UserRound } from "lucide-react";
import { cn, extractSupabaseId } from "@/lib/utils";
import { getStatusTheme } from "@/lib/ui/statusTheme";

interface MatchSummaryDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  cargo: CargoItem | null;
  ship: ShipItem | null;
  cargoDetail?: CargoDetailPayload | null;
  shipDetail?: ShipDetailPayload | null;
}

export function MatchSummaryDialog({
  open,
  onOpenChange,
  cargo,
  ship,
  cargoDetail,
  shipDetail,
}: MatchSummaryDialogProps) {
  const [cargoEditing, setCargoEditing] = useState(false);
  const [shipEditing, setShipEditing] = useState(false);
  const [cargoDraft, setCargoDraft] = useState(createCargoDraft(cargo));
  const [shipDraft, setShipDraft] = useState(createShipDraft(ship));
  const [cargoDisplay, setCargoDisplay] = useState<CargoItem | null>(cargo);
  const [shipDisplay, setShipDisplay] = useState<ShipItem | null>(ship);
  const [emailText, setEmailText] = useState("");
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    setCargoDisplay(cargo);
    setCargoDraft(createCargoDraft(cargo));
    setCargoEditing(false);
  }, [cargo]);

  useEffect(() => {
    setShipDisplay(ship);
    setShipDraft(createShipDraft(ship));
    setShipEditing(false);
  }, [ship]);

  const combinedMatch = useMemo<MatchItem | null>(() => {
    if (!cargo || !ship) return null;
    const shipIds = new Set(
      [ship.id, ship.mailId, extractSupabaseId(ship.id), extractSupabaseId(ship.mailId ?? undefined)].filter(
        Boolean
      ) as string[]
    );
    const cargoIds = new Set(
      [cargo.id, cargo.mailId, extractSupabaseId(cargo.id), extractSupabaseId(cargo.mailId ?? undefined)].filter(
        Boolean
      ) as string[]
    );

    const allMatches = [
      ...(cargoDetail?.matches ?? []),
      ...(shipDetail?.matches ?? []),
    ];

    return (
      allMatches.find((match) => {
        const matchShipId = extractSupabaseId(match.shipId) ?? match.shipId;
        const matchCargoId = extractSupabaseId(match.cargoId) ?? match.cargoId;
        return shipIds.has(matchShipId) && cargoIds.has(matchCargoId);
      }) ?? null
    );
  }, [cargo, ship, cargoDetail, shipDetail]);

  useEffect(() => {
    if (cargoDisplay && shipDisplay) {
      setEmailText(buildEmailDraft(cargoDisplay, shipDisplay));
    }
  }, [cargoDisplay, shipDisplay]);

  if (!cargo || !ship) return null;

  const effectiveCargo = cargoDisplay ?? cargo;
  const effectiveShip = shipDisplay ?? ship;
  const cargoTheme = getStatusTheme(effectiveCargo.status);
  const shipTheme = getStatusTheme(effectiveShip.status);

  const handleCopy = () => {
    if (typeof navigator === "undefined") return;
    navigator.clipboard
      .writeText(emailText)
      .then(() => {
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
      })
      .catch(() => setCopied(false));
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        className={cn(
          "w-[calc(100vw-2rem)] max-w-5xl max-h-[85vh] overflow-y-auto gap-6 border border-border/60 bg-card text-foreground",
          "dark:bg-gradient-to-br dark:from-[#0c0a09] dark:via-[#101f16] dark:to-[#090909]"
        )}
      >
        <DialogHeader className="space-y-1">
          <DialogTitle className="flex items-center gap-3 text-xl font-semibold">
            <Mail className="h-5 w-5 text-sea-green" />
            Match Confirmation Workspace
          </DialogTitle>
          <p className="text-sm text-muted-foreground">
            İnceleyin, alanları düzenleyin ve anlık e-posta taslağı oluşturun.
          </p>
        </DialogHeader>

        <div className="grid gap-6 lg:grid-cols-2">
          <OverviewCard
            title="Cargo Overview"
            icon={Package}
            theme={cargoTheme}
            tags={effectiveCargo.tags}
            status={effectiveCargo.status}
            isEditing={cargoEditing}
            onEditToggle={() => setCargoEditing((prev) => !prev)}
            onCancel={() => {
              setCargoDraft(createCargoDraft(effectiveCargo));
              setCargoEditing(false);
            }}
            onSave={() => {
              const updated = draftToCargo(effectiveCargo, cargoDraft);
              setCargoDisplay(updated);
              setCargoDraft(createCargoDraft(updated));
              setCargoEditing(false);
            }}
            fields={[
              {
                icon: Anchor,
                label: "Yükleme Limanı",
                value: effectiveCargo.port ?? "Belirtilmedi",
                draftKey: "port",
              },
              {
                icon: Anchor,
                label: "Tahliye Limanı",
                value: effectiveCargo.dischargePort ?? effectiveCargo.destination ?? "Belirtilmedi",
                draftKey: "dischargePort",
              },
              {
                icon: Anchor,
                label: "Tahmini Değer",
                value: effectiveCargo.estimatedValue,
                draftKey: "estimatedValue",
              },
              {
                icon: Anchor,
                label: "Yük Miktarı",
                value: effectiveCargo.weight,
                draftKey: "weight",
              },
              {
                icon: Anchor,
                label: "Laycan",
                value: `${formatDate(effectiveCargo.laycanStart)} → ${formatDate(effectiveCargo.laycanEnd)}`,
                renderEditing: (
                  <div className="grid grid-cols-2 gap-2">
                    <Input
                      value={cargoDraft.laycanStart}
                      onChange={(event) =>
                        setCargoDraft((prev) => ({ ...prev, laycanStart: event.target.value }))
                      }
                      placeholder="Başlangıç"
                      className="h-9 border-0 bg-black/20 text-sm focus-visible:ring-0"
                    />
                    <Input
                      value={cargoDraft.laycanEnd}
                      onChange={(event) =>
                        setCargoDraft((prev) => ({ ...prev, laycanEnd: event.target.value }))
                      }
                      placeholder="Bitiş"
                      className="h-9 border-0 bg-black/20 text-sm focus-visible:ring-0"
                    />
                  </div>
                ),
              },
              {
                icon: Anchor,
                label: "Broker",
                value: effectiveCargo.broker ?? "Belirtilmedi",
                draftKey: "broker",
              },
            ]}
            draft={cargoDraft}
            onDraftChange={(key, value) =>
              setCargoDraft((prev) => ({
                ...prev,
                [key]: value,
              }))
            }
          />

          <OverviewCard
            title="Ship Overview"
            icon={Ship}
            theme={shipTheme}
            tags={effectiveShip.tags}
            status={effectiveShip.status}
            isEditing={shipEditing}
            onEditToggle={() => setShipEditing((prev) => !prev)}
            onCancel={() => {
              setShipDraft(createShipDraft(effectiveShip));
              setShipEditing(false);
            }}
            onSave={() => {
              const updated = draftToShip(effectiveShip, shipDraft);
              setShipDisplay(updated);
              setShipDraft(createShipDraft(updated));
              setShipEditing(false);
            }}
            fields={[
              {
                icon: Anchor,
                label: "Aktif Konum",
                value: effectiveShip.location,
                draftKey: "location",
              },
              {
                icon: Anchor,
                label: "Kapasite",
                value: effectiveShip.capacity,
                draftKey: "capacity",
              },
              {
                icon: Anchor,
                label: "Tahmini ARR",
                value: effectiveShip.estimatedARR,
                draftKey: "estimatedARR",
              },
              {
                icon: Anchor,
                label: "Açık Tarih",
                value: formatDate(effectiveShip.openDate),
                draftKey: "openDate",
              },
              {
                icon: Anchor,
                label: "Draft / DWT",
                value: `${effectiveShip.draft ? `${effectiveShip.draft} m` : "?"} • ${
                  effectiveShip.dwt ? `${effectiveShip.dwt.toLocaleString()} DWT` : "?"
                }`,
                renderEditing: (
                  <div className="grid grid-cols-2 gap-2">
                    <Input
                      value={shipDraft.draft}
                      onChange={(event) =>
                        setShipDraft((prev) => ({ ...prev, draft: event.target.value }))
                      }
                      placeholder="Draft"
                      className="h-9 border-0 bg-black/20 text-sm focus-visible:ring-0"
                    />
                    <Input
                      value={shipDraft.dwt}
                      onChange={(event) =>
                        setShipDraft((prev) => ({ ...prev, dwt: event.target.value }))
                      }
                      placeholder="DWT"
                      className="h-9 border-0 bg-black/20 text-sm focus-visible:ring-0"
                    />
                  </div>
                ),
              },
              {
                icon: Anchor,
                label: "Yük Özellikleri",
                value: (effectiveShip.gear ?? effectiveShip.tags.join(", ")) || "Belirtilmedi",
                draftKey: "gear",
              },
              {
                icon: UserRound,
                label: "Broker",
                value: effectiveShip.broker ?? "Belirtilmedi",
                draftKey: "broker",
              },
            ]}
            draft={shipDraft}
            onDraftChange={(key, value) =>
              setShipDraft((prev) => ({
                ...prev,
                [key]: value,
              }))
            }
          />
        </div>

        {combinedMatch && (
          <MatchInsightsCard
            combinedMatch={combinedMatch}
            cargoTheme={cargoTheme}
          />
        )}

        <EmailComposerCard
          emailText={emailText}
          onChange={setEmailText}
          onCopy={handleCopy}
          copied={copied}
          cargoName={effectiveCargo.name}
          shipName={effectiveShip.name}
        />
      </DialogContent>
    </Dialog>
  );
}

interface OverviewCardProps {
  title: string;
  icon: ComponentType<{ className?: string }>;
  theme: ReturnType<typeof getStatusTheme>;
  tags: string[];
  status: CargoItem["status"];
  isEditing: boolean;
  onEditToggle: () => void;
  onCancel: () => void;
  onSave: () => void;
  fields: EditableFieldConfig[];
  draft: Record<string, string>;
  onDraftChange: (key: string, value: string) => void;
}

function OverviewCard({
  title,
  icon: Icon,
  theme,
  tags,
  status,
  isEditing,
  onEditToggle,
  onCancel,
  onSave,
  fields,
  draft,
  onDraftChange,
}: OverviewCardProps) {
  return (
    <div
      className={cn(
        "flex h-full flex-col gap-4 rounded-2xl border p-5 transition-all duration-300",
        theme.hoverShadowClass
      )}
      style={{
        background: theme.cardBackground,
        borderColor: theme.cardBorder,
        boxShadow: theme.cardShadow,
      }}
    >
      <div className="flex items-center justify-between border-b border-white/10 pb-4">
        <div className="flex items-center gap-3">
          {/* @ts-ignore */}
          <Icon className="h-5 w-5" style={{ color: theme.accentHex }} />
          <div>
            <p className="text-xs uppercase tracking-[0.3em] text-muted-foreground/80">{title}</p>
            <StatusBadge variant={status} className="mt-1 uppercase">
              {status}
            </StatusBadge>
          </div>
        </div>
        <div className="flex items-center gap-2">
          {isEditing ? (
            <>
              <LiquidButton size="sm" variant="secondary" onClick={onCancel}>
                İptal
              </LiquidButton>
              <LiquidButton size="sm" variant="default" onClick={onSave}>
                Kaydet
              </LiquidButton>
            </>
          ) : (
            <LiquidButton size="sm" variant="ghost" onClick={onEditToggle}>
              Alanları Düzenle
            </LiquidButton>
          )}
        </div>
      </div>

      <div className="grid gap-3">
        {fields.map((field) => (
          <EditableField
            key={field.label}
            icon={field.icon}
            label={field.label}
            value={field.value}
            isEditing={isEditing}
            editingValue={field.draftKey ? draft[field.draftKey] : undefined}
            onChange={field.draftKey ? (value) => onDraftChange(field.draftKey!, value) : undefined}
            accentColor={theme.accentHex}
            rowBackground={theme.rowBackground}
            rowBorder={theme.rowBorder}
            customEditing={field.renderEditing}
          />
        ))}
      </div>

      {tags.length > 0 && (
        <div className="mt-auto flex flex-wrap gap-2 pt-2">
          {tags.slice(0, 6).map((tag, idx) => (
            <Tag
              key={idx}
              variant="outline"
              className="border-white/20 text-xs text-foreground/90"
            >
              {tag}
            </Tag>
          ))}
        </div>
      )}
    </div>
  );
}

function MatchInsightsCard({
  combinedMatch,
  cargoTheme,
}: {
  combinedMatch: MatchItem;
  cargoTheme: ReturnType<typeof getStatusTheme>;
}) {
  const accent = cargoTheme.accentHex;
  return (
    <div
      className="rounded-2xl border p-5 transition-all duration-300"
      style={{
        background: cargoTheme.neutralCardBackground,
        borderColor: cargoTheme.neutralCardBorder,
        boxShadow: cargoTheme.neutralCardShadow,
      }}
    >
      <div className="flex items-center justify-between border-b border-white/10 pb-3">
        <h3 className="text-sm font-semibold text-foreground">AI Match Insights</h3>
        <span className="text-[11px] uppercase tracking-[0.25em] text-muted-foreground/70">
          {combinedMatch.updatedAt ? formatDate(combinedMatch.updatedAt) : "Güncel"}
        </span>
      </div>
      <div className="mt-4 flex flex-wrap gap-2 text-[10px] uppercase tracking-[0.25em] text-muted-foreground">
        <MatchBadge active={Boolean(combinedMatch.scoreSummary.time)} accentColor={accent}>
          Zaman
        </MatchBadge>
        <MatchBadge active={Boolean(combinedMatch.scoreSummary.geo)} accentColor={accent}>
          Lokasyon
        </MatchBadge>
        <MatchBadge active={Boolean(combinedMatch.scoreSummary.capacity)} accentColor={accent}>
          Kapasite
        </MatchBadge>
      </div>
      {combinedMatch.notes && (
        <p className="mt-3 text-sm text-muted-foreground">{combinedMatch.notes}</p>
      )}
    </div>
  );
}

function EmailComposerCard({
  emailText,
  onChange,
  onCopy,
  copied,
  cargoName,
  shipName,
}: {
  emailText: string;
  onChange: (value: string) => void;
  onCopy: () => void;
  copied: boolean;
  cargoName: string;
  shipName: string;
}) {
  return (
    <div className="rounded-2xl border border-border/50 bg-black/20 p-5 shadow-inner shadow-black/20">
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-sm font-semibold text-foreground">E-posta Taslağı</h3>
          <p className="text-xs text-muted-foreground">
            {cargoName} & {shipName} için otomatik oluşturulan taslağı düzenleyin.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <LiquidButton size="sm" variant="ghost" onClick={onCopy}>
            <Copy className="mr-2 h-4 w-4" />
            {copied ? "Kopyalandı" : "Taslağı Kopyala"}
          </LiquidButton>
        </div>
      </div>
      <textarea
        value={emailText}
        onChange={(event) => onChange(event.target.value)}
        className="mt-4 h-48 w-full resize-none rounded-xl border border-white/10 bg-black/40 p-4 font-mono text-sm text-foreground outline-none focus-visible:border-sea-green/50 focus-visible:ring-0"
      />
      <div className="mt-4 flex justify-end gap-3">
        <LiquidButton size="sm" variant="ghost">
          AI Refresh
        </LiquidButton>
        <LiquidButton size="sm" variant="default">
          Gönderime Hazır
        </LiquidButton>
      </div>
    </div>
  );
}

interface EditableFieldConfig {
  icon: ComponentType<{ className?: string }>;
  label: string;
  value: string;
  draftKey?: string;
  renderEditing?: ReactNode;
}

interface EditableFieldProps {
  icon: ComponentType<{ className?: string }>;
  label: string;
  value: string;
  isEditing: boolean;
  editingValue?: string;
  onChange?: (value: string) => void;
  accentColor: string;
  rowBackground: string;
  rowBorder: string;
  customEditing?: ReactNode;
}

function EditableField({
  icon: Icon,
  label,
  value,
  isEditing,
  editingValue = "",
  onChange,
  accentColor,
  rowBackground,
  rowBorder,
  customEditing,
}: EditableFieldProps) {
  if (!isEditing) {
    return (
      <div
        className="rounded-xl border px-4 py-3 shadow-inner backdrop-blur-sm shadow-none"
        style={{
          background: rowBackground,
          borderColor: rowBorder,
          boxShadow: `0 0 12px ${accentColor}30`,
        }}
      >
        <div className="flex items-center gap-2 text-[11px] uppercase tracking-[0.3em] text-muted-foreground/70">
          {/* @ts-ignore */}
          <Icon className="h-3.5 w-3.5" style={{ color: accentColor }} />
          {label}
        </div>
        <p className="mt-2 text-sm font-semibold text-foreground">{value}</p>
      </div>
    );
  }

  return (
    <div
      className="rounded-xl px-4 py-3 shadow-inner backdrop-blur-sm"
      style={{
        background: rowBackground,
        border: `1px solid ${accentColor}55`,
        boxShadow: `0 0 18px ${accentColor}35`,
      }}
    >
      <div className="flex items-center gap-2 text-[11px] uppercase tracking-[0.3em] text-muted-foreground/70">
        {/* @ts-ignore */}
        <Icon className="h-3.5 w-3.5" style={{ color: accentColor }} />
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

function buildEmailDraft(cargo: CargoItem, ship: ShipItem) {
  return [
    `Subject: Proposed Fixture - ${cargo.name} & ${ship.name}`,
    "",
    "Merhaba,",
    "",
    "Aşağıdaki eşleşme detaylarını onayınıza sunarım:",
    "",
    `Yük: ${cargo.name}`,
    `• Tür / Ağırlık: ${cargo.type} • ${cargo.weight}`,
    `• Rota: ${cargo.port ?? "Bilgi yok"} → ${cargo.destination}`,
    `• Laycan: ${formatDate(cargo.laycanStart)} → ${formatDate(cargo.laycanEnd)}`,
    "",
    `Gemi: ${ship.name}`,
    `• Tip / Kapasite: ${ship.type} • ${ship.capacity}`,
    `• Konum: ${ship.location}`,
    `• Açık Tarih: ${formatDate(ship.openDate)}`,
    "",
    "Uygun görürseniz fixture onayınızı rica ederim.",
    "",
    "Teşekkürler,",
    "Marinsco Trading Desk",
  ].join("\n");
}

function createCargoDraft(cargo?: CargoItem | null): CargoDraft {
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

function createShipDraft(ship?: ShipItem | null): ShipDraft {
  return {
    location: ship?.location ?? "",
    capacity: ship?.capacity ?? "",
    estimatedARR: ship?.estimatedARR ?? "",
    openDate: ship?.openDate ?? "",
    draft: ship?.draft ? String(ship.draft) : "",
    dwt: ship?.dwt ? String(ship.dwt) : "",
    gear: ship?.gear ?? "",
    broker: ship?.broker ?? "",
  };
}

function draftToCargo(original: CargoItem, draft: CargoDraft): CargoItem {
  return {
    ...original,
    port: emptyToNull(draft.port),
    dischargePort: emptyToNull(draft.dischargePort),
    destination: emptyToNull(draft.dischargePort) ?? original.destination,
    estimatedValue: draft.estimatedValue || "N/A",
    weight: draft.weight || "N/A",
    laycanStart: emptyToNull(draft.laycanStart),
    laycanEnd: emptyToNull(draft.laycanEnd),
    broker: emptyToNull(draft.broker),
  };
}

function draftToShip(original: ShipItem, draft: ShipDraft): ShipItem {
  return {
    ...original,
    location: emptyToNull(draft.location) ?? original.location,
    capacity: draft.capacity || original.capacity,
    estimatedARR: draft.estimatedARR || original.estimatedARR,
    openDate: emptyToNull(draft.openDate),
    draft: draft.draft ? Number.parseFloat(draft.draft) : original.draft,
    dwt: draft.dwt ? Number.parseFloat(draft.dwt) : original.dwt,
    gear: emptyToNull(draft.gear),
    broker: emptyToNull(draft.broker),
  };
}

function emptyToNull(value: string) {
  const trimmed = value.trim();
  return trimmed.length === 0 ? null : trimmed;
}

type CargoDraft = {
  port: string;
  dischargePort: string;
  estimatedValue: string;
  weight: string;
  laycanStart: string;
  laycanEnd: string;
  broker: string;
};

type ShipDraft = {
  location: string;
  capacity: string;
  estimatedARR: string;
  openDate: string;
  draft: string;
  dwt: string;
  gear: string;
  broker: string;
};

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

const formatter = new Intl.DateTimeFormat("tr-TR", {
  day: "2-digit",
  month: "short",
  year: "numeric",
});

function formatDate(value?: string | null) {
  if (!value) return "Belirtilmedi";
  const parsed = new Date(value);
  if (Number.isNaN(parsed.getTime())) return value;
  return formatter.format(parsed);
}

