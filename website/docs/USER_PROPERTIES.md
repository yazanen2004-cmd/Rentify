# User Properties System - Implementation Guide

## Overview

This document explains the implementation of the user property linking system that automatically associates new properties with a user's profile and displays them in the "My Account" section (البروفايل في Arabic).

## Features Implemented

### 1. **Auto-Linking Properties to User Profile**
   - When a user successfully creates a property, it is automatically linked to their profile via `userId`
   - Properties are stored in the global application store (`useAppStore`)
   - The system maintains property ownership across user sessions via localStorage persistence

### 2. **Redirect After Submission**
   - After successful property submission, users are automatically redirected to `/myown` (My Account page)
   - The `/myown` page displays all properties belonging to the logged-in user
   - Users see their properties immediately after creation without page refresh

### 3. **Multi-Language Support**
   - **English**: "My Listings", "My Account"
   - **Arabic**: "عقاراتي", "حسابي"
   - All UI elements support both LTR (Left-to-Right) and RTL (Right-to-Left) layouts
   - Property titles, descriptions, and amenities can be stored in both languages

### 4. **User Filtering System**
   - Only properties belonging to the currently logged-in user are displayed
   - Uses `userId` field to filter properties from the global store
   - The `getUserProperties()` function filters by user ID

## Architecture

### Database Schema (Client-Side Store)

```typescript
interface UserProperty {
  id: string;              // Unique property ID
  userId: string;          // Reference to property owner
  title: string;           // English property title
  titleAr: string;         // Arabic property title
  type: string;            // Property type (Apartment, House, etc.)
  location: string;        // English location
  locationAr: string;      // Arabic location
  beds: number;            // Number of bedrooms
  baths: number;           // Number of bathrooms
  area: number;            // Property area in m²
  priceNum: number;        // Numeric price for calculations
  priceLabel: string;      // Formatted price label
  pricePeriod: string;     // Rental period (/ month, / week, etc.)
  description: string;     // English description
  descriptionAr: string;   // Arabic description
  images: string[];        // Array of image URLs
  img: string;             // Primary image (thumbnail)
  amenities: string[];     // List of amenities
  createdAt: string;       // ISO timestamp
}
```

### User Object Enhancement

```typescript
interface User {
  id: string;              // Unique user identifier (generated from email)
  name: string;            // User's full name
  email: string;           // User's email address
  phone?: string;          // Optional phone number
  bio?: string;            // Optional biography
}
```

## Files Modified/Created

### 1. **store/useAppStore.ts** - Enhanced
   - Added `UserProperty` interface
   - Added `userProperties` state array
   - Added `addUserProperty()` method to save new properties
   - Added `getUserProperties()` method to filter by userId
   - Updated logout to clear user properties

### 2. **app/add/page.tsx** - Updated
   - Imports `UserProperty` type
   - Enhanced `publish()` function to create UserProperty objects
   - Validates form before publishing
   - Calls `addUserProperty()` to save to store
   - Redirects to `/myown` after success

### 3. **app/myown/page.tsx** - Updated
   - Fetches user properties on component mount
   - Displays properties in a grid layout
   - Shows "No listings yet" message when empty
   - Property cards include:
     - Image preview
     - Title (localized)
     - Location with icon
     - Beds, Baths, Area info
     - Price and rental period
     - Property type badge

### 4. **app/login/page.tsx** - Updated
   - Generates unique `userId` from email (base64 encoded)
   - Sets user ID on both login and registration
   - User ID is consistent across sessions

### 5. **lib/userProperties.ts** - New
   - Utility functions for property management
   - `filterPropertiesByUserId()` - Filter by owner
   - `getUserProperty()` - Get single property with ownership verification
   - `deleteUserProperty()` - Remove user property
   - `updateUserProperty()` - Update property (with ownership check)
   - `sortPropertiesByDate()` - Sort by creation date
   - `searchUserProperties()` - Search with multi-language support
   - `getUserPropertyStats()` - Get user statistics

