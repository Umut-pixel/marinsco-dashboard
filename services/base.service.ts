/**
 * Base Service
 * Common utilities for all service classes
 */

import { getSupabaseClient } from "./supabase.service";
import type { PaginationParams, PaginatedResponse } from "@/lib/types";

export abstract class BaseService {
  protected get supabase() {
    return getSupabaseClient();
  }

  /**
   * Handle API errors consistently
   */
  protected handleError(error: unknown, context: string): never {
    console.error(`[${context}] Error:`, error);
    
    if (error instanceof Error) {
      throw new Error(`${context}: ${error.message}`);
    }
    
    throw new Error(`${context}: Unknown error occurred`);
  }

  /**
   * Create paginated response structure
   */
  protected createPaginatedResponse<T>(
    data: T[],
    total: number,
    page: number,
    limit: number
  ): PaginatedResponse<T> {
    return {
      data,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
        hasMore: page * limit < total,
      },
    };
  }

  /**
   * Parse pagination parameters
   */
  protected parsePaginationParams(params?: PaginationParams): {
    page: number;
    limit: number;
    offset: number;
  } {
    const page = Math.max(1, params?.page ?? 1);
    const limit = Math.min(100, Math.max(1, params?.limit ?? 20));
    const offset = (page - 1) * limit;

    return { page, limit, offset };
  }
}

