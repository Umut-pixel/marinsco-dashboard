import { createHash, randomUUID } from "crypto";
import { CargoDataRow, CargoItem } from "@/lib/types/database";

function formatWeight(quantity: number | null): string {
  if (!quantity) return "N/A";
  return `${quantity.toLocaleString()} MT`;
}

function determineCargoType(row: CargoDataRow): string {
  const name = row.CargoName?.toLowerCase() || "";

  if (name.includes("container")) return "Container";
  if (name.includes("grain") || name.includes("wheat") || name.includes("corn")) return "Bulk";
  if (name.includes("lng") || name.includes("gas")) return "LNG";
  if (name.includes("oil") || name.includes("crude")) return "Bulk";
  if (name.includes("frozen") || name.includes("reefer")) return "Refrigerated";

  return "General";
}

function determineStatus(row: CargoDataRow): "excellent" | "good" | "medium" | "low" {
  const score =
    (row.QuantityMT ? 1 : 0) +
    (row.Port ? 1 : 0) +
    (row.DischargePort ? 1 : 0) +
    (row.LaycanStart ? 1 : 0);

  if (score >= 4) return "excellent";
  if (score >= 3) return "good";
  if (score >= 2) return "medium";
  return "low";
}

function generateTags(row: CargoDataRow): string[] {
  const tags: string[] = [];

  if (row.CargoName) {
    const nameTags = row.CargoName.split(/[\s,]+/).slice(0, 2);
    tags.push(...nameTags);
  }
  if (row.Broker) tags.push(row.Broker);
  if (row.Port) tags.push(row.Port);
  if (row.StowageFactor) tags.push(`SF: ${row.StowageFactor}`);

  return tags.slice(0, 4);
}

function determineConnection(): "very-strong" | "strong" | "good" | "weak" {
  return "good";
}

function estimateValue(quantity: number | null, stowageFactor: number | null): string {
  if (!quantity) return "N/A";

  const basePrice = 50;
  const total = quantity * basePrice;

  if (total >= 1_000_000) return `$${(total / 1_000_000).toFixed(1)}M-$${((total * 1.5) / 1_000_000).toFixed(1)}M`;
  if (total >= 500_000) return `$${(total / 1_000).toFixed(0)}K-$${((total * 1.5) / 1_000).toFixed(0)}K`;
  return `$${(total / 1_000).toFixed(0)}K-$${((total * 1.2) / 1_000).toFixed(0)}K`;
}

/**
 * Generate a STABLE unique id for a cargo row.
 * We avoid using random ids as keys, and we cannot rely on MailID being unique.
 * Hash a subset of stable fields so React keys remain consistent across renders.
 */
function stableCargoId(row: CargoDataRow): string {
  const base =
    `${row.MailID ?? ""}|${row.EmailDate ?? ""}|${row.CargoName ?? ""}|` +
    `${row.Port ?? ""}|${row.DischargePort ?? ""}|${row.LaycanStart ?? ""}|${row.LaycanEnd ?? ""}`;
  const h = createHash("sha1").update(base).digest("hex");
  // Prefer MailID when present to keep it human-readable; append short hash to ensure uniqueness
  const short = h.slice(0, 10);
  return row.MailID ? `${row.MailID}__${short}` : short;
}

export function transformCargoData(row: CargoDataRow): CargoItem {
  return {
    id: stableCargoId(row) || randomUUID(),
    name: row.CargoName || "Unknown Cargo",
    type: determineCargoType(row),
    weight: formatWeight(row.QuantityMT),
    destination: row.DischargePort || "TBD",
    status: determineStatus(row),
    estimatedValue: estimateValue(row.QuantityMT, row.StowageFactor),
    connection: determineConnection(),
    tags: generateTags(row),
    quantityMT: row.QuantityMT,
    stowageFactor: row.StowageFactor,
    port: row.Port,
    dischargePort: row.DischargePort,
    laycanStart: row.LaycanStart,
    laycanEnd: row.LaycanEnd,
    broker: row.Broker,
    emailDate: row.EmailDate,
    mailId: row.MailID,
    remarks: row.Remarks ?? undefined,
  };
}
