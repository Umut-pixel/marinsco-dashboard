/**
 * Database types barrel export
 * @module lib/types/database
 */

// Ship types
export type {
  ShipDataRow,
  ShipItem,
  ShipFilters,
} from './ship.types';

// Cargo types
export type {
  CargoDataRow,
  CargoItem,
  CargoFilters,
} from './cargo.types';

// Match types
export type {
  ParsingDataRow,
  MatchItem,
  RankedShip,
  MatchConnection,
  MatchStatus,
} from './match.types';

// Saved types
export type {
  SavedItem,
  SavedItemType,
  CheckSavedRequest,
  CheckSavedResponse,
} from './saved.types';

// Import types for interfaces below
import type { CargoItem } from './cargo.types';
import type { ShipItem } from './ship.types';
import type { MatchItem } from './match.types';

// Common API types
export interface PaginationParams {
  page?: number;
  limit?: number;
}

export interface PaginatedResponse<T> {
  data: T[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
    hasMore: boolean;
  };
}

// Legacy API response format (for backward compatibility)
export interface LegacyPaginatedResponse<T> {
  data: T[];
  total: number;
  page: number;
  pageSize: number;
  hasMore: boolean;
}

export interface CargoDetailPayload {
  cargo: CargoItem | null;
  matches: MatchItem[];
  relatedShips: ShipItem[];
}

export interface ShipDetailPayload {
  ship: ShipItem | null;
  matches: MatchItem[];
  relatedCargo: CargoItem[];
}

