"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import Footer from "@/components/Footer";
import PropertyCard from "@/components/PropertyCard";
import { STATIC_PROPERTIES } from "@/lib/properties";
import { useAppStore } from "@/store/useAppStore";
import { useAuthGuard } from "@/hooks/useAuthGuard";
import { getMainImage } from "@/lib/imageUtils";
import type { Property } from "@/types";

export default function FavouritePage() {
  const router = useRouter();
  const { ready } = useAuthGuard();
  const { lang, favourites, userProperties } = useAppStore();
  const t = (en: string, ar: string) => (lang === "ar" ? ar : en);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!ready || !mounted) return null;

  // Combine static and user-created properties, then filter by favorites
  const staticFavourites = STATIC_PROPERTIES.filter((p) => favourites.includes(p.id));

  // Convert UserProperty to Property type for user-created favorites
  // Ensures main image is correctly set using centralized utility
  const userFavourites: Property[] = userProperties
    .filter((p) => favourites.includes(p.id))
    .map((p) => {
      // Use centralized image utility to get main image with fallback
      const mainImage = getMainImage(p);
      return {
        id: p.id,
        img: mainImage,                    // Always use main image
        images: p.images,                  // Keep gallery for lightbox
        badge: "For Rent",                 // Default badge for user properties
        title: p.title,
        titleAr: p.titleAr,
        location: p.location,
        locationAr: p.locationAr,
        beds: p.beds,
        baths: p.baths,
        area: p.area,
        priceNum: p.priceNum,
        priceLabel: p.priceLabel,
        pricePeriod: p.pricePeriod,
        type: p.type,
        description: p.description,
        descriptionAr: p.descriptionAr,
        amenities: p.amenities,
      };
    });

  // Combine all favorites in correct order
  const saved = [...staticFavourites, ...userFavourites];

  return (
    <div className="min-h-screen flex flex-col bg-[#fcf9f8]">
      {/* ── Custom Header ──────────────────────────────────────── */}
      <header className="bg-white border-b border-zinc-200 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 h-16 flex items-center gap-4">
          {/* Left Group: Back Arrow Icon (no text) + Rentify Logo */}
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

          {/* Spacer */}
          <div className="flex-grow" />

          {/* Right Group: Saved Count Badge */}
          <span className="text-zinc-500 font-semibold bg-zinc-100 px-3 py-1 rounded-full text-sm whitespace-nowrap">
            {saved.length} {t("saved", "محفوظ")}
          </span>
        </div>
      </header>

      {/* ── Main Content ──────────────────────────────────────── */}
      <main className="flex-grow max-w-7xl mx-auto w-full px-4 md:px-8 lg:px-12 py-12">
        <h1 className="text-3xl sm:text-4xl font-bold mb-8" style={{ fontFamily: "var(--font-headline)" }}>
          {t("Favorites", "المفضلة")}
        </h1>

        {saved.length === 0 ? (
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
            {saved.map((p) => (
              <PropertyCard key={p.id} property={p} />
            ))}
          </div>
        )}
      </main>

      <Footer />
    </div>
  );
}
