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
  { id: "Apartment",  label: "Apartments",        labelAr: "شقق",         icon: "apartment",       color: "text-[#ba0036]",  bg: "bg-red-50"    },
  { id: "Villa",      label: "Villas",             labelAr: "فلل",         icon: "villa",            color: "text-amber-600", bg: "bg-amber-50"  },
  { id: "Compound",   label: "Compounds",          labelAr: "كمباوند",     icon: "holiday_village",  color: "text-emerald-600",bg: "bg-emerald-50"},
  { id: "House",      label: "Traditional Houses", labelAr: "بيوت قديمة",  icon: "home_work",        color: "text-orange-600",bg: "bg-orange-50" },
  { id: "Chalet",     label: "Chalets",            labelAr: "شاليهات",     icon: "beach_access",     color: "text-sky-500",   bg: "bg-sky-50"    },
  { id: "Studio",     label: "Studios",            labelAr: "ستوديو",      icon: "single_bed",       color: "text-pink-600",  bg: "bg-pink-50"   },
];

export default function HomePage() {
  const router = useRouter();
  const lang = useAppStore((s) => s.lang);
  const t = (en: string, ar: string) => (lang === "ar" ? ar : en);
  const [activeCategory, setActiveCategory] = useState<string | null>(null);
  const [mapOpen, setMapOpen] = useState(false);
  const [properties, setProperties] = useState<Property[]>(STATIC_PROPERTIES);

  // Load properties from API on mount
  useEffect(() => {
    loadProperties().then((props) => {
      if (props.length > 0) setProperties(props);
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
      <nav className="sticky top-20 z-40 bg-[#fcf9f8] border-b border-zinc-200/50">
        <div className="max-w-7xl mx-auto px-4 md:px-8 lg:px-12 flex items-center h-16 md:h-20">
          <div className="flex items-center gap-4 md:gap-8 lg:gap-10 overflow-x-auto whitespace-nowrap hide-scrollbar flex-1 py-3 md:py-4 md:justify-center">

            {/* All */}
            <button
              onClick={() => setActiveCategory(null)}
              className={`cat-chip flex flex-col items-center gap-1.5 md:gap-2 min-w-max cursor-pointer pb-2 select-none transition-all ${
                activeCategory === null ? "active border-b-2 border-zinc-900" : ""
              }`}
            >
              <div className="w-10 h-10 md:w-12 md:h-12 rounded-2xl bg-zinc-100 flex items-center justify-center transition-all">
                <span
                  className="material-symbols-outlined text-zinc-700 text-[24px] md:text-[28px]"
                  style={{ fontVariationSettings: "'FILL' 1" }}
                >
                  grid_view
                </span>
              </div>
              <span
                className="text-[10px] md:text-xs font-semibold whitespace-nowrap"
                style={{ fontFamily: "var(--font-headline)" }}
              >
                {t("All", "الكل")}
              </span>
            </button>

            {CATEGORIES.map((cat) => (
              <button
                key={cat.id}
                onClick={() => setActiveCategory(activeCategory === cat.id ? null : cat.id)}
                className={`cat-chip flex flex-col items-center gap-1.5 md:gap-2 min-w-max cursor-pointer pb-2 select-none transition-all ${
                  activeCategory === cat.id ? "active border-b-2 border-zinc-900" : ""
                }`}
              >
                <div className={`w-10 h-10 md:w-12 md:h-12 rounded-2xl ${cat.bg} flex items-center justify-center transition-all`}>
                  <span
                    className={`material-symbols-outlined ${cat.color} text-[24px] md:text-[28px]`}
                    style={{ fontVariationSettings: "'FILL' 1" }}
                  >
                    {cat.icon}
                  </span>
                </div>
                <span
                  className="text-[10px] md:text-xs font-semibold whitespace-nowrap"
                  style={{ fontFamily: "var(--font-headline)" }}
                >
                  {t(cat.label, cat.labelAr)}
                </span>
              </button>
            ))}
          </div>

          {/* Filters button — visible on all sizes, larger on desktop */}
          <button
            onClick={() => router.push("/search")}
            className="shrink-0 ms-3 md:ms-4 flex items-center gap-1.5 md:gap-2 border border-zinc-300 rounded-xl px-3 py-2 md:px-4 md:py-2.5 hover:border-zinc-500 transition-colors text-xs md:text-sm font-semibold shadow-sm"
            style={{ fontFamily: "var(--font-headline)" }}
          >
            <span className="material-symbols-outlined text-sm md:text-base">tune</span>
            {t("Filters", "فلاتر")}
          </button>
        </div>
      </nav>

      {/* ── City sections (no filter) / Property grid (filtered) ── */}
      <main className="flex-1 w-full">
        {activeCategory === null ? (
          /* Airbnb-style city sections */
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
