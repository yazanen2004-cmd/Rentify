"use client";

import { useEffect, useState, useRef } from "react";

interface CityData {
  name: string;
  name_ar: string;
  hero_image: string | null;
  landmarks: string[];
  property_count: number;
}

const CITY_SUBTITLES: Record<string, { en: string; ar: string }> = {
  Amman: { en: "Jordan's vibrant capital — where ancient history meets modern life", ar: "عاصمة الأردن النابضة — حيث يلتقي التاريخ العريق بالحياة العصرية" },
  Aqaba: { en: "Jordan's coastal paradise on the Red Sea", ar: "جنة الأردن الساحلية على البحر الأحمر" },
  Irbid: { en: "The bride of the north — culture, education, and warm hospitality", ar: "عروس الشمال — ثقافة وتعليم وضيافة دافئة" },
  "Dead Sea": { en: "Float at the lowest point on Earth — a healing wonder", ar: "طفُ عند أخفض نقطة على الأرض — أعجوبة شفائية" },
  Jerash: { en: "Walk through 2,000 years of Roman grandeur", ar: "تجوّل عبر 2000 عام من العظمة الرومانية" },
  Madaba: { en: "The city of mosaics — art beneath your feet", ar: "مدينة الفسيفساء — فنٌ تحت قدميك" },
  Salt: { en: "A UNESCO treasure of Ottoman architecture and warmth", ar: "كنز يونسكو من العمارة العثمانية والدفء" },
  Ajloun: { en: "Green highlands, ancient castles, and forest trails", ar: "مرتفعات خضراء وقلاع قديمة ومسارات غابات" },
  Karak: { en: "A fortress city with stories etched in every stone", ar: "مدينة القلعة بقصص محفورة في كل حجر" },
  Zarqa: { en: "Jordan's industrial heart and growing urban center", ar: "قلب الأردن الصناعي ومركز حضري متنامٍ" },
  "Wadi Rum": { en: "The Valley of the Moon — Mars on Earth", ar: "وادي القمر — المريخ على الأرض" },
  Petra: { en: "The rose-red city — a wonder of the ancient world", ar: "المدينة الوردية — أعجوبة العالم القديم" },
  "Ma'an": { en: "Gateway to Petra and the southern desert", ar: "بوابة البتراء والصحراء الجنوبية" },
  Tafilah: { en: "Home of Dana — where nature breathes freely", ar: "موطن ضانا — حيث تتنفس الطبيعة بحرية" },
  Mafraq: { en: "Eastern desert castles and ancient ruins", ar: "قصور الصحراء الشرقية وآثار قديمة" },
};

function getCityImageUrl(city: CityData): string {
  if (city.hero_image) {
    if (city.hero_image.startsWith("http")) return city.hero_image;
    const base = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";
    return `${base}${city.hero_image}`;
  }
  return "";
}

