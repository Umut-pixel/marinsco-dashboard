/**
 * Cargo-related type definitions
 * @module lib/types/database/cargo
 */

/**
 * Raw cargo data row from Supabase cargodata table
 */
export interface CargoDataRow {
  id?: string | null;
  MailID: string | null;
  EmailDate: string | null;
  CargoName: string | null;
  QuantityMT: number | null;
  StowageFactor: number | null;
  Port: string | null;
  DischargePort: string | null;
  LaycanStart: string | null;
  LaycanEnd: string | null;
  Broker: string | null;
  Remarks: string | null;
}

/**
 * Transformed cargo item for UI display
 */
export interface CargoItem {
  id: string;
  name: string;
  type: string;
  weight: string;
  destination: string;
  status: "excellent" | "good" | "medium" | "low";
  estimatedValue: string;
  connection: "very-strong" | "strong" | "good" | "weak";
  tags: string[];
  quantityMT?: number | null;
  stowageFactor?: number | null;
  port?: string | null;
  dischargePort?: string | null;
  laycanStart?: string | null;
  laycanEnd?: string | null;
  broker?: string | null;
  emailDate?: string | null;
  mailId?: string | null;
  remarks?: string | null;
  matchResult?: string | null;
  matchLabel?: string | null;
  matchRank?: number | null;
  matchUpdatedAt?: string | null;
}

/**
 * Cargo filters for querying
 */
export interface CargoFilters {
  search?: string;
  minQuantity?: number;
  maxQuantity?: number;
  port?: string;
  dischargePort?: string;
  laycanFrom?: string;
  laycanTo?: string;
}

