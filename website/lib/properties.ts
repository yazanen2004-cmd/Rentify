/**
 * Properties module — maps raw API data to the frontend Property type.
 * ALL property data comes from the backend API. No hardcoded data.
 */
import type { Property } from "@/types";
import { fetchProperties as apiFetchProperties, fetchPropertyById as apiFetchPropertyById, getImageUrl } from "./api";

/** Map a raw DB row to the frontend Property interface */
function mapProperty(row: Record<string, unknown>): Property {
  const price = Number(row.price_per_night) || 0;
  const rentType = (row.rent_type as string) || "daily";
  const period = rentType === "monthly" ? "/ month" : rentType === "yearly" ? "/ year" : "/ night";
  const imgUrl = getImageUrl(row.image_url as string);

  const rawImages = Array.isArray(row.images) ? (row.images as string[]) : [];
  const images = rawImages.map(u => getImageUrl(u));

  return {
    id: String(row.id),
    img: imgUrl,
    images: images.length > 0 ? images : (imgUrl ? [imgUrl] : []),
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
    amenities: Array.isArray(row.amenities) ? (row.amenities as string[]) : [],
    lat: row.latitude ? Number(row.latitude) : undefined,
    lng: row.longitude ? Number(row.longitude) : undefined,
    hostId: row.owner_id ? String(row.owner_id) : undefined,
    hostName: (row.owner_name as string) || undefined,
    hostAvatar: row.owner_avatar ? getImageUrl(row.owner_avatar as string) : undefined,
  };
}

/** Fetch all properties from the API, mapped to Property[] */
export async function fetchProperties(params?: { city?: string; type?: string }): Promise<Property[]> {
  const rows = await apiFetchProperties(params);
  return rows.map(mapProperty);
}

/** Fetch a single property by ID from the API */
export async function fetchPropertyById(id: string): Promise<Property | undefined> {
  const row = await apiFetchPropertyById(id);
  return row ? mapProperty(row) : undefined;
}

/**
 * STATIC_PROPERTIES — cached array for components that need synchronous access.
 * Starts empty, filled by loadProperties().
 * Components should prefer fetchProperties() when possible.
 */
export let STATIC_PROPERTIES: Property[] = [];

/** Load properties from API into the cache */
export async function loadProperties(): Promise<Property[]> {
  const props = await fetchProperties();
  STATIC_PROPERTIES = props;
  return props;
}

/** Synchronous lookup from cache — use fetchPropertyById() for fresh data */
export function getPropertyById(id: string): Property | undefined {
  return STATIC_PROPERTIES.find((p) => p.id === id);
}
