"use client";

import { useRef, useMemo, memo, useState, useEffect, useCallback } from "react";
import Link from "next/link";
import Image from "next/image";
import PropertyCard from "./PropertyCard";
import { useAppStore } from "@/store/useAppStore";
import { getApiBase } from "@/lib/api";
import type { Property } from "@/types";

/* ── Fallback images for cities without a custom hero ─────────── */
const FALLBACK_IMAGES: Record<string, string> = {
  Amman: "https://images.unsplash.com/photo-1610016302534-6f67f1c968d8?auto=format&fit=crop&w=900&q=80",
  Irbid: "https://images.unsplash.com/photo-1512917774080-9991f1c4c750?auto=format&fit=crop&w=900&q=80",
  Zarqa: "https://images.unsplash.com/photo-1509316785289-025f5b846b35?auto=format&fit=crop&w=900&q=80",
  Madaba: "https://images.unsplash.com/photo-1566438480900-0609be27a4be?auto=format&fit=crop&w=900&q=80",
  "Dead Sea": "https://images.unsplash.com/photo-1544550581-5f7ceaf7f992?auto=format&fit=crop&w=900&q=80",
  Karak: "https://images.unsplash.com/photo-1548013146-72479768bada?auto=format&fit=crop&w=900&q=80",
  Tafilah: "https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?auto=format&fit=crop&w=900&q=80",
  "Ma'an": "https://images.unsplash.com/photo-1580834341580-8c17a3a630ca?auto=format&fit=crop&w=900&q=80",
  Aqaba: "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=900&q=80",
  Mafraq: "https://images.unsplash.com/photo-1547036967-23d11aacaee0?auto=format&fit=crop&w=900&q=80",
  Jerash: "https://images.unsplash.com/photo-1561553590-267fc716698a?auto=format&fit=crop&w=900&q=80",
  Ajloun: "https://images.unsplash.com/photo-1500076656116-558758c991c1?auto=format&fit=crop&w=900&q=80",
  Salt: "https://images.unsplash.com/photo-1533929736458-ca588d08c8be?auto=format&fit=crop&w=900&q=80",
};

interface CityData {
  name: string;
  name_ar: string;
  hero_image: string | null;
  landmarks: string[];
  property_count: number;
}