## Usage Examples

### Creating a New Property

```typescript
// In the add/page.tsx publish handler
const newProperty: UserProperty = {
  id: `user-property-${Date.now()}-${Math.random().toString(36).substring(7)}`,
  userId: user.id,
  title: "Modern Apartment",
  titleAr: "شقة حديثة",
  type: "Apartment",
  location: "Amman, Jabal Amman",
  locationAr: "عمّان، جبل عمّان",
  beds: 2,
  baths: 1,
  area: 85,
  priceNum: 350,
  priceLabel: "350 JOD",
  pricePeriod: "/ month",
  description: "A beautiful modern apartment...",
  descriptionAr: "شقة جميلة وحديثة...",
  images: ["url1", "url2"],
  img: "url1",
  amenities: ["WiFi", "Kitchen", "AC"],
  createdAt: new Date().toISOString(),
};

addUserProperty(newProperty);
```

### Fetching User Properties

```typescript
// In myown/page.tsx
const { getUserProperties } = useAppStore();

useEffect(() => {
  if (user?.id) {
    const properties = getUserProperties(user.id);
    setUserProperties(properties);
  }
}, [user, getUserProperties]);
```

### Using Utility Functions

```typescript
import { 
  filterPropertiesByUserId,
  searchUserProperties,
  getUserPropertyStats 
} from "@/lib/userProperties";

// Filter properties
const userProps = filterPropertiesByUserId(allProperties, userId);

// Search within user's properties
const results = searchUserProperties(allProperties, userId, "apartment");

// Get statistics
const stats = getUserPropertyStats(allProperties, userId);
// Returns: { totalProperties: 3, averagePrice: 400, totalBeds: 6, totalBaths: 3 }
```

## Localization Support

### Language-Aware Display

```typescript
const displayTitle = lang === "ar" ? property.titleAr : property.title;
const displayLocation = lang === "ar" ? property.locationAr : property.location;
```

### RTL/LTR Layout Handling

The system automatically handles text direction based on the `[dir="rtl"]` attribute set on the HTML element:

```html
<!-- English (LTR) -->
<html dir="ltr">

<!-- Arabic (RTL) -->
<html dir="rtl">
```

CSS logical properties are used for margin/padding:
```css
margin-inline-start: 15px;  /* Automatically adjusts for RTL */
```

## Data Persistence

### Client-Side Storage
- Properties are stored in browser `localStorage` via Zustand persist middleware
- Storage key: `rentify-app-store`
- Survives page refreshes and browser sessions
- Cleared on user logout

### Future Backend Integration

To integrate with a backend database:

```typescript
// Replace store-based addUserProperty with API call
const addUserPropertyAPI = async (property: UserProperty) => {
  const response = await fetch('/api/properties', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(property)
  });
  return response.json();
};
```

## Navigation Flow

```
User Login/Register
        ↓
User ID Generated (from email)
        ↓
Homepage / Add Property Page
        ↓
Click "Create" / "Add Property"
        ↓
Fill Property Form
        ↓
Upload Images
        ↓
Set Price & Details
        ↓
Click "Publish"
        ↓
Property Saved to Store with userId
        ↓
Redirect to /myown (My Account)
        ↓
User Sees Their Properties
```

## Security Considerations

### Current Implementation (Development)
- User ID generated from email (deterministic)
- No backend authentication
- Properties stored in localStorage

### Production Recommendations
1. **Implement Backend Authentication**
   - JWT tokens for secure sessions
   - Server-side user ID management
   - CORS protection

2. **Database Validation**
   - Server verifies user ownership before returning properties
   - Server validates userId on property creation/update/deletion

3. **Encryption**
   - Use HTTPS for all property data transmission
   - Encrypt sensitive property details in database

4. **Authorization**
   - Verify user owns property before allowing edits/deletes
   - Implement role-based access control (RBAC)

## Error Handling

### Current Implementation

