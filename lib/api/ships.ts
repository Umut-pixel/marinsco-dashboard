import { createHash, randomUUID } from "crypto";
import type { ShipDataRow, ShipItem } from "@/lib/types";

function formatCapacity(dwt: number | null): string {
  if (!dwt) return "N/A";
  if (dwt >= 100000) return `${(dwt / 1000).toFixed(0)}k DWT`;
  return `${dwt.toLocaleString()} DWT`;
}

function determineShipType(row: ShipDataRow): string {
  const gear = row.Gear?.toLowerCase() || "";

  if (gear.includes("container")) return "Container Ship";
  if (gear.includes("bulk")) return "Bulk Carrier";
  if (gear.includes("tanker")) return "Tanker";
  if (gear.includes("reefer")) return "Reefer Ship";
  if (row.GrabFitted) return "Grab Fitted Vessel";

  return "General Cargo";
}

function determineStatus(row: ShipDataRow): "excellent" | "good" | "medium" | "low" {
  const score =
    (row.DWT ? 1 : 0) +
    (row.Position ? 1 : 0) +
    (row.Open_Date ? 1 : 0);

  if (score >= 3) return "excellent";
  if (score >= 2) return "good";
  if (score >= 1) return "medium";
  return "low";
}

function generateTags(row: ShipDataRow): string[] {
  const tags: string[] = [];

  if (row.Gear) tags.push(row.Gear);
  if (row.GrabFitted) tags.push("Grab Fitted");
  if (row.Holds) tags.push(`${row.Holds} Holds`);
  if (row.Position) {
    const locationTags = row.Position.split(",").map((part) => part.trim()).slice(0, 2);
    tags.push(...locationTags);
  }

  return tags.slice(0, 4);
}

function determineConnection(): "very-strong" | "strong" | "good" | "weak" {
  return "good";
}

export function transformShipData(row: ShipDataRow): ShipItem {
  // Generate a STABLE unique id for ship rows to be used as React keys
  const base =
    `${row.MailID ?? ""}|${row.EmailDate ?? ""}|${row.shipName ?? ""}|` +
    `${row.Position ?? ""}|${row.DWT ?? ""}|${row.Gear ?? ""}`;
  const h = createHash("sha1").update(base).digest("hex");
  const short = h.slice(0, 10);

  return {
    id: (row.MailID ? `${row.MailID}__${short}` : short) || randomUUID(),
    name: row.shipName || "Unknown Ship",
    type: determineShipType(row),
    capacity: formatCapacity(row.DWT),
    status: determineStatus(row),
    location: row.Position || "Unknown Location",
    estimatedARR: row.DWT ? `$${(row.DWT * 1000).toLocaleString()}` : "N/A",
    connection: determineConnection(),
    tags: generateTags(row),
    dwt: row.DWT,
    draft: row.SummerDraft,
    holds: row.Holds,
    gear: row.Gear,
    grabFitted: row.GrabFitted,
    openDate: row.Open_Date,
    mailId: row.MailID,
    emailDate: row.EmailDate,
    remarks: row.Remarks ?? undefined,
    broker: row.Broker ?? undefined,
    dwwc: row.DWWC,
  };
}
