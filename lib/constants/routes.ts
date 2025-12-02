/**
 * Application route constants
 * @module lib/constants/routes
 */

/**
 * Public routes
 */
export const ROUTES = {
  HOME: '/',
  SAVED: '/saved',
  MATCH_RESULTS: '/match-results',
} as const;

/**
 * API routes
 */
export const API_ROUTES = {
  CARGO: '/api/cargo',
  CARGO_BY_ID: (id: string) => `/api/cargo/${encodeURIComponent(id)}`,
  SHIPS: '/api/ships',
  SHIP_BY_ID: (id: string) => `/api/ships/${encodeURIComponent(id)}`,
  MATCHES: '/api/matches',
  SAVED: '/api/saved',
  SAVED_CHECK: '/api/saved/check',
  EXPORT: '/api/export',
  PARSING_DATA: '/api/parsingdata',
} as const;

/**
 * Route labels for navigation
 */
export const ROUTE_LABELS = {
  [ROUTES.HOME]: {
    tr: 'Ana Sayfa',
    en: 'Dashboard',
  },
  [ROUTES.SAVED]: {
    tr: 'Kaydedilenler',
    en: 'Saved',
  },
  [ROUTES.MATCH_RESULTS]: {
    tr: 'Eşleşme Sonuçları',
    en: 'Match Results',
  },
} as const;

/**
 * Navigation items
 */
export const NAV_ITEMS = [
  { href: ROUTES.HOME, label: 'Dashboard' },
  { href: ROUTES.SAVED, label: 'Saved' },
  { href: ROUTES.MATCH_RESULTS, label: 'Match Results' },
] as const;

/**
 * Mobile navigation items
 */
export const MOBILE_NAV_ITEMS = [
  { href: ROUTES.HOME, label: 'Desk', icon: 'LayoutGrid' },
  { href: ROUTES.SAVED, label: 'Saved', icon: 'Bookmark' },
  { href: ROUTES.MATCH_RESULTS, label: 'Matches', icon: 'Sparkles' },
] as const;

