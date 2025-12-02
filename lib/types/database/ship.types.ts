/**
 * Ship-related type definitions
 * @module lib/types/database/ship
 */

/**
 * Raw ship data row from Supabase shipdata table
 */
export interface ShipDataRow {
  id?: string | null;
  MailID: string | null;
  shipName: string | null;
  DWT: number | null;
  DWWC: number | null;
  SummerDraft: number | null;
  Position: string | null;
  Open_Date: string | null;
  Holds: number | null;
  Gear: string | null;
  GrabFitted: boolean | null;
  EmailDate: string | null;
  Remarks: string | null;
  Broker: string | null;
}

/**
 * Transformed ship item for UI display
 */
export interface ShipItem {
  id: string;
  name: string;
  type: string;
  capacity: string;
  status: "excellent" | "good" | "medium" | "low";
  location: string;
  estimatedARR: string;
  connection: "very-strong" | "strong" | "good" | "weak";
  tags: string[];
  dwt?: number | null;
  draft?: number | null;
  holds?: number | null;
  gear?: string | null;
  grabFitted?: boolean | null;
  openDate?: string | null;
  mailId?: string | null;
  emailDate?: string | null;
  remarks?: string | null;
  dwwc?: number | null;
  broker?: string | null;
  matchResult?: string | null;
  matchLabel?: string | null;
  matchRank?: number | null;
  matchUpdatedAt?: string | null;
}

/**
 * Ship filters for querying
 */
export interface ShipFilters {
  search?: string;
  minDwt?: number;
  maxDwt?: number;
  location?: string;
  openDateFrom?: string;
  openDateTo?: string;
  gear?: string;
  grabFitted?: boolean;
}

