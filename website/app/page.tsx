"use client";

import { useState, useMemo, useEffect } from "react";
import dynamic from "next/dynamic";
import { useRouter } from "next/navigation";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import PropertyCard from "@/components/PropertyCard";
import CitySections from "@/components/CitySections";
import { STATIC_PROPERTIES, loadProperties } from "@/lib/properties";
import { useAppStore } from "@/store/useAppStore";
import type { Property } from "@/types";

const MapModal = dynamic(() => import("@/components/MapModal"), { ssr: false });

const CATEGORIES = [
  { id: "Apartment",  label: "Apartments",  labelAr: "شقق",       icon: "apartment" },
  { id: "Villa",      label: "Villas",      labelAr: "فلل",       icon: "villa" },
  { id: "Compound",   label: "Compounds",   labelAr: "كمباوند",   icon: "holiday_village" },
  { id: "House",      label: "Houses",      labelAr: "بيوت",      icon: "home" },
  { id: "Chalet",     label: "Chalets",     labelAr: "شاليهات",   icon: "cottage" },
  { id: "Studio",     label: "Studios",     labelAr: "ستوديو",    icon: "single_bed" },
];

export default function HomePage() {
  const router = useRouter();
  const lang = useAppStore((s) => s.lang);
  const t = (en: string, ar: string) => (lang === "ar" ? ar : en);
  const [activeCategory, setActiveCategory] = useState<string | null>(null);
  const [mapOpen, setMapOpen] = useState(false);
  const [properties, setProperties] = useState<Property[]>(STATIC_PROPERTIES);
  const [loading, setLoading] = useState(STATIC_PROPERTIES.length === 0);

  // Load properties from API on mount — start immediately
  useEffect(() => {
    // If cache is already filled (navigated back), skip
    if (STATIC_PROPERTIES.length > 0) {
      setProperties(STATIC_PROPERTIES);
      setLoading(false);
      return;
    }
    loadProperties().then((props) => {
      if (props.length > 0) setProperties(props);
      setLoading(false);
    });
  }, []);

  const filtered = useMemo(() =>
    activeCategory
      ? properties.filter((p) => p.type === activeCategory)
      : properties,
    [activeCategory, properties]
  );

  return (
    <div className="min-h-screen flex flex-col bg-[#fcf9f8]">
      <Navbar searchBar />

      {/* ── Category sub-nav ──────────────────────────────────── */}
      <nav className="sticky top-[72px] z-40 bg-[#fcf9f8]/95 backdrop-blur-sm border-b border-zinc-200/60">
        <div className="max-w-7xl mx-auto px-4 md:px-8 lg:px-12 flex items-center gap-4">
          <div className="flex items-center gap-2 md:gap-3 overflow-x-auto whitespace-nowrap hide-scrollbar flex-1 py-3 md:justify-center">

            {/* All */}
            <button
              onClick={() => setActiveCategory(null)}
              className={`flex items-center gap-1.5 px-3.5 py-2 rounded-full text-xs font-semibold transition-all select-none shrink-0 ${
                activeCategory === null
                  ? "bg-zinc-900 text-white shadow-md"
                  : "bg-white text-zinc-600 border border-zinc-200 hover:border-zinc-400 hover:shadow-sm"
              }`}
              style={{ fontFamily: "var(--font-headline)" }}
            >
              <span className="material-symbols-outlined text-sm" style={{ fontVariationSettings: "'FILL' 1" }}>grid_view</span>
              {t("All", "الكل")}
            </button>

            {CATEGORIES.map((cat) => (
              <button
                key={cat.id}
                onClick={() => setActiveCategory(activeCategory === cat.id ? null : cat.id)}
                className={`flex items-center gap-1.5 px-3.5 py-2 rounded-full text-xs font-semibold transition-all select-none shrink-0 ${
                  activeCategory === cat.id
                    ? "bg-zinc-900 text-white shadow-md"
                    : "bg-white text-zinc-600 border border-zinc-200 hover:border-zinc-400 hover:shadow-sm"
                }`}
                style={{ fontFamily: "var(--font-headline)" }}
              >
                <span className="material-symbols-outlined text-sm" style={{ fontVariationSettings: "'FILL' 1" }}>{cat.icon}</span>
                {t(cat.label, cat.labelAr)}
              </button>
            ))}
          </div>

          {/* Filters button */}
          <button
            onClick={() => router.push("/search")}
            className="shrink-0 flex items-center gap-1.5 border border-zinc-300 rounded-full px-3.5 py-2 hover:border-zinc-500 transition-colors text-xs font-semibold shadow-sm bg-white"
            style={{ fontFamily: "var(--font-headline)" }}
          >
            <span className="material-symbols-outlined text-sm">tune</span>
            {t("Filters", "فلاتر")}
          </button>
        </div>
      </nav>

      {/* ── City sections (no filter) / Property grid (filtered) ── */}
      <main className="flex-1 w-full">
        {loading ? (
          <div className="max-w-7xl mx-auto px-4 md:px-8 lg:px-12 py-8">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-x-6 gap-y-8">
              {Array.from({ length: 8 }).map((_, i) => (
                <div key={i} className="animate-pulse">
                  <div className="aspect-square rounded-xl bg-zinc-200 mb-3" />
                  <div className="h-4 bg-zinc-200 rounded w-3/4 mb-2" />
                  <div className="h-3 bg-zinc-100 rounded w-1/2" />
                </div>
              ))}
            </div>
          </div>
        ) : activeCategory === null ? (
          <CitySections properties={properties} />
        ) : filtered.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-24 gap-4 text-center">
            <span className="material-symbols-outlined text-5xl text-zinc-300">search_off</span>
            <p className="font-bold text-xl text-zinc-500" style={{ fontFamily: "var(--font-headline)" }}>
              {t("No properties match your filters", "لا توجد عقارات تطابق فلاترك")}
            </p>
            <button
              onClick={() => setActiveCategory(null)}
              className="mt-2 underline text-sm text-zinc-500 hover:text-zinc-900"
            >
              {t("Clear filters", "مسح الفلاتر")}
            </button>
          </div>
        ) : (
          <div className="max-w-7xl mx-auto px-4 md:px-8 lg:px-12 py-8">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-x-6 gap-y-8 md:gap-y-10">
              {filtered.map((p) => (
                <PropertyCard key={p.id} property={p} />
              ))}
            </div>
          </div>
        )}
      </main>

      {/* ── Show map button (only when browsing filtered results) ── */}
      {activeCategory !== null && (
        <div className="flex justify-center w-full py-8">
          <button
            onClick={() => setMapOpen(true)}
            className="bg-zinc-900 text-white flex items-center gap-2 px-8 py-4 rounded-full shadow-lg hover:scale-105 hover:bg-zinc-800 active:scale-95 transition-all duration-200"
          >
            <span className="font-semibold text-sm" style={{ fontFamily: "var(--font-headline)" }}>
              {t("Show map", "عرض الخريطة")}
            </span>
            <span
              className="material-symbols-outlined text-lg"
              style={{ fontVariationSettings: "'FILL' 1" }}
            >
              map
            </span>
          </button>
        </div>
      )}

      <MapModal open={mapOpen} onClose={() => setMapOpen(false)} properties={properties} />

      <Footer />
    </div>
  );
}
