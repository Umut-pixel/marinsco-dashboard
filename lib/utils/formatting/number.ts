/**
 * Number formatting utilities
 * @module lib/utils/formatting/number
 */

/**
 * Format number with Turkish locale
 * 
 * @param value - The number to format
 * @param decimals - Number of decimal places (default: 0)
 * @returns Formatted number string
 * 
 * @example
 * formatNumber(12345.67)
 * // Returns: "12.345"
 */
export function formatNumber(
  value?: number | null,
  decimals: number = 0
): string {
  if (value === null || value === undefined || Number.isNaN(value)) {
    return '—';
  }

  return value.toLocaleString('tr-TR', {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  });
}

/**
 * Format number as currency (USD)
 * 
 * @param value - The amount to format
 * @returns Formatted currency string
 * 
 * @example
 * formatCurrency(12345.67)
 * // Returns: "$12,345.67"
 */
export function formatCurrency(value?: number | null): string {
  if (value === null || value === undefined || Number.isNaN(value)) {
    return '—';
  }

  return `$${value.toLocaleString('en-US', {
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  })}`;
}

/**
 * Format number with unit suffix (K, M, B)
 * 
 * @param value - The number to format
 * @returns Formatted number with suffix
 * 
 * @example
 * formatCompactNumber(1500)
 * // Returns: "1.5K"
 */
export function formatCompactNumber(value?: number | null): string {
  if (value === null || value === undefined || Number.isNaN(value)) {
    return '—';
  }

  if (value >= 1_000_000_000) {
    return `${(value / 1_000_000_000).toFixed(1)}B`;
  }
  if (value >= 1_000_000) {
    return `${(value / 1_000_000).toFixed(1)}M`;
  }
  if (value >= 1_000) {
    return `${(value / 1_000).toFixed(1)}K`;
  }

  return value.toString();
}

/**
 * Format weight in MT (Metric Tons)
 * 
 * @param value - Weight value
 * @returns Formatted weight string
 * 
 * @example
 * formatWeight(25000)
 * // Returns: "25,000 MT"
 */
export function formatWeight(value?: number | null): string {
  if (value === null || value === undefined || Number.isNaN(value)) {
    return '—';
  }

  return `${formatNumber(value)} MT`;
}

/**
 * Format DWT (Deadweight Tonnage)
 * 
 * @param value - DWT value
 * @returns Formatted DWT string
 * 
 * @example
 * formatDWT(35000)
 * // Returns: "35,000 DWT"
 */
export function formatDWT(value?: number | null): string {
  if (value === null || value === undefined || Number.isNaN(value)) {
    return '—';
  }

  return `${formatNumber(value)} DWT`;
}

/**
 * Format percentage
 * 
 * @param value - Decimal value (0-1)
 * @param decimals - Decimal places (default: 0)
 * @returns Formatted percentage string
 * 
 * @example
 * formatPercentage(0.85)
 * // Returns: "85%"
 */
export function formatPercentage(
  value?: number | null,
  decimals: number = 0
): string {
  if (value === null || value === undefined || Number.isNaN(value)) {
    return '—';
  }

  return `${(value * 100).toFixed(decimals)}%`;
}

