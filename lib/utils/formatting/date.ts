/**
 * Date formatting utilities
 * @module lib/utils/formatting/date
 */

/**
 * Format a date string or Date object to Turkish locale
 * 
 * @param value - The date to format
 * @returns Formatted date string or "—" if invalid
 * 
 * @example
 * formatDate("2024-01-15")
 * // Returns: "15.01.2024"
 */
export function formatDate(value?: string | Date | null): string {
  if (!value) return '—';

  const date = typeof value === 'string' ? new Date(value) : value;

  if (Number.isNaN(date.getTime())) {
    // If invalid date, return original string if it's a string
    return typeof value === 'string' ? value : '—';
  }

  return date.toLocaleDateString('tr-TR');
}

/**
 * Format laycan date range
 * 
 * @param start - Start date
 * @param end - End date
 * @returns Formatted date range string
 * 
 * @example
 * formatLaycan("2024-01-15", "2024-01-20")
 * // Returns: "15.01.2024 → 20.01.2024"
 */
export function formatLaycan(
  start?: string | null,
  end?: string | null
): string {
  if (!start && !end) return '—';
  return `${formatDate(start)} → ${formatDate(end)}`;
}

/**
 * Parse timestamp to number for sorting
 * 
 * @param value - The timestamp to parse
 * @returns Unix timestamp or negative infinity if invalid
 */
export function parseTimestamp(value?: string | null): number {
  if (!value) return Number.NEGATIVE_INFINITY;
  const timestamp = Date.parse(value);
  if (Number.isNaN(timestamp)) return Number.NEGATIVE_INFINITY;
  return timestamp;
}

/**
 * Check if a date is in the past
 * 
 * @param value - The date to check
 * @returns True if date is in the past
 */
export function isPastDate(value?: string | Date | null): boolean {
  if (!value) return false;
  const date = typeof value === 'string' ? new Date(value) : value;
  return date.getTime() < Date.now();
}

/**
 * Get days until a date
 * 
 * @param value - The target date
 * @returns Number of days (negative if past)
 */
export function daysUntil(value?: string | Date | null): number | null {
  if (!value) return null;
  const date = typeof value === 'string' ? new Date(value) : value;
  if (Number.isNaN(date.getTime())) return null;
  const diffMs = date.getTime() - Date.now();
  return Math.floor(diffMs / (1000 * 60 * 60 * 24));
}

/**
 * Format relative time (e.g., "2 days ago", "in 3 hours")
 * 
 * @param value - The date to format
 * @param locale - Locale for formatting (default: 'tr')
 * @returns Relative time string
 */
export function formatRelativeTime(
  value?: string | Date | null,
  locale: 'tr' | 'en' = 'tr'
): string {
  if (!value) return '—';
  const date = typeof value === 'string' ? new Date(value) : value;
  if (Number.isNaN(date.getTime())) return '—';

  const rtf = new Intl.RelativeTimeFormat(locale, { numeric: 'auto' });
  const diffMs = date.getTime() - Date.now();
  const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));

  if (Math.abs(diffDays) < 1) {
    const diffHours = Math.floor(diffMs / (1000 * 60 * 60));
    return rtf.format(diffHours, 'hour');
  }

  return rtf.format(diffDays, 'day');
}