export default function CityHero({ cityName, lang, propertyCount }: { cityName: string; lang: string; propertyCount: number }) {
  const [city, setCity] = useState<CityData | null>(null);
  const [loaded, setLoaded] = useState(false);
  const [scrollY, setScrollY] = useState(0);
  const heroRef = useRef<HTMLDivElement>(null);
  const t = (en: string, ar: string) => (lang === "ar" ? ar : en);

  useEffect(() => {
    const base = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";
    fetch(`${base}/api/public/cities`)
      .then((r) => r.json())
      .then((json) => {
        if (json.success) {
          const found = json.data.find((c: CityData) => c.name.toLowerCase() === cityName.toLowerCase());
          if (found) setCity(found);
        }
      })
      .catch(() => {});
  }, [cityName]);

  // Parallax scroll effect
  useEffect(() => {
    const handleScroll = () => {
      if (heroRef.current) {
        const rect = heroRef.current.getBoundingClientRect();
        if (rect.bottom > 0) {
          setScrollY(window.scrollY * 0.4);
        }
      }
    };
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  if (!city) return null;

  const imgUrl = getCityImageUrl(city);
  const subtitle = CITY_SUBTITLES[city.name];

  return (
    <div ref={heroRef} className="relative w-full overflow-hidden" style={{ height: 420 }}>
      {/* Background image with Ken Burns + parallax */}
      {imgUrl && (
        <div
          className="absolute inset-0 w-full h-full"
          style={{ transform: `translateY(${scrollY}px)` }}
        >
          <img
            src={imgUrl}
            alt={city.name}
            onLoad={() => setLoaded(true)}
            className={`w-full h-[120%] object-cover transition-all duration-[2s] ${
              loaded ? "scale-105 animate-ken-burns" : "scale-110 blur-sm"
            }`}
          />
        </div>
      )}

      {/* Gradient overlays */}
      <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/40 to-black/20" />
      <div className="absolute inset-0 bg-gradient-to-r from-black/50 via-transparent to-transparent" />

      {/* Content */}
      <div className="absolute inset-0 flex items-end">
        <div className="max-w-7xl mx-auto w-full px-4 md:px-8 lg:px-12 pb-10">
          {/* City name */}
          <div className={`transition-all duration-700 ${loaded ? "opacity-100 translate-y-0" : "opacity-0 translate-y-6"}`}>
            <div className="flex items-center gap-3 mb-3">
              <span className="material-symbols-outlined text-white/60 text-xl" style={{ fontVariationSettings: "'FILL' 1" }}>location_on</span>
              <span className="text-white/60 text-sm font-medium uppercase tracking-widest">{t("Explore", "استكشف")}</span>
            </div>
            <h1
              className="text-5xl md:text-6xl font-extrabold text-white mb-3 leading-tight"
              style={{
                fontFamily: "var(--font-headline)",
                textShadow: "0 2px 20px rgba(0,0,0,0.5)",
              }}
            >
              {t(city.name, city.name_ar)}
            </h1>
          </div>

          {/* Subtitle */}
          <div className={`transition-all duration-700 delay-200 ${loaded ? "opacity-100 translate-y-0" : "opacity-0 translate-y-6"}`}>
            <p className="text-white/85 text-lg md:text-xl max-w-xl leading-relaxed mb-4" style={{ textShadow: "0 1px 8px rgba(0,0,0,0.4)" }}>
              {subtitle ? t(subtitle.en, subtitle.ar) : ""}
            </p>
          </div>

          {/* Landmarks + count */}
          <div className={`flex flex-wrap items-center gap-3 transition-all duration-700 delay-400 ${loaded ? "opacity-100 translate-y-0" : "opacity-0 translate-y-6"}`}>
            {city.landmarks && city.landmarks.length > 0 && (
              <div className="flex items-center gap-2 bg-white/10 backdrop-blur-md rounded-full px-4 py-2 border border-white/20">
                <span className="material-symbols-outlined text-white/70 text-sm">travel_explore</span>
                <span className="text-white/90 text-xs font-medium">
                  {city.landmarks.slice(0, 3).join(" · ")}
                </span>
              </div>
            )}
            {propertyCount > 0 && (
              <div className="flex items-center gap-2 bg-white/10 backdrop-blur-md rounded-full px-4 py-2 border border-white/20">
                <span className="material-symbols-outlined text-white/70 text-sm" style={{ fontVariationSettings: "'FILL' 1" }}>home</span>
                <span className="text-white/90 text-xs font-medium">
                  {propertyCount} {t("stays available", "إقامة متاحة")}
                </span>
              </div>
            )}
          </div>
        </div>
      </div>

      <style jsx global>{`
        @keyframes ken-burns {
          0% { transform: scale(1.05); }
          50% { transform: scale(1.12) translateX(-1%); }
          100% { transform: scale(1.05); }
        }
        .animate-ken-burns {
          animation: ken-burns 20s ease-in-out infinite;
        }
      `}</style>
    </div>
  );
}
