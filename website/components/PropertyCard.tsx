"use client";

import { memo, useState } from "react";
import Link from "next/link";
import { useAppStore } from "@/store/useAppStore";
import type { Property } from "@/types";

/* Property image with fade-in on load */
const PropertyImage = memo(function PropertyImage({ src, alt }: { src: string; alt: string }) {
  const [loaded, setLoaded] = useState(false);
  return (
    <img
      src={src}
      alt={alt}
      loading="lazy"
      decoding="async"
      onLoad={() => setLoaded(true)}
      className={`absolute inset-0 w-full h-full object-cover group-hover:scale-105 transition-all duration-300 ${
        loaded ? "opacity-100" : "opacity-0"
      }`}
    />
  );
});

/* Renders up to 5 stars — filled, half, or empty */
const Stars = memo(function Stars({ rating, size = 12 }: { rating: number; size?: number }) {
  const dark = useAppStore((s) => s.darkMode);
  const filled = dark ? "#fbbf24" : "#FF385C";
  const half = dark ? "#fcd34d" : "#ff8fa3";
  return (
    <div className="flex items-center" style={{ gap: 1 }}>
      {[1, 2, 3, 4, 5].map((n) => {
        const fill = Math.min(1, Math.max(0, rating - (n - 1)));
        return (
          <span
            key={n}
            className="material-symbols-outlined"
            style={{
              fontSize: size,
              color: fill > 0.6 ? filled : fill > 0.1 ? half : (dark ? "#3f3f46" : "#e4e4e4"),
              fontVariationSettings: fill > 0.5 ? "'FILL' 1" : "'FILL' 0",
            }}
          >
            {fill > 0.25 && fill < 0.75 ? "star_half" : "star"}
          </span>
        );
      })}
    </div>
  );
});

