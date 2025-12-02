/**
 * Supabase Client Service
 * Centralized Supabase client configuration
 */

import { createClient } from "@supabase/supabase-js";
import { env } from "@/lib/config";

// Singleton Supabase client
let supabaseClient: ReturnType<typeof createClient> | null = null;

/**
 * Get or create Supabase client instance
 */
export function getSupabaseClient() {
  if (!supabaseClient) {
    supabaseClient = createClient(
      env.supabase.url,
      env.supabase.anonKey,
      {
        auth: {
          persistSession: false,
          autoRefreshToken: false,
        },
      }
    );
  }
  return supabaseClient;
}

/**
 * Reset Supabase client (useful for testing)
 */
export function resetSupabaseClient() {
  supabaseClient = null;
}

