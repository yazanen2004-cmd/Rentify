/**
 * User Properties Utility Functions
 * Handles filtering, fetching, and managing user-specific properties
 */

import { UserProperty } from "@/store/useAppStore";

/**
 * Filter properties by user ID
 * @param properties - All properties array
 * @param userId - The user ID to filter by
 * @returns Array of properties belonging to the user
 */
export function filterPropertiesByUserId(
  properties: UserProperty[],
  userId: string
): UserProperty[] {
  return properties.filter((prop) => prop.userId === userId);
}

/**
 * Get a single user property by ID
 * @param properties - All properties array
 * @param propertyId - The property ID to find
 * @param userId - The user ID to verify ownership
 * @returns The property if found and owned by user, undefined otherwise
 */
export function getUserProperty(
  properties: UserProperty[],
  propertyId: string,
  userId: string
): UserProperty | undefined {
  return properties.find(
    (prop) => prop.id === propertyId && prop.userId === userId
  );
}

/**
 * Delete a user property
 * @param properties - All properties array
 * @param propertyId - The property ID to delete
 * @param userId - The user ID (for verification)
 * @returns Updated properties array
 */
export function deleteUserProperty(
  properties: UserProperty[],
  propertyId: string,
  userId: string
): UserProperty[] {
  return properties.filter(
    (prop) => !(prop.id === propertyId && prop.userId === userId)
  );
}

/**
 * Update a user property
 * @param properties - All properties array
 * @param propertyId - The property ID to update
 * @param userId - The user ID (for verification)
 * @param updates - Partial property updates
 * @returns Updated properties array
 */
export function updateUserProperty(
  properties: UserProperty[],
  propertyId: string,
  userId: string,
  updates: Partial<UserProperty>
): UserProperty[] {
  return properties.map((prop) => {
    if (prop.id === propertyId && prop.userId === userId) {
      return { ...prop, ...updates };
    }
    return prop;
  });
}

/**
 * Get properties sorted by creation date (newest first)
 * @param properties - Properties array to sort
 * @returns Sorted properties array
 */
export function sortPropertiesByDate(properties: UserProperty[]): UserProperty[] {
  return [...properties].sort(
    (a, b) =>
      new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
  );
}

/**
 * Search user properties by title or description
 * @param properties - Properties to search
 * @param userId - User ID to filter by
 * @param query - Search query
 * @returns Filtered properties matching the search
 */
export function searchUserProperties(
  properties: UserProperty[],
  userId: string,
  query: string
): UserProperty[] {
  const lowerQuery = query.toLowerCase();
  return filterPropertiesByUserId(properties, userId).filter(
    (prop) =>
      prop.title.toLowerCase().includes(lowerQuery) ||
      prop.titleAr.includes(query) ||
      prop.description.toLowerCase().includes(lowerQuery) ||
      prop.descriptionAr.includes(query)
  );
}

/**
 * Get property statistics for a user
 * @param properties - Properties array
 * @param userId - User ID
 * @returns Object with statistics
 */
export function getUserPropertyStats(
  properties: UserProperty[],
  userId: string
): {
  totalProperties: number;
  averagePrice: number;
  totalBeds: number;
  totalBaths: number;
} {
  const userProps = filterPropertiesByUserId(properties, userId);

  return {
    totalProperties: userProps.length,
    averagePrice:
      userProps.length > 0
        ? Math.round(
            userProps.reduce((sum, p) => sum + p.priceNum, 0) / userProps.length
          )
        : 0,
    totalBeds: userProps.reduce((sum, p) => sum + p.beds, 0),
    totalBaths: userProps.reduce((sum, p) => sum + p.baths, 0),
  };
}
