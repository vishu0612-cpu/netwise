import { Apartment, City, FilterState, SortOption } from "@/types/apartment";

export interface UserPreferences {
  preferredCity: string;
  maxBudget: number | "";
  minBhk: string;
  priorities: string[]; // e.g., "Low Deposit", "Furnished", "No Red Flags", "Spacious", "Amenities"
}

export const DEFAULT_PREFERENCES: UserPreferences = {
  preferredCity: "",
  maxBudget: "",
  minBhk: "",
  priorities: ["No Red Flags"],
};

export function formatRent(amount: number): string {
  if (amount >= 100000) return `₹${(amount / 100000).toFixed(1)}L`;
  if (amount >= 1000) return `₹${(amount / 1000).toFixed(0)}K`;
  return `₹${amount}`;
}

export function formatExactINR(amount: number): string {
  return `₹${amount.toLocaleString("en-IN")}`;
}

export function getScoreBadgeClasses(score: number): string {
  if (score >= 85) return "text-emerald-700 bg-emerald-50 border-emerald-200";
  if (score >= 70) return "text-amber-700 bg-amber-50 border-amber-200";
  return "text-rose-700 bg-rose-50 border-rose-200";
}

export function getScoreTextClass(score: number): string {
  if (score >= 85) return "text-emerald-700";
  if (score >= 70) return "text-amber-700";
  return "text-rose-700";
}

export function getScoreBgClass(score: number): string {
  if (score >= 85) return "bg-emerald-50 border-emerald-200";
  if (score >= 70) return "bg-amber-50 border-amber-200";
  return "bg-rose-50 border-rose-200";
}

export function getScoreBarClass(score: number): string {
  if (score >= 85) return "bg-emerald-500";
  if (score >= 70) return "bg-amber-500";
  return "bg-rose-500";
}

export const FURNISHING_COLORS: Record<string, string> = {
  "Fully Furnished": "bg-emerald-50 text-emerald-700 border-emerald-200",
  "Semi-Furnished": "bg-amber-50 text-amber-700 border-amber-200",
  Unfurnished: "bg-slate-100 text-slate-600 border-slate-200",
};

export function applyFilters(
  apartments: Apartment[],
  filters: FilterState,
  query: string
): Apartment[] {
  return apartments.filter((apt) => {
    if (filters.city && apt.city !== filters.city) return false;
    if (filters.bhk && apt.bhk !== filters.bhk) return false;
    if (filters.furnishing && apt.furnishing !== filters.furnishing) return false;
    if (filters.propertyType && apt.propertyType !== filters.propertyType) return false;
    if (filters.minRent !== "" && apt.monthlyRent < (filters.minRent as number)) return false;
    if (filters.maxRent !== "" && apt.monthlyRent > (filters.maxRent as number)) return false;

    if (query.trim()) {
      const q = query.toLowerCase();
      const matchesBasic =
        apt.title.toLowerCase().includes(q) ||
        apt.locality.toLowerCase().includes(q) ||
        apt.city.toLowerCase().includes(q) ||
        apt.bhk.toLowerCase().includes(q) ||
        apt.propertyType.toLowerCase().includes(q) ||
        apt.amenities.some((a) => a.toLowerCase().includes(q));
      if (!matchesBasic) return false;
    }
    return true;
  });
}

export function applySort(apartments: Apartment[], sort: SortOption): Apartment[] {
  return [...apartments].sort((a, b) => {
    if (sort === "lowest_rent") return a.monthlyRent - b.monthlyRent;
    if (sort === "lowest_deposit") return a.deposit - b.deposit;
    return b.matchScore - a.matchScore;
  });
}

/**
 * Computes a personalized AI match score adjustment based on user preferences,
 * keeping results deterministic and bounded in [35, 99].
 */
export function computePersonalizedScore(
  apt: Apartment,
  prefs: UserPreferences
): number {
  let score = apt.matchScore;

  if (prefs.preferredCity) {
    score += apt.city === prefs.preferredCity ? 6 : -6;
  }

  if (prefs.maxBudget !== "" && typeof prefs.maxBudget === "number") {
    if (apt.monthlyRent <= prefs.maxBudget) {
      score += 5;
    } else {
      const overRatio = (apt.monthlyRent - prefs.maxBudget) / Math.max(prefs.maxBudget, 1);
      score -= Math.min(18, Math.round(overRatio * 25));
    }
  }

  if (prefs.minBhk) {
    const bhkRank: Record<string, number> = {
      "1 RK": 1,
      "1 BHK": 2,
      "2 BHK": 3,
      "3 BHK": 4,
      "4 BHK": 5,
    };
    const aptRank = bhkRank[apt.bhk] ?? 0;
    const targetRank = bhkRank[prefs.minBhk] ?? 0;
    score += aptRank >= targetRank ? 3 : -8;
  }

  if (prefs.priorities.includes("Low Deposit")) {
    score += apt.deposit <= apt.monthlyRent * 2 ? 4 : -3;
  }
  if (prefs.priorities.includes("Furnished")) {
    if (apt.furnishing === "Fully Furnished") score += 5;
    else if (apt.furnishing === "Unfurnished") score -= 4;
  }
  if (prefs.priorities.includes("No Red Flags")) {
    score += apt.aiRedFlags.length === 0 ? 3 : -7;
  }
  if (prefs.priorities.includes("Spacious")) {
    score += apt.sqft >= 1100 ? 4 : apt.sqft < 700 ? -4 : 0;
  }
  if (prefs.priorities.includes("Amenities")) {
    score += apt.amenities.length >= 5 ? 4 : 0;
  }

  return Math.max(35, Math.min(99, score));
}