export default memo(function PropertyCard({ property }: { property: Property }) {
  const favourites = useAppStore((s) => s.favourites);
  const toggleFavourite = useAppStore((s) => s.toggleFavourite);
  const lang = useAppStore((s) => s.lang);
  const darkMode = useAppStore((s) => s.darkMode);
  const isFav = favourites.includes(property.id);
  const t = (en: string, ar: string) => (lang === "ar" ? ar : en);
  const rating = property.rating ?? 4.9;
  const reviews = property.reviewCount ?? 18;
  const has3D = property.has3DSplat;

  const cardInner = (
    <Link
      href={`/details/${property.id}`}
      className="prop-card flex flex-col gap-3 group cursor-pointer"
      style={has3D ? { borderRadius: 13, background: "#fff", overflow: "hidden" } : undefined}
    >
      {/* Image */}
      <div className="aspect-square w-full relative overflow-hidden rounded-xl bg-zinc-200">
        <PropertyImage src={property.img} alt={property.title} />

        {/* Favourite */}
        <button
          className="absolute top-3 end-3 z-10"
          onClick={(e) => { e.preventDefault(); toggleFavourite(property.id); }}
        >
          <span
            className={`material-symbols-outlined drop-shadow-md pb-1 ${isFav ? (darkMode ? "text-[#fbbf24]" : "text-[#FF385C]") : "text-white/90"}`}
            style={{ fontVariationSettings: isFav ? "'FILL' 1" : "'FILL' 0" }}
          >
            favorite
          </span>
        </button>

        {/* Badge */}
        <div className="absolute top-3 start-3 bg-white/90 px-2 py-1 rounded-md text-xs font-bold shadow-sm">
          {t(
            property.badge,
            property.badge === "For Rent" ? "للإيجار" : property.badge === "For Sale" ? "للبيع" : property.badge
          )}
        </div>

        {/* 3D Gaussian Splatting indicator badge */}
        {has3D && (
          <div
            className="absolute bottom-3 end-3 flex items-center gap-1 px-2 py-1 rounded-full text-white text-[10px] font-bold"
            style={{
              background: "rgba(60,0,18,0.78)",
              backdropFilter: "blur(8px)",
              boxShadow: "0 0 0 1px rgba(255,56,92,0.5), 0 4px 14px rgba(186,0,54,0.45)",
              letterSpacing: "0.05em",
            }}
          >
            <span
              className="material-symbols-outlined text-white"
              style={{ fontSize: 11, fontVariationSettings: "'FILL' 1" }}
            >
              view_in_ar
            </span>
            {t("3D View", "عرض ثلاثي الأبعاد")}
          </div>
        )}

        {/* Rating pill — overlaid bottom-left on the photo */}
        <div
          className="absolute bottom-3 start-3 flex items-center gap-1 px-2 py-0.5 rounded-full text-white"
          style={{
            background: darkMode
              ? "linear-gradient(135deg, rgba(180,83,9,0.92), rgba(217,119,6,0.88))"
              : "linear-gradient(135deg, rgba(186,0,54,0.88), rgba(255,56,92,0.82))",
            backdropFilter: "blur(8px)",
            boxShadow: darkMode
              ? "0 2px 8px rgba(180,83,9,0.4)"
              : "0 2px 8px rgba(186,0,54,0.3)",
          }}
        >
          <span
            className="material-symbols-outlined text-white"
            style={{ fontSize: 9, fontVariationSettings: "'FILL' 1" }}
          >
            star
          </span>
          <span className="text-[11px] font-black tracking-wide" style={{ fontFamily: "var(--font-headline)" }}>
            {rating.toFixed(2)}
          </span>
          <span className="text-[9px] text-white/70 font-semibold">
            ({reviews})
          </span>
        </div>
      </div>

      {/* Info */}
      <div className={`flex flex-col gap-0.5${has3D ? " px-3 pb-3" : ""}`}>
        <div className="flex items-start justify-between gap-2">
          <h3
            className="font-bold text-base leading-tight flex-1"
            style={{ fontFamily: "var(--font-headline)" }}
          >
            {lang === "ar" ? property.locationAr : property.location}
          </h3>
        </div>
        <p className="text-zinc-500 text-sm">{lang === "ar" ? property.titleAr : property.title}</p>
        <p className="text-zinc-400 text-xs mt-0.5">
          {property.beds} {t("beds", "غرف")} · {property.baths} {t("baths", "حمامات")} · {property.area}م²
        </p>

        {/* Stars row */}
        <div className="flex items-center gap-2 mt-1.5">
          <Stars rating={rating} size={11} />
          <span className="text-xs text-zinc-400 font-medium">
            {reviews} {t("reviews", "تقييم")}
          </span>
        </div>

        <div className="mt-1.5">
          <span className="font-bold text-sm" style={{ fontFamily: "var(--font-headline)" }}>
            {property.priceLabel}
          </span>
          <span className="text-sm font-normal text-zinc-500">
            {" "}{t(
              property.pricePeriod,
              property.pricePeriod === "/ month" ? "/ شهر"
              : property.pricePeriod === "/ day" ? "/ يوم"
              : property.pricePeriod === "/ night" ? "/ ليلة"
              : property.pricePeriod
            )}
          </span>
        </div>
      </div>
    </Link>
  );

  if (!has3D) return cardInner;

  /* ── 3D Splat wrapper: animated gradient border + glow ── */
  return (
    <div
      style={{
        borderRadius: 16,
        padding: 3,
        background: darkMode
          ? "linear-gradient(135deg, #78350f, #b45309, #fbbf24, #78350f)"
          : "linear-gradient(135deg, #7c0025, #ba0036, #FF385C, #7c0025)",
        backgroundSize: "300% 300%",
        animation: "splat-border 3s linear infinite",
        boxShadow: darkMode
          ? "0 0 0 1px rgba(180,83,9,0.2), 0 0 18px rgba(251,191,36,0.3), 0 0 36px rgba(245,158,11,0.15)"
          : "0 0 0 1px rgba(186,0,54,0.2), 0 0 18px rgba(186,0,54,0.35), 0 0 36px rgba(255,56,92,0.15)",
      }}
    >
      {cardInner}
    </div>
  );
});
