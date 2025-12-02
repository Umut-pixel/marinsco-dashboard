/**
 * Match Service
 * Handles matching operations between cargo and ships
 */

import { BaseService } from "./base.service";
import type {
  MatchItem,
  ParsingDataRow,
  PaginatedResponse,
  PaginationParams,
  RankedShip,
  ShipItem,
} from "@/lib/types";
import { transformMatch, sortMatchesByCompatibility } from "@/lib/api/matches";
import { shipService } from "./ship.service";
import { cargoService } from "./cargo.service";

export interface MatchFilters {
  cargoId?: string | number;
  shipId?: string | number;
  minScore?: number;
  result?: string;
}

export class MatchService extends BaseService {
  private readonly TABLE_NAME = "parsingdata";

  /**
   * Fetch paginated matches with filters
   */
  async getMatches(
    filters?: MatchFilters,
    pagination?: PaginationParams
  ): Promise<PaginatedResponse<MatchItem>> {
    try {
      const { page, limit, offset } = this.parsePaginationParams(pagination);

      // Build query
      let query = this.supabase
        .from(this.TABLE_NAME)
        .select("*", { count: "exact" });

      // Apply filters
      query = this.applyFilters(query, filters);

      // Sort by id descending (newest first)
      query = query.order("id", { ascending: false });

      // Apply pagination
      query = query.range(offset, offset + limit - 1);

      const { data, error, count } = await query;

      if (error) throw error;

      const matches = (data || []).map(transformMatch);
      const total = count ?? 0;

      return this.createPaginatedResponse(matches, total, page, limit);
    } catch (error) {
      return this.handleError(error, "MatchService.getMatches");
    }
  }

  /**
   * Get matches for a specific cargo
   */
  async getMatchesForCargo(
    cargoId: string | number,
    pagination?: PaginationParams
  ): Promise<PaginatedResponse<MatchItem>> {
    return this.getMatches({ cargoId }, pagination);
  }

  /**
   * Get matches for a specific ship
   */
  async getMatchesForShip(
    shipId: string | number,
    pagination?: PaginationParams
  ): Promise<PaginatedResponse<MatchItem>> {
    return this.getMatches({ shipId }, pagination);
  }

  /**
   * Get ranked ships for a cargo based on compatibility score
   */
  async getRankedShipsForCargo(
    cargoId: string | number
  ): Promise<RankedShip[]> {
    try {
      // Fetch all matches for this cargo
      const { data: matches, error } = await this.supabase
        .from(this.TABLE_NAME)
        .select("*")
        .or(
          `cargo_id.eq.${cargoId},cargoId.eq.${cargoId},cargoID.eq.${cargoId}`
        );

      if (error) throw error;
      if (!matches || matches.length === 0) return [];

      // Calculate weighted scores and get ship details
      const rankedShips: RankedShip[] = [];

      for (const match of matches) {
        const row = match as ParsingDataRow;
        
        // Calculate weighted score
        const score = this.calculateWeightedScore(row);

        // Get ship details
        const shipIdentifier = row.ship_id || row.shipId || row.shipID;
        if (!shipIdentifier) continue;

        const ship = await shipService.getShipById(shipIdentifier);
        if (!ship) continue;

        // Extract breakdown
        const breakdown = {
          capacity: this.normalizeMatchValue(row.capacity_match) >= 0.7,
          time: this.normalizeMatchValue(row.time_match) >= 0.7,
          geo: this.normalizeMatchValue(row.geo_match) >= 0.7,
          technical: ["FULL_MATCH", "MATCH", "EXACT", "CONFIRMED"].includes(
            row.overall_result?.toUpperCase() ?? ""
          ),
        };

        rankedShips.push({
          ship,
          score,
          breakdown,
          overallResult: row.overall_result || "UNKNOWN",
          matchId: String(row.id),
        });
      }

      // Sort by score descending
      return rankedShips.sort((a, b) => b.score - a.score);
    } catch (error) {
      return this.handleError(error, "MatchService.getRankedShipsForCargo");
    }
  }

  /**
   * Normalize match value to 0-1 scale
   */
  private normalizeMatchValue(
    value: boolean | number | string | null | undefined
  ): number {
    if (value === null || value === undefined) return 0;
    if (typeof value === "boolean") return value ? 1 : 0;
    if (typeof value === "number") return Math.max(0, Math.min(1, value));
    if (typeof value === "string") {
      const parsed = parseFloat(value);
      return isNaN(parsed) ? 0 : Math.max(0, Math.min(1, parsed));
    }
    return 0;
  }

  /**
   * Calculate weighted compatibility score
   */
  private calculateWeightedScore(match: ParsingDataRow): number {
    const capacityScore = this.normalizeMatchValue(match.capacity_match);
    const timeScore = this.normalizeMatchValue(match.time_match);
    const geoScore = this.normalizeMatchValue(match.geo_match);

    const technicalScore = ["FULL_MATCH", "MATCH", "EXACT", "CONFIRMED"].includes(
      match.overall_result?.toUpperCase() ?? ""
    )
      ? 1
      : 0;

    return (
      capacityScore * 0.35 +
      timeScore * 0.3 +
      geoScore * 0.2 +
      technicalScore * 0.15
    );
  }

  /**
   * Apply filters to query
   */
  private applyFilters(query: any, filters?: MatchFilters): any {
    if (!filters) return query;

    // Cargo ID filter
    if (filters.cargoId !== undefined) {
      query = query.or(
        `cargo_id.eq.${filters.cargoId},cargoId.eq.${filters.cargoId},cargoID.eq.${filters.cargoId}`
      );
    }

    // Ship ID filter
    if (filters.shipId !== undefined) {
      query = query.or(
        `ship_id.eq.${filters.shipId},shipId.eq.${filters.shipId},shipID.eq.${filters.shipId}`
      );
    }

    // Result filter
    if (filters.result) {
      query = query.ilike("overall_result", `%${filters.result}%`);
    }

    return query;
  }
}

// Export singleton instance
export const matchService = new MatchService();

