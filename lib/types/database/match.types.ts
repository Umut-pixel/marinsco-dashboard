/**
 * Match and parsing data type definitions
 * @module lib/types/database/match
 */

/**
 * Raw parsing data row from Supabase parsingdata table
 */
export interface ParsingDataRow {
  id: string;
  ship_id: string;
  cargo_id: string;
  shipId?: string | null;
  cargoId?: string | null;
  shipID?: string | null;
  cargoID?: string | null;
  ship_name: string | null;
  ship_type: string | null;
  overall_result: string | null;
  missing_fields: string | null;
  notes: string | null;
  time_match: boolean | number | string | null;
  geo_match: boolean | number | string | null;
  capacity_match: boolean | number | string | null;
  parsing_score?: number | null;
  calculated_score?: number | null;
  updated_at: string | null;
}

/**
 * Transformed match item for UI display
 */
export interface MatchItem {
  id: string;
  shipId: string;
  cargoId: string;
  name: string;
  type: string;
  connection: "very-strong" | "strong" | "good" | "weak";
  tags: string[];
  notes?: string | null;
  scoreSummary: {
    time?: boolean | number | string | null;
    geo?: boolean | number | string | null;
    capacity?: boolean | number | string | null;
  };
  updatedAt?: string | null;
  overallResult?: string | null;
  compatibilityRank: number;
  compatibilityLabel: string;
}

/**
 * Ranked ship with compatibility score for a specific cargo
 */
export interface RankedShip {
  ship: import('./ship.types').ShipItem;
  score: number;
  breakdown: {
    capacity: boolean;
    time: boolean;
    geo: boolean;
    technical: boolean;
  };
  overallResult: string;
  matchId: string;
}

/**
 * Match connection strength type
 */
export type MatchConnection = "very-strong" | "strong" | "good" | "weak";

/**
 * Match status type
 */
export type MatchStatus = "excellent" | "good" | "medium" | "low";

