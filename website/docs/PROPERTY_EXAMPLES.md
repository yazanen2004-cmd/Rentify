# Property Management - Code Examples

This document provides practical code snippets for working with the user properties system.

## Basic Setup in Components

### 1. Display User's Properties (MyOwn Page)

```typescript
"use client";

import { useEffect, useState } from "react";
import { useAppStore, type UserProperty } from "@/store/useAppStore";

export default function MyListingsPage() {
  const { user, getUserProperties, lang } = useAppStore();
  const t = (en: string, ar: string) => (lang === "ar" ? ar : en);

  const [properties, setProperties] = useState<UserProperty[]>([]);
  const [loading, setLoading] = useState(true);

  // Fetch user's properties on mount
  useEffect(() => {
    if (user?.id) {
      const userProps = getUserProperties(user.id);
      setProperties(userProps);
    }
    setLoading(false);
  }, [user, getUserProperties]);

  if (loading) return <div>{t("Loading...", "جاري التحميل...")}</div>;

  return (
    <main>
      <h1>{t("My Listings", "عقاراتي")}</h1>
      
      {properties.length === 0 ? (
        <p>{t("No properties yet", "لا توجد عقارات")}</p>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {properties.map((prop) => (
            <PropertyCard key={prop.id} property={prop} lang={lang} />
          ))}
        </div>
      )}
    </main>
  );
}

// Reusable Property Card Component
function PropertyCard({ property, lang }: { property: UserProperty; lang: string }) {
  return (
    <div className="border rounded-lg overflow-hidden">
      {property.img && (
        <img 
          src={property.img} 
          alt={lang === "ar" ? property.titleAr : property.title}
          className="w-full h-48 object-cover"
        />
      )}
      <div className="p-4">
        <h3>{lang === "ar" ? property.titleAr : property.title}</h3>
        <p>{property.location}</p>
        <p className="text-lg font-bold">{property.priceLabel}</p>
        <p className="text-sm text-gray-500">{property.pricePeriod}</p>
      </div>
    </div>
  );
}
```

### 2. Create New Property (Add Page)

```typescript
"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useAppStore, type UserProperty } from "@/store/useAppStore";

export default function AddPropertyPage() {
  const router = useRouter();
  const { user, addUserProperty, lang } = useAppStore();
  const t = (en: string, ar: string) => (lang === "ar" ? ar : en);

  const [formData, setFormData] = useState({
    title: "",
    titleAr: "",
    type: "Apartment",
    location: "",
    locationAr: "",
    beds: 1,
    baths: 1,
    area: 50,
    price: "",
    description: "",
    descriptionAr: "",
    images: [] as string[],
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    // Validate
    if (!formData.title || !formData.location || !formData.price) {
      alert(t("Please fill all required fields", "يرجى تعبئة جميع الحقول المطلوبة"));
      return;
    }

    if (!user?.id) {
      alert(t("Please log in first", "يرجى تسجيل الدخول أولاً"));
      return;
    }

    // Create property object
    const newProperty: UserProperty = {
      id: `prop-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      userId: user.id,
      title: formData.title,
      titleAr: formData.titleAr || formData.title,
      type: formData.type,
      location: formData.location,
      locationAr: formData.locationAr || formData.location,
      beds: formData.beds,
      baths: formData.baths,
      area: formData.area,
      priceNum: parseInt(formData.price),
      priceLabel: `${formData.price} JOD`,
      pricePeriod: "/ month",
      description: formData.description,
      descriptionAr: formData.descriptionAr || formData.description,
      images: formData.images,
      img: formData.images[0] || "",
      amenities: [],
      createdAt: new Date().toISOString(),
    };

    // Save to store
    addUserProperty(newProperty);

    // Show success
    alert(t("Property created successfully!", "تم إنشاء العقار بنجاح!"));

    // Redirect to my properties
    router.push("/myown");
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <input
        type="text"
        placeholder={t("Property Title", "عنوان العقار")}
        value={formData.title}
        onChange={(e) => setFormData({ ...formData, title: e.target.value })}
        required
      />

      <input
        type="text"
        placeholder={t("Arabic Title", "العنوان بالعربية")}
        value={formData.titleAr}
        onChange={(e) => setFormData({ ...formData, titleAr: e.target.value })}
      />

      <select
        value={formData.type}
        onChange={(e) => setFormData({ ...formData, type: e.target.value })}
      >
        <option>Apartment</option>
        <option>House</option>
        <option>Villa</option>
      </select>

      <input
        type="text"
        placeholder={t("Location", "الموقع")}
        value={formData.location}
        onChange={(e) => setFormData({ ...formData, location: e.target.value })}
        required
      />

      <input
        type="number"
        placeholder={t("Number of Beds", "عدد غرف النوم")}
        value={formData.beds}
        onChange={(e) => setFormData({ ...formData, beds: parseInt(e.target.value) })}
      />

      <input
        type="number"
        placeholder={t("Number of Bathrooms", "عدد الحمامات")}
        value={formData.baths}
        onChange={(e) => setFormData({ ...formData, baths: parseInt(e.target.value) })}
      />

      <input
        type="number"
        placeholder={t("Area (m²)", "المساحة (م²)")}
        value={formData.area}
        onChange={(e) => setFormData({ ...formData, area: parseInt(e.target.value) })}
      />

      <input
        type="number"
        placeholder={t("Price", "السعر")}
        value={formData.price}
        onChange={(e) => setFormData({ ...formData, price: e.target.value })}
        required
      />

      <textarea
        placeholder={t("Description", "الوصف")}
        value={formData.description}
        onChange={(e) => setFormData({ ...formData, description: e.target.value })}
      />

      <textarea
        placeholder={t("Arabic Description", "الوصف بالعربية")}
        value={formData.descriptionAr}
        onChange={(e) => setFormData({ ...formData, descriptionAr: e.target.value })}
      />

      <button type="submit">
        {t("Create Property", "إنشاء العقار")}
      </button>
    </form>
  );
}
```

## Advanced Use Cases

### 3. Search User Properties

```typescript
import { searchUserProperties } from "@/lib/userProperties";

