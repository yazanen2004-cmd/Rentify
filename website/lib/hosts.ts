/**
 * Hosts module — fetches host data from the backend API.
 * No hardcoded host data.
 */
import type { Host, Property } from "@/types";
import { getImageUrl } from "./api";

const API_BASE =
  typeof window === "undefined"
    ? (process.env.INTERNAL_API_URL || "http://localhost:5000")
    : (process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000");

/** Map raw DB host row to frontend Host interface */
function mapHost(row: Record<string, unknown>): Host {
  return {
    id: String(row.id),
    name: (row.name as string) || "",
    nameAr: (row.name as string) || "",
    avatar: getImageUrl(row.avatar_url as string) || "https://ui-avatars.com/api/?name=" + encodeURIComponent((row.name as string) || "H"),
    isSuperhost: Boolean(row.is_superhost),
    isVerified: Boolean(row.is_verified),
    yearsHosting: Number(row.years_hosting) || 0,
    bio: (row.bio as string) || "",
    bioAr: (row.bio_ar as string) || (row.bio as string) || "",
    responseRate: Number(row.response_rate) || 0,
    responseTime: (row.response_time as string) || "within a few hours",
    responseTimeAr: (row.response_time_ar as string) || "خلال بضع ساعات",
    languages: Array.isArray(row.languages) ? (row.languages as string[]) : ["Arabic", "English"],
    languagesAr: Array.isArray(row.languages_ar) ? (row.languages_ar as string[]) : ["العربية", "الإنجليزية"],
    joinedDate: row.created_at ? new Date(row.created_at as string).toLocaleDateString("en-US", { month: "long", year: "numeric" }) : "",
    joinedDateAr: row.created_at ? new Date(row.created_at as string).toLocaleDateString("ar", { month: "long", year: "numeric" }) : "",
  };
}

/** Map raw DB property row to frontend Property interface */
function mapProperty(row: Record<string, unknown>): Property {
  const price = Number(row.price_per_night) || 0;
  const rentType = (row.rent_type as string) || "daily";
  const period = rentType === "monthly" ? "/ month" : rentType === "yearly" ? "/ year" : "/ night";
  const imgUrl = getImageUrl(row.image_url as string);

  return {
    id: String(row.id),
    img: imgUrl,
    badge: "For Rent",
    title: (row.title as string) || "",
    titleAr: (row.title as string) || "",
    location: (row.location_city as string) || "",
    locationAr: (row.location_city as string) || "",
    beds: Number(row.bedrooms) || 1,
    baths: Number(row.bathrooms) || 1,
    area: Number(row.area_sqm) || 0,
    priceNum: price,
    priceLabel: `${price} JOD`,
    pricePeriod: period,
    type: (row.property_type as string) || "Apartment",
    rentType: rentType as "daily" | "monthly" | "yearly",
    rating: Number(row.avg_rating) || 0,
    reviewCount: Number(row.review_count) || 0,
    description: (row.description as string) || "",
    descriptionAr: (row.description as string) || "",
    lat: row.latitude ? Number(row.latitude) : undefined,
    lng: row.longitude ? Number(row.longitude) : undefined,
    hostId: row.owner_id ? String(row.owner_id) : undefined,
  };
}

/** Fetch host by ID from API — returns host info + their properties */
export async function fetchHost(hostId: string): Promise<{ host: Host; properties: Property[] } | null> {
  try {
    const res = await fetch(`${API_BASE}/api/public/hosts/${hostId}`);
    if (!res.ok) return null;
    const json = await res.json();
    if (!json.success || !json.data) return null;

    return {
      host: mapHost(json.data.host),
      properties: (json.data.properties || []).map(mapProperty),
    };
  } catch {
    return null;
  }
}

/**
 * Synchronous getHostById — kept for backward compatibility.
 * Returns a default host object for the given owner_id.
 * For full data, use fetchHost() instead.
 */
export function getHostById(id: string): Host | undefined {
  // Return a placeholder — pages should use fetchHost() for real data
  return {
    id,
    name: "Host",
    nameAr: "المضيف",
    avatar: `https://ui-avatars.com/api/?name=H&background=FF385C&color=fff`,
    isSuperhost: false,
    isVerified: false,
    yearsHosting: 0,
    bio: "",
    bioAr: "",
    responseRate: 0,
    responseTime: "",
    responseTimeAr: "",
    languages: [],
    languagesAr: [],
    joinedDate: "",
    joinedDateAr: "",
  };
}

/**
 * @deprecated Use fetchHost() instead
 */
export function getPropertiesByHostId(_hostId: string): Property[] {
  return [];
}
