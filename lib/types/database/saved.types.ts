/**
 * Saved items (bookmarks) type definitions
 * @module lib/types/database/saved
 */

/**
 * Saved item row from Supabase saved table
 */
export interface SavedItem {
  id?: string;
  cargo_id: string | null;
  ship_id: string | null;
  cargo_identifier?: string | null;
  ship_identifier?: string | null;
  status?: string;
  matched_at?: string;
  created_at?: string;
}

/**
 * Saved item type discriminator
 */
export type SavedItemType = 'cargo' | 'ship';

/**
 * Check saved item request
 */
export interface CheckSavedRequest {
  cargoIdentifier?: string;
  shipIdentifier?: string;
}

/**
 * Check saved item response
 */
export interface CheckSavedResponse {
  saved: boolean;
  item?: SavedItem;
}

