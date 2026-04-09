"use client";

import { useRef, useMemo, memo, useState, useEffect } from "react";
import Link from "next/link";
import Image from "next/image";
import PropertyCard from "./PropertyCard";
import { useAppStore } from "@/store/useAppStore";
import type { Property } from "@/types";

/* ── All Jordanian destinations (Explore section) ───────────────── */
const EXPLORE_DESTINATIONS = [
  {
    key: "Amman",
    nameAr: "عمّان",
    heroImg: "https://images.unsplash.com/photo-1610016302534-6f67f1c968d8?ixlib=rb-4.0.3&auto=format&fit=crop&w=900&q=80",
    landmarks: ["Amman Citadel", "Roman Theater", "Rainbow Street"],
  },
  {
    key: "Irbid",
    nameAr: "إربد",
    heroImg: "https://images.unsplash.com/photo-1512917774080-9991f1c4c750?ixlib=rb-4.0.3&auto=format&fit=crop&w=900&q=80",
    landmarks: ["Umm Qais"],
  },
  {
    key: "Zarqa",
    nameAr: "الزرقاء",
    heroImg: "https://images.unsplash.com/photo-1509316785289-025f5b846b35?ixlib=rb-4.0.3&auto=format&fit=crop&w=900&q=80",
    landmarks: ["Azraq Wetland Reserve", "Qasr Azraq"],
  },
  {
    key: "Balqa",
    nameAr: "البلقاء (السلط)",
    heroImg: "https://images.unsplash.com/photo-1533929736458-ca588d08c8be?ixlib=rb-4.0.3&auto=format&fit=crop&w=900&q=80",
    landmarks: ["As-Salt Old Town", "Salt Heritage Museum"],
  },
  {
    key: "Madaba",
    nameAr: "مادبا",
    heroImg: "https://images.unsplash.com/photo-1566438480900-0609be27a4be?ixlib=rb-4.0.3&auto=format&fit=crop&w=900&q=80",
    landmarks: ["St. George Church", "Mount Nebo"],
  },
  {
    key: "Dead Sea",
    nameAr: "البحر الميت",
    heroImg: "https://images.unsplash.com/photo-1544550581-5f7ceaf7f992?ixlib=rb-4.0.3&auto=format&fit=crop&w=900&q=80",
    landmarks: ["Lowest Point on Earth", "Mineral Beaches"],
  },
  {
    key: "Karak",
    nameAr: "الكرك",
    heroImg: "https://images.unsplash.com/photo-1548013146-72479768bada?ixlib=rb-4.0.3&auto=format&fit=crop&w=900&q=80",
    landmarks: ["Karak Castle"],
  },
  {
    key: "Tafilah",
    nameAr: "الطفيلة",
    heroImg: "https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?ixlib=rb-4.0.3&auto=format&fit=crop&w=900&q=80",
    landmarks: ["Dana Biosphere Reserve"],
  },
  {
    key: "Ma'an",
    nameAr: "معان",
    heroImg: "https://images.unsplash.com/photo-1580834341580-8c17a3a630ca?ixlib=rb-4.0.3&auto=format&fit=crop&w=900&q=80",
    landmarks: ["Petra", "Wadi Rum"],
  },
  {
    key: "Aqaba",
    nameAr: "العقبة",
    heroImg: "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?ixlib=rb-4.0.3&auto=format&fit=crop&w=900&q=80",
    landmarks: ["Aqaba Marine Park", "Aqaba Fort"],
  },
  {
    key: "Mafraq",
    nameAr: "المفرق",
    heroImg: "https://images.unsplash.com/photo-1547036967-23d11aacaee0?ixlib=rb-4.0.3&auto=format&fit=crop&w=900&q=80",
    landmarks: ["Qasr Amra", "Umm al-Jimal"],
  },
  {
    key: "Jerash",
    nameAr: "جرش",
    heroImg: "https://images.unsplash.com/photo-1561553590-267fc716698a?ixlib=rb-4.0.3&auto=format&fit=crop&w=900&q=80",
    landmarks: ["Jerash Ruins"],
  },
  {
    key: "Ajloun",
    nameAr: "عجلون",
    heroImg: "https://images.unsplash.com/photo-1500076656116-558758c991c1?ixlib=rb-4.0.3&auto=format&fit=crop&w=900&q=80",
    landmarks: ["Ajloun Castle", "Ajloun Forest Reserve"],
  },
];

