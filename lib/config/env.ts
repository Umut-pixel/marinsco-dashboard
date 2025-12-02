/**
 * Environment configuration with validation
 * @module lib/config/env
 */

/**
 * Validates that a required environment variable exists
 * @throws Error if variable is missing
 */
function requireEnv(key: string): string {
  const value = process.env[key];
  if (!value) {
    throw new Error(`Missing required environment variable: ${key}`);
  }
  return value;
}

/**
 * Validated environment configuration
 */
export const env = {
  /**
   * Supabase configuration
   */
  supabase: {
    url: requireEnv('NEXT_PUBLIC_SUPABASE_URL'),
    anonKey: requireEnv('NEXT_PUBLIC_SUPABASE_ANON_KEY'),
  },

  /**
   * Nominatim geocoding service
   */
  nominatim: {
    baseUrl: 'https://nominatim.openstreetmap.org',
    userAgent: 'marinsco-trading-desk/1.0',
    requestDelay: 1000, // Respect rate limiting
  },

  /**
   * Application metadata
   */
  app: {
    name: 'Marinsco Trading Desk',
    version: '1.0.0',
    environment: process.env.NODE_ENV || 'development',
  },

  /**
   * Feature flags
   */
  features: {
    analytics: process.env.NEXT_PUBLIC_ENABLE_ANALYTICS === 'true',
    realtime: process.env.NEXT_PUBLIC_ENABLE_REALTIME !== 'false', // enabled by default
  },
} as const;

/**
 * Check if running in production
 */
export const isProd = env.app.environment === 'production';

/**
 * Check if running in development
 */
export const isDev = env.app.environment === 'development';

/**
 * Check if running in test
 */
export const isTest = env.app.environment === 'test';

