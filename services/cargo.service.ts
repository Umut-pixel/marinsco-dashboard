/**
 * Cargo Service
 * Handles all cargo-related data operations
 */

import { BaseService } from "./base.service";
import type {
  CargoItem,
  CargoDataRow,
  PaginatedResponse,
  PaginationParams,
} from "@/lib/types";
import { transformCargoData } from "@/lib/api/cargo";
import { expandGeoTerms, buildOrExpression } from "@/lib/utils";

export interface CargoFilters {
  search?: string;
  minQuantity?: number;
  maxQuantity?: number;
  cargoType?: string;
  loadPort?: string;
  dischargePort?: string;
  laycanStart?: string;
  laycanEnd?: string;
}

export class CargoService extends BaseService {
  private readonly TABLE_NAME = "cargodata";

  /**
   * Fetch paginated cargo with filters
   */
  async getCargo(
    filters?: CargoFilters,
    pagination?: PaginationParams
  ): Promise<PaginatedResponse<CargoItem>> {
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

      const cargo = (data || []).map(transformCargoData);
      const total = count ?? 0;

      return this.createPaginatedResponse(cargo, total, page, limit);
    } catch (error) {
      return this.handleError(error, "CargoService.getCargo");
    }
  }

  /**
   * Get single cargo by ID or identifier
   */
  async getCargoById(id: string | number): Promise<CargoItem | null> {
    try {
      // Try numeric ID first
      if (typeof id === "number" || /^\d+$/.test(String(id))) {
        const { data, error } = await this.supabase
          .from(this.TABLE_NAME)
          .select("*")
          .eq("id", Number(id))
          .single();

        if (!error && data) {
          return transformCargoData(data as CargoDataRow);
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

      return transformCargoData(data as CargoDataRow);
    } catch (error) {
      return this.handleError(error, "CargoService.getCargoById");
    }
  }

  /**
   * Get multiple cargo by IDs
   */
  async getCargoByIds(ids: (string | number)[]): Promise<CargoItem[]> {
    try {
      if (ids.length === 0) return [];

      const { data, error } = await this.supabase
        .from(this.TABLE_NAME)
        .select("*")
        .in("id", ids);

      if (error) throw error;

      return (data || []).map(transformCargoData);
    } catch (error) {
      return this.handleError(error, "CargoService.getCargoByIds");
    }
  }

  /**
   * Apply filters to query
   */
  private applyFilters(
    query: any,
    filters?: CargoFilters
  ): any {
    if (!filters) return query;

    // Search filter (cargo name, type)
    if (filters.search) {
      const searchTerm = `%${filters.search}%`;
      query = query.or(
        `cargoName.ilike.${searchTerm},cargoType.ilike.${searchTerm}`
      );
    }

    // Quantity range
    if (filters.minQuantity !== undefined) {
      query = query.gte("Quantity", filters.minQuantity);
    }
    if (filters.maxQuantity !== undefined) {
      query = query.lte("Quantity", filters.maxQuantity);
    }

    // Cargo type
    if (filters.cargoType) {
      query = query.ilike("cargoType", `%${filters.cargoType}%`);
    }

    // Load port with geographic expansion
    if (filters.loadPort) {
      const geoTerms = expandGeoTerms(filters.loadPort);
      if (geoTerms.length > 1) {
        const orExpr = buildOrExpression(["LoadPort"], geoTerms);
        query = query.or(orExpr);
      } else {
        query = query.ilike("LoadPort", `%${filters.loadPort}%`);
      }
    }

    // Discharge port with geographic expansion
    if (filters.dischargePort) {
      const geoTerms = expandGeoTerms(filters.dischargePort);
      if (geoTerms.length > 1) {
        const orExpr = buildOrExpression(["DischargePort"], geoTerms);
        query = query.or(orExpr);
      } else {
        query = query.ilike("DischargePort", `%${filters.dischargePort}%`);
      }
    }

    // Laycan range
    if (filters.laycanStart) {
      query = query.gte("LaycanStart", filters.laycanStart);
    }
    if (filters.laycanEnd) {
      query = query.lte("LaycanEnd", filters.laycanEnd);
    }

    return query;
  }
}

// Export singleton instance
export const cargoService = new CargoService();