/* ── City carousel config (only cities with listings) ───────────── */
const CITY_CONFIG = [
  {
    key: "Amman",
    match: (loc: string) => loc.startsWith("Amman"),
    titleEn: "Popular stays in Amman",
    titleAr: "إقامات شهيرة في عمّان",
    subtitleEn: "Jordan's vibrant capital",
    subtitleAr: "عاصمة الأردن النابضة بالحياة",
  },
  {
    key: "Dead Sea",
    match: (loc: string) => loc.includes("Dead Sea"),
    titleEn: "Escapes at the Dead Sea",
    titleAr: "عطلات البحر الميت",
    subtitleEn: "The world's lowest point",
    subtitleAr: "أخفض نقطة في العالم",
  },
  {
    key: "Irbid",
    match: (loc: string) => loc.startsWith("Irbid"),
    titleEn: "Homes in Irbid",
    titleAr: "منازل في إربد",
    subtitleEn: "The city of culture & universities",
    subtitleAr: "مدينة الثقافة والجامعات",
  },
  {
    key: "Ajloun",
    match: (loc: string) => loc.startsWith("Ajloun"),
    titleEn: "Nature retreats in Ajloun",
    titleAr: "منتجعات الطبيعة في عجلون",
    subtitleEn: "Ancient forests & olive groves",
    subtitleAr: "غابات عريقة وبساتين الزيتون",
  },
  {
    key: "Aqaba",
    match: (loc: string) => loc.startsWith("Aqaba"),
    titleEn: "Beachside stays in Aqaba",
    titleAr: "إقامات على الشاطئ في العقبة",
    subtitleEn: "Jordan's only sea access",
    subtitleAr: "المنفذ البحري الوحيد للأردن",
  },
];

/* ── Destination card ─────────────────────────────────────────────── */
const DestinationCard = memo(function DestinationCard({
  dest,
  lang,
  propCount,
}: {
  dest: (typeof EXPLORE_DESTINATIONS)[0];
  lang: string;
  propCount: number;
}) {
  const t = (en: string, ar: string) => (lang === "ar" ? ar : en);

  return (
    <Link
      href={`/?city=${dest.key}`}
      className="group relative rounded-2xl overflow-hidden shrink-0 w-52 cursor-pointer block"
      style={{ height: 176 }}
    >
      <Image
        src={dest.heroImg}
        alt={dest.key}
        fill
        className="object-cover transition-transform duration-500 group-hover:scale-110"
        sizes="208px"
      />
      {/* Gradient overlay */}
      <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/30 to-transparent" />

      <div className="absolute bottom-0 left-0 right-0 p-3">
        {/* City name */}
        <p
          className="text-white font-bold text-base leading-tight"
          style={{ fontFamily: "var(--font-headline)", textShadow: "0 1px 4px rgba(0,0,0,0.5)" }}
        >
          {t(dest.key, dest.nameAr)}
        </p>

        {/* Landmarks */}
        <p className="text-white/75 text-[11px] mt-1 leading-snug line-clamp-2">
          {dest.landmarks.join(" · ")}
        </p>

        {/* Property count badge (only if listings exist) */}
        {propCount > 0 && (
          <span className="inline-block mt-1.5 bg-white/20 backdrop-blur-sm text-white text-[10px] font-semibold px-2 py-0.5 rounded-full border border-white/30">
            {propCount} {t("stays", "إقامة")}
          </span>
        )}
      </div>
    </Link>
  );
});

