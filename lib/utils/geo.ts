/**
 * Geographic utilities for maritime regions and ports
 * @module lib/utils/geo
 */

const REGION_KEYWORDS = [
  {
    aliases: ["rusya", "russia", "rossiya", "black sea russia"],
    keywords: [
      "Russia",
      "Rusya",
      "Novorossiysk",
      "Taman",
      "Azov",
      "Rostov",
      "Murmansk",
      "St Petersburg",
      "Saint Petersburg",
      "Ust Luga",
      "Kavkaz",
    ],
  },
  {
    aliases: ["black sea", "karadeniz"],
    keywords: [
      "Black Sea",
      "Karadeniz",
      "Constanta",
      "Varna",
      "Burgas",
      "Samsun",
      "Trabzon",
      "Poti",
      "Batumi",
      "Reni",
      "Izmail",
      "Tuzla",
    ],
  },
  {
    aliases: ["med", "mediterranean", "akdeniz"],
    keywords: [
      "Mediterranean",
      "Med",
      "Akdeniz",
      "Iskenderun",
      "Ceyhan",
      "Mersin",
      "Alexandria",
      "Port Said",
      "Livorno",
      "Genoa",
      "Valencia",
      "Barcelona",
    ],
  },
  {
    aliases: ["baltic", "baltik"],
    keywords: [
      "Baltic",
      "Baltik",
      "Gdansk",
      "Gdynia",
      "Tallinn",
      "Riga",
      "Klaipeda",
      "Ventspils",
      "Helsinki",
      "Stockholm",
    ],
  },
  {
    aliases: ["ara gulf", "ag", "arabian gulf", "persian gulf", "basra"],
    keywords: [
      "Arabian Gulf",
      "Persian Gulf",
      "AG",
      "Jebel Ali",
      "Fujairah",
      "Basra",
      "Dammam",
      "Doha",
      "Kuwait",
      "Bahrain",
    ],
  },
  {
    aliases: ["us gulf", "gulf usa", "usg"],
    keywords: [
      "US Gulf",
      "USG",
      "New Orleans",
      "Houston",
      "Galveston",
      "Mobile",
      "Tampa",
      "Corpus Christi",
    ],
  },
  {
    aliases: ["eca", "east coast south america", "brazil coast", "ecsouth"],
    keywords: [
      "East Coast South America",
      "ECSA",
      "Santos",
      "Paranagua",
      "Rio Grande",
      "Buenos Aires",
      "Montevideo",
    ],
  },
  {
    aliases: ["waf", "west africa", "gulf of guinea"],
    keywords: [
      "West Africa",
      "WAF",
      "Lagos",
      "Tema",
      "Abidjan",
      "Luanda",
      "Lome",
      "Cotonou",
      "Dakar",
    ],
  },
  {
    aliases: ["far east", "asia pacific", "china coast", "pacific rim"],
    keywords: [
      "Far East",
      "China",
      "Qingdao",
      "Shanghai",
      "Ningbo",
      "Tianjin",
      "Busan",
      "Kobe",
      "Yokohama",
      "Kaohsiung",
      "Singapore",
    ],
  },
];

/**
 * Sanitize search term by removing special characters
 */
function sanitizeTerm(term: string): string {
  return term.replace(/[%]/g, "").trim();
}

/**
 * Normalize string for case-insensitive comparison
 */
function normalize(value: string): string {
  return value
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim();
}

/**
 * Expand geographic search terms to include region-specific ports
 * 
 * @param value - Search term (e.g., "Rusya", "Black Sea")
 * @param options - Options for term expansion
 * @returns Array of expanded search terms
 * 
 * @example
 * expandGeoTerms("Rusya")
 * // Returns: ["Rusya", "Russia", "Novorossiysk", "Taman", ...]
 */
export function expandGeoTerms(
  value?: string | null,
  options?: { includeOriginal?: boolean }
): string[] {
  const raw = (value ?? "").trim();
  if (!raw) return [];

  const normalized = normalize(raw);
  const terms = new Set<string>();

  // Find matching region
  const region = REGION_KEYWORDS.find((region) =>
    region.aliases.some((alias) => normalized.includes(alias))
  );

  if (region) {
    region.keywords.forEach((keyword) => terms.add(sanitizeTerm(keyword)));
  }

  // Add individual tokens
  raw
    .split(/[,\s/]+/)
    .map(sanitizeTerm)
    .filter(Boolean)
    .forEach((token) => terms.add(token));

  // Add original term
  if (options?.includeOriginal !== false) {
    terms.add(sanitizeTerm(raw));
  }

  return Array.from(terms).filter(Boolean);
}

/**
 * Build Supabase OR expression for geographic search
 * 
 * @param fields - Database fields to search
 * @param terms - Search terms
 * @returns Supabase or() filter string
 * 
 * @example
 * buildOrExpression(["Port", "DischargePort"], ["Russia", "Taman"])
 * // Returns: "Port.ilike.%Russia%,Port.ilike.%Taman%,DischargePort.ilike.%Russia%,..."
 */
export function buildOrExpression(fields: string[], terms: string[]): string {
  return fields
    .flatMap((field) => terms.map((term) => `${field}.ilike.%${term}%`))
    .join(",");
}

