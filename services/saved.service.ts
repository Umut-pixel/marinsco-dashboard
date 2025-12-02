/**
 * Saved Service
 * Handles saved cargo and ships operations
 */

import { BaseService } from "./base.service";
import type { SavedItem, CargoItem, ShipItem } from "@/lib/types";
import { cargoService } from "./cargo.service";
import { shipService } from "./ship.service";

export interface SavedFilters {
  type?: "cargo" | "ship";
  status?: string;
}

export class SavedService extends BaseService {
  private readonly TABLE_NAME = "saved";

  /**
   * Get all saved items
   */
  async getSavedItems(filters?: SavedFilters): Promise<SavedItem[]> {
    try {
      let query = this.supabase
        .from(this.TABLE_NAME)
        .select("*")
        .order("matched_at", { ascending: false });

      // Apply filters
      if (filters?.type === "cargo") {
        query = query.not("cargo_id", "is", null);
      } else if (filters?.type === "ship") {
        query = query.not("ship_id", "is", null);
      }

      if (filters?.status) {
        query = query.eq("status", filters.status);
      }

      const { data, error } = await query;

      if (error) throw error;

      return (data || []) as SavedItem[];
    } catch (error) {
      return this.handleError(error, "SavedService.getSavedItems");
    }
  }

  /**
   * Get saved cargo with details
   */
  async getSavedCargo(): Promise<CargoItem[]> {
    try {
      const savedItems = await this.getSavedItems({ type: "cargo" });
      
      const cargoIds = savedItems
        .map((item) => item.cargo_id)
        .filter((id) => id != null) as (string | number)[];

      if (cargoIds.length === 0) return [];

      return await cargoService.getCargoByIds(cargoIds);
    } catch (error) {
      return this.handleError(error, "SavedService.getSavedCargo");
    }
  }

  /**
   * Get saved ships with details
   */
  async getSavedShips(): Promise<ShipItem[]> {
    try {
      const savedItems = await this.getSavedItems({ type: "ship" });
      
      const shipIds = savedItems
        .map((item) => item.ship_id)
        .filter((id) => id != null) as (string | number)[];

      if (shipIds.length === 0) return [];

      return await shipService.getShipsByIds(shipIds);
    } catch (error) {
      return this.handleError(error, "SavedService.getSavedShips");
    }
  }

  /**
   * Check if cargo is saved
   */
  async isCargoSaved(cargoId: string | number): Promise<boolean> {
    try {
      const { data, error } = await this.supabase
        .from(this.TABLE_NAME)
        .select("id")
        .eq("cargo_id", cargoId)
        .maybeSingle();

      if (error) throw error;

      return !!data;
    } catch (error) {
      return this.handleError(error, "SavedService.isCargoSaved");
    }
  }

  /**
   * Check if ship is saved
   */
  async isShipSaved(shipId: string | number): Promise<boolean> {
    try {
      const { data, error } = await this.supabase
        .from(this.TABLE_NAME)
        .select("id")
        .eq("ship_id", shipId)
        .maybeSingle();

      if (error) throw error;

      return !!data;
    } catch (error) {
      return this.handleError(error, "SavedService.isShipSaved");
    }
  }

  /**
   * Save cargo
   */
  async saveCargo(cargoId: string | number): Promise<SavedItem> {
    try {
      const { data, error } = await this.supabase
        .from(this.TABLE_NAME)
        .insert({
          cargo_id: String(cargoId),
          status: "active",
          matched_at: new Date().toISOString(),
        } as any)
        .select()
        .single();

      if (error) throw error;

      return data as SavedItem;
    } catch (error) {
      return this.handleError(error, "SavedService.saveCargo");
    }
  }

  /**
   * Save ship
   */
  async saveShip(shipId: string | number): Promise<SavedItem> {
    try {
      const { data, error } = await this.supabase
        .from(this.TABLE_NAME)
        .insert({
          ship_id: String(shipId),
          status: "active",
          matched_at: new Date().toISOString(),
        } as any)
        .select()
        .single();

      if (error) throw error;

      return data as SavedItem;
    } catch (error) {
      return this.handleError(error, "SavedService.saveShip");
    }
  }

  /**
   * Unsave cargo
   */
  async unsaveCargo(cargoId: string | number): Promise<void> {
    try {
      const { error } = await this.supabase
        .from(this.TABLE_NAME)
        .delete()
        .eq("cargo_id", cargoId);

      if (error) throw error;
    } catch (error) {
      return this.handleError(error, "SavedService.unsaveCargo");
    }
  }

  /**
   * Unsave ship
   */
  async unsaveShip(shipId: string | number): Promise<void> {
    try {
      const { error } = await this.supabase
        .from(this.TABLE_NAME)
        .delete()
        .eq("ship_id", shipId);

      if (error) throw error;
    } catch (error) {
      return this.handleError(error, "SavedService.unsaveShip");
    }
  }

  /**
   * Toggle save for cargo
   */
  async toggleCargo(cargoId: string | number): Promise<boolean> {
    try {
      const isSaved = await this.isCargoSaved(cargoId);

      if (isSaved) {
        await this.unsaveCargo(cargoId);
        return false;
      } else {
        await this.saveCargo(cargoId);
        return true;
      }
    } catch (error) {
      return this.handleError(error, "SavedService.toggleCargo");
    }
  }

  /**
   * Toggle save for ship
   */
  async toggleShip(shipId: string | number): Promise<boolean> {
    try {
      const isSaved = await this.isShipSaved(shipId);

      if (isSaved) {
        await this.unsaveShip(shipId);
        return false;
      } else {
        await this.saveShip(shipId);
        return true;
      }
    } catch (error) {
      return this.handleError(error, "SavedService.toggleShip");
    }
  }
}

// Export singleton instance
export const savedService = new SavedService();