function PropertySearch() {
  const { user, userProperties } = useAppStore();
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<UserProperty[]>([]);

  const handleSearch = (searchQuery: string) => {
    setQuery(searchQuery);
    if (!user?.id) return;

    const found = searchUserProperties(userProperties, user.id, searchQuery);
    setResults(found);
  };

  return (
    <div>
      <input
        type="text"
        placeholder="Search properties..."
        value={query}
        onChange={(e) => handleSearch(e.target.value)}
      />
      {results.map((prop) => (
        <PropertyCard key={prop.id} property={prop} />
      ))}
    </div>
  );
}
```

### 4. Delete User Property

```typescript
import { deleteUserProperty } from "@/lib/userProperties";

function DeletePropertyButton({ propertyId }: { propertyId: string }) {
  const { user, userProperties, addUserProperty } = useAppStore();

  const handleDelete = async () => {
    if (!user?.id) return;

    const confirmed = window.confirm(
      "Are you sure you want to delete this property?"
    );
    if (!confirmed) return;

    // Update properties in store
    const updatedProps = deleteUserProperty(
      userProperties,
      propertyId,
      user.id
    );

    // In real app, you'd update the store
    console.log("Properties after deletion:", updatedProps);
  };

  return (
    <button onClick={handleDelete} className="bg-red-500 text-white">
      Delete
    </button>
  );
}
```

### 5. Get User Statistics

```typescript
import { getUserPropertyStats } from "@/lib/userProperties";

function PropertyStats() {
  const { user, userProperties } = useAppStore();

  if (!user?.id) return null;

  const stats = getUserPropertyStats(userProperties, user.id);

  return (
    <div className="grid grid-cols-4 gap-4">
      <div className="bg-blue-50 p-4 rounded">
        <p className="text-sm text-gray-600">Total Properties</p>
        <p className="text-2xl font-bold">{stats.totalProperties}</p>
      </div>
      <div className="bg-green-50 p-4 rounded">
        <p className="text-sm text-gray-600">Average Price</p>
        <p className="text-2xl font-bold">{stats.averagePrice} JOD</p>
      </div>
      <div className="bg-yellow-50 p-4 rounded">
        <p className="text-sm text-gray-600">Total Beds</p>
        <p className="text-2xl font-bold">{stats.totalBeds}</p>
      </div>
      <div className="bg-purple-50 p-4 rounded">
        <p className="text-sm text-gray-600">Total Baths</p>
        <p className="text-2xl font-bold">{stats.totalBaths}</p>
      </div>
    </div>
  );
}
```

### 6. Property Listing with Edit & Delete

```typescript
"use client";

import { useState } from "react";
import { useAppStore, type UserProperty } from "@/store/useAppStore";

function PropertyManagement() {
  const { user, getUserProperties, lang } = useAppStore();
  const t = (en: string, ar: string) => (lang === "ar" ? ar : en);
  const [properties, setProperties] = useState<UserProperty[]>([]);
  const [editingId, setEditingId] = useState<string | null>(null);

  useEffect(() => {
    if (user?.id) {
      setProperties(getUserProperties(user.id));
    }
  }, [user]);

  const handleDelete = (propertyId: string) => {
    if (!confirm(t("Delete this property?", "حذف هذا العقار?"))) return;

    setProperties(properties.filter((p) => p.id !== propertyId));
    // In real app: sync with backend
  };

  const handleEdit = (property: UserProperty) => {
    setEditingId(property.id);
    // Navigate to edit page or open modal
  };

  return (
    <div className="space-y-4">
      {properties.map((property) => (
        <div key={property.id} className="border rounded-lg p-4 flex justify-between">
          <div>
            <h3 className="font-bold">{property.title}</h3>
            <p>{property.location}</p>
            <p className="text-lg">{property.priceLabel}</p>
          </div>
          <div className="space-x-2">
            <button
              onClick={() => handleEdit(property)}
              className="bg-blue-500 text-white px-4 py-2 rounded"
            >
              {t("Edit", "تعديل")}
            </button>
            <button
              onClick={() => handleDelete(property.id)}
              className="bg-red-500 text-white px-4 py-2 rounded"
            >
              {t("Delete", "حذف")}
            </button>
          </div>
        </div>
      ))}
    </div>
  );
}