```typescript
const publish = () => {
  // Validate form
  if (!form.type || !form.location || !form.description || 
      !form.price || form.images.length === 0) {
    alert(t("Please fill in all required fields...", "يرجى تعبئة جميع الحقول..."));
    return;
  }

  // Create and save property
  addUserProperty(newProperty);
  
  // Show success message
  alert(t("Listing published successfully!", "تم نشر العقار بنجاح!"));
  
  // Redirect
  router.push("/myown");
};
```

### Recommended Enhancements

```typescript
// Use toast notifications instead of alerts
import { toast } from 'react-toastify'; // or similar

try {
  addUserProperty(newProperty);
  toast.success(t("Listing published!", "تم نشر العقار!"));
} catch (error) {
  toast.error(t("Failed to publish", "فشل في النشر"));
}
```

## Testing

### Unit Tests

```typescript
import { filterPropertiesByUserId, getUserPropertyStats } from "@/lib/userProperties";

describe("User Properties Utils", () => {
  const userId = "user-123";
  const properties: UserProperty[] = [
    // ... test properties
  ];

  test("filterPropertiesByUserId should return only user's properties", () => {
    const result = filterPropertiesByUserId(properties, userId);
    expect(result.every(p => p.userId === userId)).toBe(true);
  });

  test("getUserPropertyStats should calculate correct statistics", () => {
    const stats = getUserPropertyStats(properties, userId);
    expect(stats.totalProperties).toBeGreaterThan(0);
    expect(stats.averagePrice).toBeGreaterThan(0);
  });
});
```

## Future Enhancements

1. **Edit Properties**
   - Add edit modal to myown page
   - Update property with new images/details

2. **Delete Properties**
   - Confirmation dialog
   - Remove from store

3. **Property Analytics**
   - View count
   - Booking requests
   - Guest reviews

4. **Draft Properties**
   - Save incomplete properties
   - Resume editing later

5. **Property Templates**
   - Quick clone existing properties
   - Bulk edit capabilities

6. **Advanced Search**
   - Filter by type, price range, location
   - Sort by newest, popular, etc.

## API Reference

### Store Methods

```typescript
// Add new property
addUserProperty(property: UserProperty): void

// Get user's properties
getUserProperties(userId: string): UserProperty[]

// Utility: Filter properties by user ID
filterPropertiesByUserId(properties, userId): UserProperty[]

// Utility: Get single property (with ownership check)
getUserProperty(properties, propertyId, userId): UserProperty | undefined

// Utility: Delete user property
deleteUserProperty(properties, propertyId, userId): UserProperty[]

// Utility: Update user property
updateUserProperty(properties, propertyId, userId, updates): UserProperty[]

// Utility: Sort properties by creation date
sortPropertiesByDate(properties): UserProperty[]

// Utility: Search user properties
searchUserProperties(properties, userId, query): UserProperty[]

// Utility: Get user statistics
getUserPropertyStats(properties, userId): {
  totalProperties: number,
  averagePrice: number,
  totalBeds: number,
  totalBaths: number
}
```

## Troubleshooting

### Properties Not Showing
- Check if user is logged in (verify `user.id` exists)
- Check browser console for errors
- Verify localStorage hasn't been cleared
- Ensure `getUserProperties()` is called after component mounts

### User ID Mismatch
- User ID is generated from email (base64 encoded)
- Ensure same email is used for login/registration
- Check browser's Application tab → Storage → localStorage for `rentify-app-store`

### Localization Issues
- Verify `lang` state is set correctly in useAppStore
- Check HTML dir attribute is set: `<html dir={lang === "ar" ? "rtl" : "ltr"}>`
- Ensure titleAr/titleAr are populated when creating properties

## Support & Questions

For issues or questions about the user properties system, refer to:
- Store implementation: `store/useAppStore.ts`
- Utility functions: `lib/userProperties.ts`
- UI implementation: `app/myown/page.tsx`
- Form implementation: `app/add/page.tsx`
