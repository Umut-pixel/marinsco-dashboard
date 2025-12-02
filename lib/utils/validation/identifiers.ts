/**
 * Identifier validation and extraction utilities
 * @module lib/utils/validation/identifiers
 */

/**
 * Extracts Supabase UUID from a composite ID string
 * Handles formats like "prefix-uuid" or just "uuid"
 * 
 * @param id - The ID to extract UUID from
 * @returns The UUID part if found, null otherwise
 * 
 * @example
 * extractSupabaseId("user-123e4567-e89b-12d3-a456-426614174000")
 * // Returns: "123e4567-e89b-12d3-a456-426614174000"
 */
export function extractSupabaseId(
  id: string | number | null | undefined
): string | null {
  if (!id) return null;

  // Convert to string if it's a number
  const idStr = typeof id === 'number' ? String(id) : id;

  // UUID regex pattern (8-4-4-4-12 hex digits)
  const uuidPattern =
    /[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}/i;
  const match = idStr.match(uuidPattern);

  return match ? match[0] : null;
}

/**
 * Extracts the leading numeric portion from a composite ID
 * Useful for extracting database IDs from formatted identifiers like "21427__abcdef"
 * 
 * @param id - The ID to extract number from
 * @returns The numeric portion or null if no number exists
 * 
 * @example
 * extractLeadingNumber("21427__abcdef")
 * // Returns: 21427
 */
export function extractLeadingNumber(
  id: string | number | null | undefined
): number | null {
  if (id === null || id === undefined) return null;

  if (typeof id === 'number') {
    return Number.isNaN(id) ? null : id;
  }

  const stringified = String(id);

  // First try to match leading digits
  const leadingMatch = stringified.match(/^\d+/);
  if (leadingMatch) {
    return Number(leadingMatch[0]);
  }

  // Fall back to any digit sequence
  const anyMatch = stringified.match(/\d+/);
  return anyMatch ? Number(anyMatch[0]) : null;
}

/**
 * Validates if a string is a valid UUID
 * 
 * @param id - The ID to validate
 * @returns True if valid UUID format
 */
export function isValidUUID(id: string): boolean {
  const uuidPattern =
    /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
  return uuidPattern.test(id);
}

/**
 * Validates if a string contains a numeric ID
 * 
 * @param id - The ID to validate
 * @returns True if contains numeric ID
 */
export function hasNumericId(id: string | number): boolean {
  if (typeof id === 'number') return !Number.isNaN(id);
  return /\d+/.test(String(id));
}

