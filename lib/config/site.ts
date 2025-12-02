/**
 * Site configuration and metadata
 * @module lib/config/site
 */

export const siteConfig = {
  name: 'Marinsco Trading Desk',
  description: 'Maritime cargo and fleet matching platform',
  url: process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000',
  
  /**
   * Navigation configuration
   */
  nav: {
    main: [
      { title: 'Dashboard', href: '/' },
      { title: 'Saved', href: '/saved' },
      { title: 'Match Results', href: '/match-results' },
    ],
  },

  /**
   * Pagination defaults
   */
  pagination: {
    defaultPageSize: 20,
    maxPageSize: 100,
  },

  /**
   * Data refresh intervals (milliseconds)
   */
  refreshIntervals: {
    cargo: 30000, // 30 seconds
    ships: 30000, // 30 seconds
    matches: 60000, // 1 minute
  },

  /**
   * Geographic search configuration
   */
  geo: {
    defaultZoom: 8,
    tileLayerUrl: 'https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png',
    attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',
  },

  /**
   * Export configuration
   */
  export: {
    maxRows: 10000,
    filename: {
      cargo: 'cargo-export',
      ship: 'ship-export',
    },
  },
} as const;

export type SiteConfig = typeof siteConfig;

