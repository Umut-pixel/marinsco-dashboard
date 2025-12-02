/**
 * Ship Service
 * Handles all ship-related data operations
 */

import { BaseService } from "./base.service";
import type {
  ShipItem,
  ShipDataRow,
  PaginatedResponse,
  PaginationParams,
} from "@/lib/types";
import { transformShipData } from "@/lib/api/ships";
import { expandGeoTerms, buildOrExpression } from "@/lib/utils";

export interface ShipFilters {
  search?: string;
  minDwt?: number;
  maxDwt?: number;
  shipType?: string;
  openArea?: string;
  openDateFrom?: string;
  openDateTo?: string;
  flag?: string;
  builtyear?: number;
}

export class ShipService extends BaseService {
  private readonly TABLE_NAME = "shipdata";

  /**
   * Fetch paginated ships with filters
   */
  async getShips(
    filters?: ShipFilters,
    pagination?: PaginationParams
  ): Promise<PaginatedResponse<ShipItem>> {
    try {
      const { page, limit, offset } = this.parsePaginationParams(pagination);

      // Build query
      let query = this.supabase
        .from(this.TABLE_NAME)
        .select("*", { count: "exact" });

      // Apply filters
      query = this.applyFilters(query, filters);

      // Sort by newest first (id DESC), then by EmailDate DESC
      query = query.order("id", { ascending: false });
      query = query.order("EmailDate", { ascending: false, nullsFirst: false });

      // Apply pagination
      query = query.range(offset, offset + limit - 1);

      const { data, error, count } = await query;

      if (error) throw error;

      const ships = (data || []).map(transformShipData);
      const total = count ?? 0;

      return this.createPaginatedResponse(ships, total, page, limit);
    } catch (error) {
      return this.handleError(error, "ShipService.getShips");
    }
  }

  /**
   * Get single ship by ID or identifier
   */
  async getShipById(id: string | number): Promise<ShipItem | null> {
    try {
      // Try numeric ID first
      if (typeof id === "number" || /^\d+$/.test(String(id))) {
        const { data, error } = await this.supabase
          .from(this.TABLE_NAME)
          .select("*")
          .eq("id", Number(id))
          .single();

        if (!error && data) {
          return transformShipData(data as ShipDataRow);
        }
      }

      // Try MailID match
      const { data, error } = await this.supabase
        .from(this.TABLE_NAME)
        .select("*")
        .eq("MailID", String(id))
        .maybeSingle();

      if (error) throw error;
      if (!data) return null;

      return transformShipData(data as ShipDataRow);
    } catch (error) {
      return this.handleError(error, "ShipService.getShipById");
    }
  }

  /**
   * Get multiple ships by IDs
   */
  async getShipsByIds(ids: (string | number)[]): Promise<ShipItem[]> {
    try {
      if (ids.length === 0) return [];

      const { data, error } = await this.supabase
        .from(this.TABLE_NAME)
        .select("*")
        .in("id", ids);

      if (error) throw error;

      return (data || []).map(transformShipData);
    } catch (error) {
      return this.handleError(error, "ShipService.getShipsByIds");
    }
  }

  /**
   * Apply filters to query
   */
  private applyFilters(
    query: any,
    filters?: ShipFilters
  ): any {
    if (!filters) return query;

    // Search filter (ship name, type, flag)
    if (filters.search) {
      const searchTerm = `%${filters.search}%`;
      query = query.or(
        `shipName.ilike.${searchTerm},shipType.ilike.${searchTerm},flag.ilike.${searchTerm}`
      );
    }

    // DWT range
    if (filters.minDwt !== undefined) {
      query = query.gte("DWT", filters.minDwt);
    }
    if (filters.maxDwt !== undefined) {
      query = query.lte("DWT", filters.maxDwt);
    }

    // Ship type
    if (filters.shipType) {
      query = query.ilike("shipType", `%${filters.shipType}%`);
    }

    // Open area with geographic expansion
    if (filters.openArea) {
      const geoTerms = expandGeoTerms(filters.openArea);
      if (geoTerms.length > 1) {
        const orExpr = buildOrExpression(["OpenArea"], geoTerms);
        query = query.or(orExpr);
      } else {
        query = query.ilike("OpenArea", `%${filters.openArea}%`);
      }
    }

    // Open date range
    if (filters.openDateFrom) {
      query = query.gte("OpenDate", filters.openDateFrom);
    }
    if (filters.openDateTo) {
      query = query.lte("OpenDate", filters.openDateTo);
    }

    // Flag
    if (filters.flag) {
      query = query.ilike("flag", `%${filters.flag}%`);
    }

    // Build year
    if (filters.builtyear) {
      query = query.eq("builtyear", filters.builtyear);
    }

    return query;
  }
}

// Export singleton instance
export const shipService = new ShipService();

