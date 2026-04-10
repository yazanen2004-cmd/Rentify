"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import Footer from "@/components/Footer";
import PropertyCard from "@/components/PropertyCard";
import { useAppStore } from "@/store/useAppStore";
import type { Property } from "@/types";

export default function FavouritePage() {
  const router = useRouter();
  const lang = useAppStore((s) => s.lang);
  const favourites = useAppStore((s) => s.favourites);
  const t = (en: string, ar: string) => (lang === "ar" ? ar : en);
  const [loading, setLoading] = useState(true);
  const [properties, setProperties] = useState<Property[]>([]);

  useEffect(() => {
    const apiBase = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";
    const token = useAppStore.getState().token || localStorage.getItem("rentify_token");

    if (!token) {
      router.push("/login");
      return;
    }

    fetch(`${apiBase}/api/settings/favorites`, {
      headers: { Authorization: `Bearer ${token}` },
    })
      .then((res) => res.json())
      .then((json) => {
        if (json.success && Array.isArray(json.data)) {
          const mapped: Property[] = json.data.map((row: Record<string, unknown>) => {
            const price = Number(row.price_per_night) || 0;
            const rentType = (row.rent_type as string) || "daily";
            const period = rentType === "monthly" ? "/ month" : rentType === "yearly" ? "/ year" : "/ night";
            const rawImages = Array.isArray(row.images)
              ? (row.images as string[]).filter((u): u is string => typeof u === "string" && u.length > 0)
              : [];
            const images = rawImages.map((u) => u.startsWith("http") ? u : `${apiBase}${u}`);
            const mainImg = row.image_url && typeof row.image_url === "string"
              ? (row.image_url.startsWith("http") ? row.image_url : `${apiBase}${row.image_url}`)
              : "";
            const imgUrl = images[0] || mainImg;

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
              amenities: Array.isArray(row.amenities) ? row.amenities as string[] : [],
              lat: row.latitude ? Number(row.latitude) : undefined,
              lng: row.longitude ? Number(row.longitude) : undefined,
              hostId: row.owner_id ? String(row.owner_id) : undefined,
            };
          });
          setProperties(mapped);
        }
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [router]);

  return (
    <div className="min-h-screen flex flex-col bg-[#fcf9f8]">
      {/* ── Header ──────────────────────────────────────── */}
      <header className="bg-white border-b border-zinc-200 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 h-16 flex items-center gap-4">
          <div className="flex items-center gap-3">
            <button
              onClick={() => router.push("/")}
              title={t("Back to Home", "العودة للرئيسية")}
              className="p-2 hover:bg-zinc-100 rounded-full transition-colors"
            >
              <span className="material-symbols-outlined text-xl">
                {lang === "ar" ? "arrow_forward" : "arrow_back"}
              </span>
            </button>
            <Link
              href="/"
              className="text-[#FF385C] text-xl font-bold tracking-tighter flex items-center gap-1 transition-all hover:[filter:drop-shadow(0_0_8px_rgba(255,56,92,0.65))]"
              style={{ fontFamily: "var(--font-headline)" }}
            >
              <span className="material-symbols-outlined text-2xl" style={{ fontVariationSettings: "'FILL' 1" }}>
                bedtime
              </span>
              <span className="hidden sm:inline">Rentify</span>
            </Link>
          </div>
          <div className="flex-grow" />
          <span className="text-zinc-500 font-semibold bg-zinc-100 px-3 py-1 rounded-full text-sm whitespace-nowrap">
            {properties.length || favourites.length} {t("saved", "محفوظ")}
          </span>
        </div>
      </header>

      {/* ── Main Content ──────────────────────────────────────── */}
      <main className="flex-grow max-w-7xl mx-auto w-full px-4 md:px-8 lg:px-12 py-12">
        <h1 className="text-3xl sm:text-4xl font-bold mb-8" style={{ fontFamily: "var(--font-headline)" }}>
          {t("Favorites", "المفضلة")}
        </h1>

        {loading ? (
          <div className="flex items-center justify-center py-28">
            <div className="w-8 h-8 border-4 border-[#ba0036] border-t-transparent rounded-full animate-spin" />
          </div>
        ) : properties.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-28 gap-4 text-center">
            <span className="material-symbols-outlined text-6xl text-zinc-200">favorite</span>
            <h2 className="text-xl font-bold text-zinc-600" style={{ fontFamily: "var(--font-headline)" }}>
              {t("No saved properties", "لا توجد عقارات محفوظة")}
            </h2>
            <p className="text-zinc-400 text-sm max-w-xs">
              {t(
                "Click the heart icon on any property to save it here.",
                "اضغط على أيقونة القلب على أي عقار لحفظه هنا."
              )}
            </p>
            <Link
              href="/"
              className="mt-2 bg-zinc-900 text-white px-6 py-3 rounded-xl font-semibold text-sm hover:bg-zinc-700 transition-colors"
              style={{ fontFamily: "var(--font-headline)" }}
            >
              {t("Start exploring", "ابدأ الاستكشاف")}
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-x-6 gap-y-10">
            {properties.map((p) => (
              <PropertyCard key={p.id} property={p} />
            ))}
          </div>
        )}
      </main>

      <Footer />
    </div>
  );
}