export interface ParsedAIQuery {
  filters: Partial<FilterState>;
  keywords: string[];
  summary: string;
}

const CITY_ALIASES: Record<string, City> = {
  bangalore: "Bengaluru",
  bengaluru: "Bengaluru",
  blr: "Bengaluru",
  mumbai: "Mumbai",
  bombay: "Mumbai",
  pune: "Pune",
  hyderabad: "Hyderabad",
  hyd: "Hyderabad",
  delhi: "Delhi",
  ncr: "Delhi",
  chennai: "Chennai",
  madras: "Chennai",
  noida: "Noida",
  gurgaon: "Gurgaon",
  gurugram: "Gurgaon",
};

/**
 * Parses a natural-language apartment query into structured FilterState updates and amenity/keyword hints.
 */
export function parseNaturalLanguageQuery(raw: string): ParsedAIQuery {
  const q = raw.trim().toLowerCase();
  const filters: Partial<FilterState> = {};
  const keywords: string[] = [];
  const parts: string[] = [];

  // City detection
  for (const [alias, canonical] of Object.entries(CITY_ALIASES)) {
    if (new RegExp(`\\b${alias}\\b`, "i").test(q)) {
      filters.city = canonical;
      parts.push(canonical);
      break;
    }
  }

  // BHK detection
  const bhkMatch = q.match(/\b([1-4])\s*(bhk|rk)\b/i);
  if (bhkMatch) {
    const val = `${bhkMatch[1]} ${bhkMatch[2].toUpperCase()}` as FilterState["bhk"];
    if (val === "1 RK" || val === "1 BHK" || val === "2 BHK" || val === "3 BHK" || val === "4 BHK") {
      filters.bhk = val;
      parts.push(val);
    }
  }

  // Furnishing detection
  if (/\bfully\s*furnished\b|\bfurnished\b/.test(q) && !/\bsemi[\s-]*furnished\b|\bunfurnished\b/.test(q)) {
    filters.furnishing = "Fully Furnished";
    parts.push("Fully Furnished");
  } else if (/\bsemi[\s-]*furnished\b/.test(q)) {
    filters.furnishing = "Semi-Furnished";
    parts.push("Semi-Furnished");
  } else if (/\bunfurnished\b/.test(q)) {
    filters.furnishing = "Unfurnished";
    parts.push("Unfurnished");
  }

  // Property type detection
  if (/\bvilla\b/.test(q)) {
    filters.propertyType = "Villa";
    parts.push("Villa");
  } else if (/\b(independent house|duplex)\b/.test(q)) {
    filters.propertyType = "Independent House";
    parts.push("Independent House");
  } else if (/\bstudio\b/.test(q)) {
    filters.propertyType = "Studio";
    parts.push("Studio");
  } else if (/\b(pg|co-?living)\b/.test(q)) {
    filters.propertyType = "PG / Co-living";
    parts.push("PG / Co-living");
  } else if (/\b(apartment|flat)\b/.test(q)) {
    filters.propertyType = "Apartment";
    parts.push("Apartment");
  }

  // Budget detection (e.g. "under 35k", "below 40000", "max 50k", "20k to 40k")
  const parseAmount = (numStr: string, unit?: string): number => {
    const n = parseFloat(numStr);
    if (unit && /^l/i.test(unit)) return Math.round(n * 100000);
    if (unit && /^k/i.test(unit)) return Math.round(n * 1000);
    return n < 500 ? Math.round(n * 1000) : Math.round(n);
  };

  const rangeMatch = q.match(/(\d+(?:\.\d+)?)\s*(k|l|lakh)?\s*(?:-|to)\s*(\d+(?:\.\d+)?)\s*(k|l|lakh)?/i);
  if (rangeMatch) {
    const min = parseAmount(rangeMatch[1], rangeMatch[2] || rangeMatch[4]);
    const max = parseAmount(rangeMatch[3], rangeMatch[4] || rangeMatch[2]);
    filters.minRent = min;
    filters.maxRent = max;
    parts.push(`${formatRent(min)}–${formatRent(max)}/mo`);
  } else {
    const underMatch = q.match(/(?:under|below|max|upto|up to|less than|<)\s*₹?\s*(\d+(?:\.\d+)?)\s*(k|l|lakh)?/i);
    if (underMatch) {
      const max = parseAmount(underMatch[1], underMatch[2]);
      filters.maxRent = max;
      parts.push(`Under ${formatRent(max)}/mo`);
    }
    const overMatch = q.match(/(?:above|over|min|at least|>)\s*₹?\s*(\d+(?:\.\d+)?)\s*(k|l|lakh)?/i);
    if (overMatch) {
      const min = parseAmount(overMatch[1], overMatch[2]);
      filters.minRent = min;
      parts.push(`Above ${formatRent(min)}/mo`);
    }
  }

  // Amenity / feature keywords
  const amenityHints = ["gym", "pool", "parking", "garden", "wifi", "wi-fi", "lift", "security", "power backup", "ev"];
  for (const hint of amenityHints) {
    if (q.includes(hint)) {
      keywords.push(hint === "wifi" ? "wi-fi" : hint);
      parts.push(hint);
    }
  }

  return {
    filters,
    keywords,
    summary: parts.length > 0 ? `Matched criteria: ${parts.join(" · ")}` : "Showing best AI-ranked matches",
  };
}
