/**
 * Image Utilities - Centralized image handling for consistent display
 * Ensures all properties display the correct main image across the platform
 */

import type { Property } from "@/types";
import { UserProperty } from "@/store/useAppStore";

/**
 * Get the main image URL from a property
 * CORE DIRECTIVE: Always returns the identified main image
 * Falls back to first gallery image if main image is missing
 *
 * This function enforces single-image consistency across the platform:
 * - Details page gallery: all 5 slots show the same main image (no external placeholders)
 * - Property cards: show main image consistently
 * - Favorites: show main image without external sources
 *
 * @param property Property or UserProperty object
 * @returns Valid image URL (main image with fallback) or empty string
 */
export function getMainImage(property: Property | UserProperty | null | undefined): string {
  if (!property) return "";

  // Priority 1: Use img field (the identified main image)
  if (property.img && property.img.trim()) {
    return property.img;
  }

  // Priority 2: Fall back to first image in gallery (for user-created properties)
  if (property.images && property.images.length > 0 && property.images[0]) {
    return property.images[0];
  }

  // Return empty string if no image available (component shows placeholder)
  return "";
}

/**
 * Validate if an image URL is usable
 * @param imageUrl Image URL to validate
 * @returns true if image is valid and not empty
 */
export function isValidImage(imageUrl: string | null | undefined): boolean {
  if (!imageUrl) return false;
  if (typeof imageUrl !== "string") return false;
  if (imageUrl.trim() === "") return false;
  // Accept both data URLs and regular URLs
  return imageUrl.startsWith("data:") || imageUrl.startsWith("http");
}

/**
 * Get all images from a property (main + gallery)
 * Ensures main image is first in the array
 * @param property Property or UserProperty object
 * @returns Array of image URLs with main image first
 */
export function getAllImages(property: Property | UserProperty | null | undefined): string[] {
  if (!property) return [];

  const mainImage = getMainImage(property);
  if (!mainImage) return [];

  // If we only have the main image
  if (!property.images || property.images.length === 0) {
    return [mainImage];
  }

  // Ensure main image is first, then add gallery images
  const galleryImages = property.images.filter((img) => img !== mainImage);
  return [mainImage, ...galleryImages];
}
