/**
 * Services Barrel Export
 * Centralized export for all service classes
 */

export { getSupabaseClient, resetSupabaseClient } from "./supabase.service";
export { BaseService } from "./base.service";

export { ShipService, shipService } from "./ship.service";
export type { ShipFilters } from "./ship.service";

export { CargoService, cargoService } from "./cargo.service";
export type { CargoFilters } from "./cargo.service";

export { MatchService, matchService } from "./match.service";
export type { MatchFilters } from "./match.service";

export { SavedService, savedService } from "./saved.service";
export type { SavedFilters } from "./saved.service";