export default PropertyManagement;
```

### 7. Backend Integration Example

```typescript
// If integrating with a real backend

import { UserProperty } from "@/store/useAppStore";

const API_BASE = process.env.REACT_APP_API_URL || "http://localhost:8000";

export async function createPropertyAPI(property: UserProperty): Promise<UserProperty> {
  const response = await fetch(`${API_BASE}/api/properties`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${localStorage.getItem("token")}`,
    },
    body: JSON.stringify(property),
  });

  if (!response.ok) {
    throw new Error("Failed to create property");
  }

  return response.json();
}

export async function getUserPropertiesAPI(userId: string): Promise<UserProperty[]> {
  const response = await fetch(`${API_BASE}/api/properties?userId=${userId}`, {
    headers: {
      Authorization: `Bearer ${localStorage.getItem("token")}`,
    },
  });

  if (!response.ok) {
    throw new Error("Failed to fetch properties");
  }

  return response.json();
}

export async function updatePropertyAPI(
  property: UserProperty
): Promise<UserProperty> {
  const response = await fetch(`${API_BASE}/api/properties/${property.id}`, {
    method: "PUT",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${localStorage.getItem("token")}`,
    },
    body: JSON.stringify(property),
  });

  if (!response.ok) {
    throw new Error("Failed to update property");
  }

  return response.json();
}

export async function deletePropertyAPI(propertyId: string): Promise<void> {
  const response = await fetch(`${API_BASE}/api/properties/${propertyId}`, {
    method: "DELETE",
    headers: {
      Authorization: `Bearer ${localStorage.getItem("token")}`,
    },
  });

  if (!response.ok) {
    throw new Error("Failed to delete property");
  }
}
```

## Integration with Existing Components

### Using with Property Details Page

```typescript
// app/details/[id]/page.tsx

import { useAppStore } from "@/store/useAppStore";
import { getUserProperty } from "@/lib/userProperties";

export default function PropertyDetailsPage({ params }: { params: { id: string } }) {
  const { user, userProperties } = useAppStore();

  if (!user?.id) {
    return <p>Please log in</p>;
  }

  const property = getUserProperty(userProperties, params.id, user.id);

  if (!property) {
    return <p>Property not found</p>;
  }

  return (
    <div>
      <h1>{property.title}</h1>
      <p>{property.location}</p>
      {/* Display property details */}
    </div>
  );
}
```

## Testing Examples

```typescript
// __tests__/userProperties.test.ts

import { filterPropertiesByUserId, getUserPropertyStats } from "@/lib/userProperties";
import { UserProperty } from "@/store/useAppStore";

const mockProperties: UserProperty[] = [
  {
    id: "1",
    userId: "user-1",
    title: "Apartment A",
    titleAr: "شقة أ",
    type: "Apartment",
    location: "Amman",
    locationAr: "عمّان",
    beds: 2,
    baths: 1,
    area: 100,
    priceNum: 500,
    priceLabel: "500 JOD",
    pricePeriod: "/ month",
    description: "Nice apartment",
    descriptionAr: "شقة لطيفة",
    images: [],
    img: "",
    amenities: [],
    createdAt: new Date().toISOString(),
  },
  // More mock properties...
];

describe("userProperties utilities", () => {
  test("filterPropertiesByUserId returns correct properties", () => {
    const result = filterPropertiesByUserId(mockProperties, "user-1");
    expect(result.length).toBeGreaterThan(0);
    expect(result[0].userId).toBe("user-1");
  });

  test("getUserPropertyStats calculates correctly", () => {
    const stats = getUserPropertyStats(mockProperties, "user-1");
    expect(stats.totalProperties).toBeGreaterThan(0);
    expect(stats.averagePrice).toBeGreaterThan(0);
  });
});
```

## Common Patterns

### Pattern 1: Fetch on Mount, Cache in State

```typescript
useEffect(() => {
  if (user?.id) {
    const userProps = getUserProperties(user.id);
    setProperties(userProps);
  }
}, [user, getUserProperties]);
```

### Pattern 2: Optimistic Update

```typescript
const handlePropertyUpdate = async (property: UserProperty) => {
  // Update UI immediately
  setProperties(
    properties.map((p) => (p.id === property.id ? property : p))
  );

  try {
    // Then sync with backend
    await updatePropertyAPI(property);
  } catch (error) {
    // Revert on error
    console.error("Failed to update", error);
  }
};
```

### Pattern 3: Locale-Aware Display

```typescript
const displayProperty = (property: UserProperty, lang: string) => {
  return {
    title: lang === "ar" ? property.titleAr : property.title,
    location: lang === "ar" ? property.locationAr : property.location,
    description: lang === "ar" ? property.descriptionAr : property.description,
  };
};
```