function getCityImage(city: CityData): string {
  if (city.hero_image) {
    if (city.hero_image.startsWith("http")) return city.hero_image;
    const base = typeof window !== "undefined" ? (process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000") : "http://localhost:5000";
    return `${base}${city.hero_image}`;
  }
  return FALLBACK_IMAGES[city.name] || "https://images.unsplash.com/photo-1512917774080-9991f1c4c750?auto=format&fit=crop&w=900&q=80";
}

/* ── City subtitles ───────────────────────────────────────────────── */
const CITY_SUBTITLES: Record<string, { en: string; ar: string }> = {
  Amman: { en: "Jordan's vibrant capital", ar: "عاصمة الأردن النابضة بالحياة" },
  Aqaba: { en: "Jordan's coastal paradise", ar: "جنة الأردن الساحلية" },
  Irbid: { en: "The bride of the north", ar: "عروس الشمال" },
  "Dead Sea": { en: "The lowest point on Earth", ar: "أخفض نقطة على الأرض" },
  Jerash: { en: "Ancient Roman city", ar: "مدينة رومانية قديمة" },
  Madaba: { en: "City of mosaics", ar: "مدينة الفسيفساء" },
  Salt: { en: "UNESCO World Heritage city", ar: "مدينة التراث العالمي" },
  Ajloun: { en: "Green highlands and castles", ar: "مرتفعات خضراء وقلاع" },
  Karak: { en: "Historic crusader castle town", ar: "مدينة القلعة الصليبية التاريخية" },
  Zarqa: { en: "Jordan's industrial heart", ar: "قلب الأردن الصناعي" },
  "Wadi Rum": { en: "Valley of the Moon", ar: "وادي القمر" },
  Petra: { en: "Rose-red wonder of the world", ar: "أعجوبة العالم الوردية" },
  "Ma'an": { en: "Gateway to Petra", ar: "بوابة البتراء" },
  Tafilah: { en: "Dana nature reserve region", ar: "منطقة محمية ضانا" },
  Mafraq: { en: "Eastern desert gateway", ar: "بوابة الصحراء الشرقية" },
};

/* ── Legacy config for backward compat ─────────────────────────── */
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
  city,
  lang,
}: {
  city: CityData;
  lang: string;
}) {
  const t = (en: string, ar: string) => (lang === "ar" ? ar : en);
  const imgSrc = getCityImage(city);

  return (
    <Link
      href={`/search?city=${encodeURIComponent(city.name)}`}
      className="group relative rounded-2xl overflow-hidden shrink-0 w-52 cursor-pointer block"
      style={{ height: 176 }}
    >
      <img
        src={imgSrc}
        alt={city.name}
        loading="lazy"
        decoding="async"
        className="absolute inset-0 w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
      />
      {/* Gradient overlay */}
      <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/30 to-transparent" />

      <div className="absolute bottom-0 left-0 right-0 p-3">
        <p
          className="text-white font-bold text-base leading-tight"
          style={{ fontFamily: "var(--font-headline)", textShadow: "0 1px 4px rgba(0,0,0,0.5)" }}
        >
          {t(city.name, city.name_ar)}
        </p>

        {city.landmarks && city.landmarks.length > 0 && (
          <p className="text-white/75 text-[11px] mt-1 leading-snug line-clamp-2">
            {city.landmarks.join(" · ")}
          </p>
        )}

        {Number(city.property_count) > 0 && (
          <span className="inline-block mt-1.5 bg-white/20 backdrop-blur-sm text-white text-[10px] font-semibold px-2 py-0.5 rounded-full border border-white/30">
            {city.property_count} {t("stays", "إقامة")}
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
          href={`/search?city=${encodeURIComponent(config.key)}`}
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

        <div ref={scrollRef} className="flex gap-5 overflow-x-auto hide-scrollbar pb-2">
          {properties.slice(0, 10).map((p) => (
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

/* ── Lazy render wrapper — only renders children when near viewport */
function LazySection({ children, height = 300 }: { children: React.ReactNode; height?: number }) {
  const ref = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    if (!ref.current) return;
    const observer = new IntersectionObserver(
      ([entry]) => { if (entry.isIntersecting) { setVisible(true); observer.disconnect(); } },
      { rootMargin: "200px" }
    );
    observer.observe(ref.current);
    return () => observer.disconnect();
  }, []);

  return <div ref={ref}>{visible ? children : <div style={{ height }} />}</div>;
}

/* ── Dynamic city row (works for any city) ───────────────────────── */
const DynamicCityRow = memo(function DynamicCityRow({
  cityName,
  cityNameAr,
  subtitleEn,
  subtitleAr,
  properties,
  lang,
}: {
  cityName: string;
  cityNameAr: string;
  subtitleEn: string;
  subtitleAr: string;
  properties: Property[];
  lang: string;
}) {
  const scrollRef = useRef<HTMLDivElement>(null);
  const t = (en: string, ar: string) => (lang === "ar" ? ar : en);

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
            {t(`Stays in ${cityName}`, `إقامات في ${cityNameAr}`)}
          </h2>
          {subtitleEn && <p className="text-sm text-zinc-500 mt-1">{t(subtitleEn, subtitleAr)}</p>}
        </div>
        {properties.length > 0 && (
          <Link
            href={`/search?city=${encodeURIComponent(cityName)}`}
            className="shrink-0 text-sm font-semibold text-zinc-700 underline underline-offset-2 hover:text-zinc-900 transition-colors"
            style={{ fontFamily: "var(--font-headline)" }}
          >
            {t("Show all", "عرض الكل")} ({properties.length})
          </Link>
        )}
      </div>

      <div className="relative group/carousel">
        <button
          onClick={() => scroll("left")}
          aria-label="Scroll left"
          className="absolute left-0 top-1/3 -translate-y-1/2 -translate-x-5 z-10 bg-white rounded-full shadow-lg w-10 h-10 flex items-center justify-center border border-zinc-200 hover:shadow-xl hover:scale-105 active:scale-95 transition-all opacity-0 group-hover/carousel:opacity-100"
        >
          <span className="material-symbols-outlined text-zinc-800 text-xl leading-none">chevron_left</span>
        </button>

        <div ref={scrollRef} className="flex gap-5 overflow-x-auto hide-scrollbar pb-2">
          {properties.slice(0, 10).map((p) => (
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
  const [cities, setCities] = useState<CityData[]>([]);

  useEffect(() => {
    const base = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";
    fetch(`${base}/api/public/cities`)
      .then((r) => r.json())
      .then((json) => { if (json.success) setCities(json.data); })
      .catch(() => {});
  }, []);

  const citiesWithListings = useMemo(
    () => CITY_CONFIG.filter((cfg) => properties.some((p) => cfg.match(p.location))),
    [properties]
  );

  const scrollExplore = (dir: "left" | "right") => {
    if (!exploreRef.current) return;
    const el = exploreRef.current;
    const amount = 700;
    const target = el.scrollLeft + (dir === "left" ? -amount : amount);
    const start = el.scrollLeft;
    const diff = target - start;
    const startTime = performance.now();
    const duration = 150;
    (function frame(now: number) {
      const t = Math.min((now - startTime) / duration, 1);
      el.scrollLeft = start + diff * t * (2 - t); // ease-out quad
      if (t < 1) requestAnimationFrame(frame);
    })(startTime);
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
            className="absolute left-0 top-1/2 -translate-y-1/2 -translate-x-4 z-10 bg-white rounded-full shadow-md w-9 h-9 flex items-center justify-center border border-zinc-200 hover:shadow-lg hover:scale-110 active:scale-90 transition-transform duration-150"
          >
            <span className="material-symbols-outlined text-zinc-800 text-lg leading-none">chevron_left</span>
          </button>

          <div ref={exploreRef} className="flex gap-4 overflow-x-auto hide-scrollbar pb-2">
            {cities.map((city) => (
              <DestinationCard
                key={city.name}
                city={city}
                lang={lang}
              />
            ))}
          </div>

          {/* Right arrow */}
          <button
            onClick={() => scrollExplore("right")}
            aria-label="Scroll right"
            className="absolute right-0 top-1/2 -translate-y-1/2 translate-x-4 z-10 bg-white rounded-full shadow-md w-9 h-9 flex items-center justify-center border border-zinc-200 hover:shadow-lg hover:scale-110 active:scale-90 transition-transform duration-150"
          >
            <span className="material-symbols-outlined text-zinc-800 text-lg leading-none">chevron_right</span>
          </button>
        </div>
      </div>

      {/* ── Per-city carousels (all cities) ──────────────────────── */}
      <div className="py-8">
        {cities.map((city) => {
          const cityProperties = properties.filter((p) =>
            p.location && city.name && p.location.toLowerCase().includes(city.name.toLowerCase())
          );
          if (cityProperties.length === 0) return null;
          const sub = CITY_SUBTITLES[city.name];
          return (
            <LazySection key={city.name}>
              <DynamicCityRow
                cityName={city.name}
                cityNameAr={city.name_ar}
                subtitleEn={sub?.en || ""}
                subtitleAr={sub?.ar || ""}
                properties={cityProperties}
                lang={lang}
              />
            </LazySection>
          );
        })}
      </div>

    </div>
  );
}
