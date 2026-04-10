/**
 * Centralized API client for the Rentify backend.
 * ALL data fetching must go through this module.
 */

// Server-side (Docker): use internal Docker network name
// Client-side (browser): use localhost
const API_BASE =
  typeof window === "undefined"
    ? (process.env.INTERNAL_API_URL || "http://localhost:5000")
    : (process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000");

export function getApiBase() {
  return API_BASE;
}

/** Build a full image URL from a relative path */
export function getImageUrl(path: string | null | undefined): string {
  if (!path) return "";
  if (path.startsWith("data:")) return path;
  // Fix tiny Unsplash URLs (w=150) to use proper size
  if (path.startsWith("http")) {
    return path.replace(/[?&]w=150\b/, (m) => m.replace("150", "600"));
  }
  // Relative path like /uploads/property-1.jpg — prefix with API base
  const clientBase = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";
  return `${clientBase}${path}`;
}

/** Generic fetch wrapper with error handling */
async function apiFetch<T>(endpoint: string, options?: RequestInit): Promise<T | null> {
  try {
    const res = await fetch(`${API_BASE}${endpoint}`, {
      ...options,
      headers: { "Content-Type": "application/json", ...options?.headers },
    });
    if (!res.ok) return null;
    const json = await res.json();
    return json.success ? json.data : null;
  } catch {
    return null;
  }
}

/** Fetch all available properties (with optional filters) */
export async function fetchProperties(params?: {
  city?: string;
  type?: string;
  minPrice?: number;
  maxPrice?: number;
}): Promise<Record<string, unknown>[]> {
  const url = new URL(`${API_BASE}/api/public/properties`);
  if (params?.city) url.searchParams.set("city", params.city);
  if (params?.type) url.searchParams.set("type", params.type);
  if (params?.minPrice) url.searchParams.set("minPrice", String(params.minPrice));
  if (params?.maxPrice) url.searchParams.set("maxPrice", String(params.maxPrice));

  try {
    const res = await fetch(url.toString());
    if (!res.ok) return [];
    const json = await res.json();
    return json.data || [];
  } catch {
    return [];
  }
}

/** Fetch a single property by ID */
export async function fetchPropertyById(id: string): Promise<Record<string, unknown> | null> {
  return apiFetch(`/api/public/properties/${id}`);
}

/** Fetch all cities with available properties */
export async function fetchCities(): Promise<{ location_city: string; property_count: number }[]> {
  const data = await apiFetch<{ location_city: string; property_count: number }[]>("/api/public/cities");
  return data || [];
}