/* ── City carousel row ────────────────────────────────────────────── */
const CityRow = memo(function CityRow({
  config,
  lang,
  allProperties,
}: {
  config: (typeof CITY_CONFIG)[0];
  lang: string;
  allProperties: Property[];
}) {
  const scrollRef = useRef<HTMLDivElement>(null);
  const t = (en: string, ar: string) => (lang === "ar" ? ar : en);
  const properties = useMemo(() => allProperties.filter((p) => config.match(p.location)), [config, allProperties]);

  if (properties.length === 0) return null;

  const scroll = (dir: "left" | "right") => {
    if (!scrollRef.current) return;
    scrollRef.current.scrollBy({ left: dir === "left" ? -320 : 320, behavior: "smooth" });
  };

  return (
    <section className="mb-16">
      <div className="flex items-end justify-between mb-5">
        <div>
          <h2
            className="text-2xl font-bold text-zinc-900 leading-tight"
            style={{ fontFamily: "var(--font-headline)" }}
          >
            {t(config.titleEn, config.titleAr)}
          </h2>
          <p className="text-sm text-zinc-500 mt-1">{t(config.subtitleEn, config.subtitleAr)}</p>
        </div>
        <Link
          href={`/?city=${config.key}`}
          className="shrink-0 text-sm font-semibold text-zinc-700 underline underline-offset-2 hover:text-zinc-900 transition-colors"
          style={{ fontFamily: "var(--font-headline)" }}
        >
          {t("Show all", "عرض الكل")}
        </Link>
      </div>

      <div className="relative group/carousel">
        <button
          onClick={() => scroll("left")}
          aria-label="Scroll left"
          className="absolute left-0 top-1/3 -translate-y-1/2 -translate-x-5 z-10 bg-white rounded-full shadow-lg w-10 h-10 flex items-center justify-center border border-zinc-200 hover:shadow-xl hover:scale-105 active:scale-95 transition-all opacity-0 group-hover/carousel:opacity-100"
        >
          <span className="material-symbols-outlined text-zinc-800 text-xl leading-none">chevron_left</span>
        </button>

        <div ref={scrollRef} className="flex gap-5 overflow-x-auto hide-scrollbar pb-2 scroll-smooth">
          {properties.map((p) => (
            <div key={p.id} className="w-64 shrink-0">
              <PropertyCard property={p} />
            </div>
          ))}
        </div>

        <button
          onClick={() => scroll("right")}
          aria-label="Scroll right"
          className="absolute right-0 top-1/3 -translate-y-1/2 translate-x-5 z-10 bg-white rounded-full shadow-lg w-10 h-10 flex items-center justify-center border border-zinc-200 hover:shadow-xl hover:scale-105 active:scale-95 transition-all opacity-0 group-hover/carousel:opacity-100"
        >
          <span className="material-symbols-outlined text-zinc-800 text-xl leading-none">chevron_right</span>
        </button>
      </div>
    </section>
  );
});

/* ── Main export ──────────────────────────────────────────────────── */
export default function CitySections({ properties }: { properties: Property[] }) {
  const lang = useAppStore((s) => s.lang);
  const t = (en: string, ar: string) => (lang === "ar" ? ar : en);
  const exploreRef = useRef<HTMLDivElement>(null);

  const citiesWithListings = useMemo(
    () => CITY_CONFIG.filter((cfg) => properties.some((p) => cfg.match(p.location))),
    [properties]
  );

  const scrollExplore = (dir: "left" | "right") => {
    if (!exploreRef.current) return;
    exploreRef.current.scrollBy({ left: dir === "left" ? -440 : 440, behavior: "smooth" });
  };

  return (
    <div className="max-w-[2520px] mx-auto xl:px-20 md:px-10 px-4">

      {/* ── Explore Jordan ────────────────────────────────────────── */}
      <div className="py-10 border-b border-zinc-100 mb-12">
        <h2
          className="text-3xl font-bold text-zinc-900 mb-1"
          style={{ fontFamily: "var(--font-headline)" }}
        >
          {t("Explore Jordan", "استكشف الأردن")}
        </h2>
        <p className="text-zinc-500 text-sm mb-6">
          {t("Discover destinations across the Kingdom", "اكتشف وجهات في أرجاء المملكة")}
        </p>

        <div className="relative group/explore">
          {/* Left arrow */}
          <button
            onClick={() => scrollExplore("left")}
            aria-label="Scroll left"
            className="absolute left-0 top-1/2 -translate-y-1/2 -translate-x-5 z-10 bg-white rounded-full shadow-lg w-10 h-10 flex items-center justify-center border border-zinc-200 hover:shadow-xl hover:scale-105 active:scale-95 transition-all opacity-0 group-hover/explore:opacity-100"
          >
            <span className="material-symbols-outlined text-zinc-800 text-xl leading-none">chevron_left</span>
          </button>

          <div ref={exploreRef} className="flex gap-4 overflow-x-auto hide-scrollbar pb-2 scroll-smooth">
            {EXPLORE_DESTINATIONS.map((dest) => (
              <DestinationCard
                key={dest.key}
                dest={dest}
                lang={lang}
                propCount={properties.filter((p) => p.location.includes(dest.key)).length}
              />
            ))}
          </div>

          {/* Right arrow */}
          <button
            onClick={() => scrollExplore("right")}
            aria-label="Scroll right"
            className="absolute right-0 top-1/2 -translate-y-1/2 translate-x-5 z-10 bg-white rounded-full shadow-lg w-10 h-10 flex items-center justify-center border border-zinc-200 hover:shadow-xl hover:scale-105 active:scale-95 transition-all opacity-0 group-hover/explore:opacity-100"
          >
            <span className="material-symbols-outlined text-zinc-800 text-xl leading-none">chevron_right</span>
          </button>
        </div>
      </div>

      {/* ── Per-city carousels ────────────────────────────────────── */}
      <div className="py-8">
        {citiesWithListings.map((cfg) => (
          <CityRow key={cfg.key} config={cfg} lang={lang} allProperties={properties} />
        ))}
      </div>

    </div>
  );
}
