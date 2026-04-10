"use client";

import { use, useState, useEffect } from "react";
import { notFound, useRouter } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import dynamic from "next/dynamic";
import { getPropertyById, fetchPropertyById } from "@/lib/properties";
import { getHostById } from "@/lib/hosts";
import { useAppStore, getReviewPermission } from "@/store/useAppStore";
import SmartDateRangePicker from "@/components/SmartDateRangePicker";
import ImageGalleryLightbox from "@/components/ImageGalleryLightbox";
import { calculateBooking } from "@/lib/bookingCalculations";
import { getMainImage } from "@/lib/imageUtils";

const PropertyMap = dynamic(() => import("@/components/PropertyMap"), { ssr: false });

const AMENITY_ICONS: Record<string, string> = {
  Wifi: "wifi",
  Kitchen: "kitchen",
  "Free parking on premises": "local_parking",
  Pool: "pool",
  TV: "tv",
  "Air conditioning": "ac_unit",
};

const AMENITY_AR: Record<string, string> = {
  Wifi: "واي فاي",
  Kitchen: "مطبخ",
  "Free parking on premises": "موقف سيارات مجاني",
  Pool: "مسبح",
  TV: "تلفاز",
  "Air conditioning": "تكييف هواء",
};

/* ── Seeded pseudo-random (consistent per property) ── */
function seededRand(seed: number, min: number, max: number) {
  const x = Math.sin(seed) * 10000;
  return min + (x - Math.floor(x)) * (max - min);
}

/* ── Generate rating breakdown from overall score ── */
function getBreakdown(base: number, id: string) {
  const s = id.split("").reduce((a, c) => a + c.charCodeAt(0), 0);
  const v = (offset: number) => Math.round(Math.min(5, Math.max(3.8, base + seededRand(s + offset, -0.35, 0.25))) * 10) / 10;
  return {
    cleanliness: v(1), accuracy: v(2), checkin: v(3),
    communication: v(4), location: v(5), value: v(6),
  };
}

/* ── Mock reviews ── */
const MOCK_REVIEWS = [
  { name: "Sarah K.",    date: "November 2024", avatar: "S", comment: "Absolutely stunning place! Clean, well-equipped and exactly as described. The host was super responsive. We'll definitely be coming back.", commentAr: "مكان رائع ومذهل! نظيف ومجهز جيداً وكما هو موصوف تماماً. المضيف كان متجاوباً بشكل رائع. سنعود بالتأكيد." },
  { name: "Mohammed A.", date: "October 2024",  avatar: "M", comment: "Great location and very comfortable stay. The amenities were top-notch and check-in was seamless. Highly recommended!", commentAr: "موقع رائع وإقامة مريحة جداً. وسائل الراحة كانت من أعلى المستويات وكان تسجيل الوصول سلساً. أنصح به بشدة!" },
  { name: "Lina T.",     date: "September 2024",avatar: "L", comment: "We had a wonderful family trip staying here. The space is spacious and the neighborhood is quiet and safe. Perfect!",  commentAr: "قضينا رحلة عائلية رائعة هنا. المكان فسيح والحي هادئ وآمن. مثالي!" },
  { name: "Omar R.",     date: "August 2024",   avatar: "O", comment: "Second time staying here and it keeps getting better. The host always goes the extra mile to make sure everything is perfect.", commentAr: "المرة الثانية التي أقيم فيها هنا وتزداد روعة. يبذل المضيف جهداً إضافياً دائماً لضمان أن كل شيء مثالي." },
];

/* ── Review categories ── */
const REVIEW_CATS = [
  { key: "cleanliness",   icon: "cleaning_services", en: "Cleanliness",    ar: "النظافة"          },
  { key: "accuracy",      icon: "fact_check",         en: "Accuracy",       ar: "الدقة"            },
  { key: "checkin",       icon: "key",                en: "Check-in",       ar: "تسجيل الوصول"     },
  { key: "communication", icon: "chat_bubble",        en: "Communication",  ar: "التواصل"          },
  { key: "location",      icon: "location_on",        en: "Location",       ar: "الموقع"           },
  { key: "value",         icon: "diamond",            en: "Value",          ar: "القيمة"           },
] as const;

export default function DetailsPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const cachedProperty = getPropertyById(decodeURIComponent(id));
  const [property, setProperty] = useState(cachedProperty);
  const { lang, favourites, toggleFavourite, bookings, darkMode } = useAppStore();

  // Fetch fresh data from detail API to get owner info
  useEffect(() => {
    fetchPropertyById(decodeURIComponent(id)).then((p) => {
      if (p) setProperty(p);
    });
  }, [id]);
  const router = useRouter();
  const t = (en: string, ar: string) => (lang === "ar" ? ar : en);

  // Accent colors — gold in dark mode, pink in light
  const ac = darkMode ? "#fbbf24" : "#FF385C";
  const acDark = darkMode ? "#d97706" : "#ba0036";
  const acGrad = darkMode
    ? "linear-gradient(135deg, #b45309, #d97706)"
    : "linear-gradient(135deg, #ba0036, #FF385C)";
  const acGradH = darkMode
    ? "linear-gradient(110deg, #b45309, #d97706)"
    : "linear-gradient(110deg, #ba0036, #FF385C)";
  const acShadow = darkMode
    ? "0 4px 14px rgba(180,83,9,0.35)"
    : "0 4px 14px rgba(186,0,54,0.35)";
  const acShadowLg = darkMode
    ? "0 8px 24px rgba(180,83,9,0.35)"
    : "0 8px 24px rgba(186,0,54,0.3)";
  const acGlow = (on: boolean) => darkMode
    ? `0 0 ${on ? "14px" : "7px"} rgba(251,191,36,${on ? "0.7" : "0.4"})`
    : `0 0 ${on ? "14px" : "7px"} rgba(255,56,92,${on ? "0.7" : "0.4"})`;
  const acTint = darkMode ? "rgba(180,83,9,0.12)" : "rgba(186,0,54,0.08)";
  const acBgLight = darkMode
    ? "linear-gradient(110deg, #1a150f, #1f1a13)"
    : "linear-gradient(110deg, #fff0f3, #fff5f7)";
  const acBorderLight = darkMode
    ? "1px solid rgba(251,191,36,0.15)"
    : "1px solid rgba(255,56,92,0.15)";
  const acFocusBorder = darkMode ? "#fbbf24" : "#FF385C";
  const acFocusShadow = darkMode
    ? "0 0 0 3px rgba(251,191,36,0.1)"
    : "0 0 0 3px rgba(255,56,92,0.08)";
  const acEmpty = darkMode ? "#3f3f46" : "#e4e4e4";

  if (!property) notFound();

  const isFav = favourites.includes(property.id);

  // Check if user can write a review
  const reviewPermission = getReviewPermission(property.id, bookings);

  /* ── Review form state ── */
  type Review = { name: string; date: string; avatar: string; comment: string; commentAr: string; stars: number; images?: string[] };
  const [reviews, setReviews] = useState<Review[]>(
    MOCK_REVIEWS.map(r => ({ ...r, stars: 5 }))
  );
  const [bookCheckIn, setBookCheckIn] = useState<Date | null>(null);
  const [bookCheckOut, setBookCheckOut] = useState<Date | null>(null);
  const [unitCount, setUnitCount] = useState(0); // Days/Months/Years count
  const [formOpen, setFormOpen] = useState(false);
  const [formName, setFormName] = useState("");
  const [formComment, setFormComment] = useState("");
  const [formImages, setFormImages] = useState<string[]>([]);
  const [catRatings, setCatRatings] = useState<Record<string, number>>({});
  const [hoverCat, setHoverCat] = useState<{ key: string; n: number } | null>(null);
  const [submitted, setSubmitted] = useState(false);
  const [shareToast, setShareToast] = useState<{ message: string; type: "success" | "error" } | null>(null);

  function handleImageUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const files = Array.from(e.target.files ?? []);
    const remaining = 4 - formImages.length;
    files.slice(0, remaining).forEach(file => {
      const reader = new FileReader();
      reader.onload = ev => {
        if (ev.target?.result) {
          setFormImages(prev => [...prev, ev.target!.result as string]);
        }
      };
      reader.readAsDataURL(file);
    });
    e.target.value = "";
  }

  const allCatsRated = REVIEW_CATS.every(c => (catRatings[c.key] ?? 0) > 0);
  const ratedCats = REVIEW_CATS.filter(c => (catRatings[c.key] ?? 0) > 0);
  const liveAvg = ratedCats.length > 0
    ? ratedCats.reduce((sum, c) => sum + catRatings[c.key], 0) / ratedCats.length
    : 0;

  function submitReview() {
    if (!formName.trim() || !formComment.trim() || !allCatsRated) return;
    const now = new Date();
    const month = now.toLocaleString("en-US", { month: "long" });
    setReviews(prev => [{
      name: formName.trim(),
      date: `${month} ${now.getFullYear()}`,
      avatar: formName.trim()[0].toUpperCase(),
      comment: formComment.trim(),
      commentAr: formComment.trim(),
      stars: Math.round(liveAvg),
      images: formImages.length > 0 ? [...formImages] : undefined,
    }, ...prev]);
    setFormName("");
    setFormComment("");
    setFormImages([]);
    setCatRatings({});
    setFormOpen(false);
    setSubmitted(true);
    setTimeout(() => setSubmitted(false), 4000);
  }

  /* ── Web Share API with fallback to clipboard (Silent success) ── */
  async function handleShare() {
    if (!property) return;
    const shareTitle = lang === "ar" ? "تحقق من هذا العقار على Rentify" : "Check out this property on Rentify";
    const shareUrl = `${typeof window !== "undefined" ? window.location.href : ""}`;

    // Check if Web Share API is supported
    if (navigator.share) {
      try {
        await navigator.share({
          title: shareTitle,
          text: `${lang === "ar" ? property.titleAr : property.title}`,
          url: shareUrl,
        });
        // Silent success - no notification
      } catch (error) {
        // User cancelled the share or error occurred (silent, no alert)
        if ((error as any).name !== "AbortError") {
          console.error("Error sharing:", error);
        }
      }
    } else {
      // Fallback: Copy to clipboard
      try {
        await navigator.clipboard.writeText(shareUrl);
        // Silent success - no notification
      } catch (error) {
        console.error("Error copying to clipboard:", error);
        setShareToast({ message: t("Failed to copy link", "فشل نسخ الرابط"), type: "error" });
        // Auto-hide error toast after 3 seconds
        setTimeout(() => setShareToast(null), 3000);
      }
    }
  }

  return (
    <div className="min-h-screen flex flex-col bg-[#fcf9f8]">
      <Navbar searchBar={false} />

      <main className="max-w-5xl mx-auto px-4 py-8 flex-1 w-full">
        {/* Title row */}
        <div className="flex items-start justify-between mb-4 gap-4 flex-wrap">
          <h1 className="text-2xl md:text-3xl font-extrabold tracking-tight" style={{ fontFamily: "var(--font-headline)" }}>
            {lang === "ar" ? property.titleAr : property.title}
          </h1>
          <div className="flex items-center gap-3">
            <button
              onClick={handleShare}
              className="flex items-center gap-1 hover:bg-zinc-100 rounded-xl px-3 py-2 transition-colors text-sm font-semibold active:scale-95"
            >
              <span className="material-symbols-outlined text-base">ios_share</span>
              {t("Share", "مشاركة")}
            </button>
            <button
              onClick={() => toggleFavourite(property.id)}
              className="flex items-center gap-1 hover:bg-zinc-100 rounded-xl px-3 py-2 transition-colors text-sm font-semibold"
            >
              <span
                className={`material-symbols-outlined text-base ${isFav ? "text-[#FF385C]" : ""}`}
                style={{ fontVariationSettings: isFav ? "'FILL' 1" : "'FILL' 0" }}
              >
                favorite
              </span>
              {isFav ? t("Saved", "تم الحفظ") : t("Save", "حفظ")}
            </button>
          </div>
        </div>

        {/* Interactive Image Gallery with Lightbox */}
        {(() => {
          const mainImage = getMainImage(property);
          // Use actual uploaded images, fall back to main image
          const galleryImages = property.images && property.images.length > 0
            ? property.images
            : [mainImage];

          return (
            <ImageGalleryLightbox
              images={galleryImages}
              alt={lang === "ar" ? property.titleAr : property.title}
            />
          );
        })()}

        <div className="flex flex-col md:flex-row gap-10">
          {/* Left column */}
          <div className="flex-1">
            {/* Location & quick stats */}
            <div className="flex items-center justify-between mb-4 flex-wrap gap-2">
              <div>
                <h2 className="text-xl font-bold" style={{ fontFamily: "var(--font-headline)" }}>
                  {lang === "ar" ? property.locationAr : property.location}
                </h2>
                <p className="text-zinc-500 text-sm mt-1">
                  {property.beds} {t("beds", "أسرة")} · {property.baths} {t("baths", "حمامات")} · {property.area}m²
                </p>
              </div>
              <div className="flex items-center gap-1">
                <span className="material-symbols-outlined text-sm" style={{ fontVariationSettings: "'FILL' 1" }}>star</span>
                <span className="font-semibold text-sm">{property.rating ?? "4.90"}</span>
              </div>
            </div>

            {/* Host */}
            {(() => {
              const host = getHostById(property.hostId ?? "");
              const hostId = property.hostId ?? "";
              const hostName = property.hostName || (host ? (lang === "ar" ? host.nameAr : host.name) : t("Host", "المضيف"));
              const hostAvatarUrl = property.hostAvatar || host?.avatar;
              return (
                <Link
                  href={`/host/${hostId}`}
                  className="flex items-center gap-3 border-t border-zinc-200 py-6 group hover:bg-zinc-50 -mx-1 px-1 rounded-lg transition"
                >
                  <div className="w-12 h-12 rounded-full overflow-hidden bg-zinc-300 flex items-center justify-center text-zinc-600 shrink-0">
                    {hostAvatarUrl ? (
                      <img src={hostAvatarUrl} alt={hostName} width={48} height={48} className="object-cover w-full h-full" />
                    ) : (
                      <span className="text-xl font-bold">{hostName.charAt(0).toUpperCase()}</span>
                    )}
                  </div>
                  <div className="flex-1">
                    <p className="font-semibold text-sm group-hover:underline">
                      {t("Hosted by", "المضيف:")}{" "}
                      {hostName}
                    </p>
                    <p className="text-zinc-500 text-xs">
                      {host?.isVerified && (
                        <span className="material-symbols-outlined text-xs align-middle me-0.5" style={{ fontVariationSettings: "'FILL' 1" }}>verified</span>
                      )}
                      {host?.isSuperhost && <>{t("Superhost", "مضيف متميز")} · </>}
                      {host?.yearsHosting ?? 1} {t("years hosting", "سنوات من الاستضافة")}
                    </p>
                  </div>
                  <span
                    className="material-symbols-outlined text-zinc-400 group-hover:text-zinc-700 transition"
                    style={{ fontSize: 20, transform: lang === "ar" ? "scaleX(-1)" : undefined }}
                  >
                    chevron_right
                  </span>
                </Link>
              );
            })()}

            {/* Description */}
            <div className="border-t border-zinc-200 py-6">
              <h3 className="font-bold text-lg mb-3" style={{ fontFamily: "var(--font-headline)" }}>
                {t("About this space", "حول هذا المكان")}
              </h3>
              <p className="text-zinc-600 leading-relaxed text-sm">
                {lang === "ar"
                  ? (property.descriptionAr ?? "مكان رائع للإقامة في الأردن. استمتع بجميع المرافق والراحة التي يوفرها هذا العقار.")
                  : (property.description ?? "A wonderful place to stay in Jordan. Enjoy all the amenities and comfort this property has to offer.")}
              </p>
            </div>

            {/* Amenities */}
            {property.amenities && (
              <div className="border-t border-zinc-200 py-6">
                <h3 className="font-bold text-lg mb-4" style={{ fontFamily: "var(--font-headline)" }}>
                  {t("What this place offers", "ما يوفره هذا المكان")}
                </h3>
                <div className="grid grid-cols-2 gap-4">
                  {property.amenities.map((amenity) => (
                    <div key={amenity} className="flex items-center gap-3 text-sm">
                      <span className="material-symbols-outlined text-base text-zinc-600">
                        {AMENITY_ICONS[amenity] ?? "check_circle"}
                      </span>
                      <span>{lang === "ar" ? (AMENITY_AR[amenity] ?? amenity) : amenity}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Ratings & Reviews */}
            <div className="border-t border-zinc-200 py-6">
              <h3 className="font-bold text-lg mb-6" style={{ fontFamily: "var(--font-headline)" }}>
                <span className="material-symbols-outlined text-base align-middle me-1" style={{ fontVariationSettings: "'FILL' 1", color: ac }}>star</span>
                {(() => {
                  const bd = getBreakdown(property.rating ?? 4.9, property.id);
                  const avg = Object.values(bd).reduce((a, b) => a + b, 0) / 6;
                  return avg.toFixed(2);
                })()} · {reviews.length} {t("reviews", "تقييم")}
              </h3>

              {/* Overall score + breakdown */}
              <div className="flex flex-col sm:flex-row gap-8 mb-8">
                {/* Big score */}
                <div className="flex flex-col items-center justify-center rounded-2xl px-8 py-6 text-white shadow-lg shrink-0" style={{ background: acGrad, boxShadow: acShadow }}>
                  <span className="text-5xl font-extrabold leading-none" style={{ fontFamily: "var(--font-headline)" }}>
                    {(() => {
                      const bd = getBreakdown(property.rating ?? 4.9, property.id);
                      return (Object.values(bd).reduce((a, b) => a + b, 0) / 6).toFixed(1);
                    })()}
                  </span>
                  <div className="flex items-center gap-0.5 mt-2">
                    {[1,2,3,4,5].map(n => (
                      <span key={n} className="material-symbols-outlined text-white" style={{ fontSize: 14, fontVariationSettings: "'FILL' 1" }}>star</span>
                    ))}
                  </div>
                  <p className="text-white/80 text-xs mt-1.5 font-semibold">{t("out of 5", "من 5")}</p>
                </div>

                {/* Category bars */}
                <div className="flex-1 grid grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-3">
                  {(() => {
                    const bd = getBreakdown(property.rating ?? 4.9, property.id);
                    const cats = [
                      { key: "cleanliness", en: "Cleanliness", ar: "النظافة" },
                      { key: "accuracy", en: "Accuracy", ar: "الدقة" },
                      { key: "checkin", en: "Check-in", ar: "تسجيل الوصول" },
                      { key: "communication", en: "Communication", ar: "التواصل" },
                      { key: "location", en: "Location", ar: "الموقع" },
                      { key: "value", en: "Value", ar: "القيمة" },
                    ] as const;
                    return cats.map(cat => {
                      const score = bd[cat.key];
                      const pct = (score / 5) * 100;
                      return (
                        <div key={cat.key}>
                          <div className="flex justify-between items-center mb-1">
                            <span className="text-xs font-semibold text-zinc-600">{t(cat.en, cat.ar)}</span>
                            <span className="text-xs font-bold text-zinc-800">{score.toFixed(1)}</span>
                          </div>
                          <div className="h-1.5 bg-zinc-100 rounded-full overflow-hidden">
                            <div
                              className="h-full rounded-full"
                              style={{
                                width: `${pct}%`,
                                background: acGrad,
                                transition: "width 0.8s ease",
                              }}
                            />
                          </div>
                        </div>
                      );
                    });
                  })()}
                </div>
              </div>

              {/* Review cards */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 mb-8">
                {reviews.map((rev, idx) => (
                  <div key={idx} className="bg-white border border-zinc-100 rounded-2xl p-5 shadow-sm hover:shadow-md transition-shadow">
                    <div className="flex items-center gap-3 mb-3">
                      <div
                        className="w-10 h-10 rounded-full flex items-center justify-center text-white font-bold text-sm shrink-0"
                        style={{ background: acGrad }}
                      >
                        {rev.avatar}
                      </div>
                      <div>
                        <p className="font-semibold text-sm">{rev.name}</p>
                        <p className="text-zinc-400 text-xs">{rev.date}</p>
                      </div>
                      <div className="ms-auto flex items-center gap-0.5">
                        {[1,2,3,4,5].map(n => (
                          <span key={n} className="material-symbols-outlined" style={{ fontSize: 11, color: n <= rev.stars ? ac : acEmpty, fontVariationSettings: n <= rev.stars ? "'FILL' 1" : "'FILL' 0" }}>star</span>
                        ))}
                      </div>
                    </div>
                    <p className="text-zinc-600 text-sm leading-relaxed">
                      {lang === "ar" ? rev.commentAr : rev.comment}
                    </p>
                    {rev.images && rev.images.length > 0 && (
                      <div className="flex gap-2 mt-3 flex-wrap">
                        {rev.images.map((src, i) => (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img
                            key={i}
                            src={src}
                            alt=""
                            style={{ width: 64, height: 64, objectFit: "cover", borderRadius: 8, border: "1.5px solid #f0f0f0" }}
                          />
                        ))}
                      </div>
                    )}
                  </div>
                ))}
              </div>

              {/* Success toast */}
              {submitted && (
                <div className="flex items-center gap-3 text-sm font-semibold text-emerald-700 bg-emerald-50 border border-emerald-100 rounded-2xl px-5 py-4 mb-4 shadow-sm">
                  <span className="material-symbols-outlined text-xl text-emerald-500" style={{ fontVariationSettings: "'FILL' 1" }}>check_circle</span>
                  <div>
                    <p className="font-bold">{t("Review posted!", "تم نشر تقييمك!")}</p>
                    <p className="text-xs font-normal text-emerald-500 mt-0.5">{t("Thank you — your feedback helps other travellers.", "شكراً لك — تقييمك يساعد المسافرين الآخرين.")}</p>
                  </div>
                </div>
              )}

              {/* Review section — gated by booking status */}
              {reviewPermission === "none" && (
                <div className="rounded-2xl border border-dashed border-zinc-200 p-5 flex items-center gap-4 bg-zinc-50">
                  <div className="w-10 h-10 rounded-xl bg-zinc-200 flex items-center justify-center shrink-0">
                    <span className="material-symbols-outlined text-zinc-400">lock</span>
                  </div>
                  <div>
                    <p className="font-bold text-sm text-zinc-700">{t("Only verified guests can leave a review", "يمكن فقط للضيوف المتحقق منهم كتابة تقييم")}</p>
                    <p className="text-xs text-zinc-400 mt-0.5">{t("Book this property to share your experience.", "احجز هذه الوحدة لمشاركة تجربتك.")}</p>
                  </div>
                </div>
              )}

              {reviewPermission === "upcoming" && (
                <div className="rounded-2xl border border-dashed p-5 flex items-center gap-4" style={{ borderColor: "rgba(245,158,11,0.4)", background: "#fffbeb" }}>
                  <div className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0" style={{ background: "linear-gradient(135deg, #b45309, #f59e0b)" }}>
                    <span className="material-symbols-outlined text-white" style={{ fontVariationSettings: "'FILL' 1" }}>schedule</span>
                  </div>
                  <div>
                    <p className="font-bold text-sm text-amber-800">{t("You can write a review once your stay is complete", "يمكنك كتابة تقييم بعد انتهاء إقامتك")}</p>
                    <p className="text-xs text-amber-600 mt-0.5">{t("Come back after your check-out date.", "عد بعد تاريخ المغادرة.")}</p>
                  </div>
                </div>
              )}

              {reviewPermission === "eligible" && (
              <div>
                {/* Toggle trigger */}
                <button
                  onClick={() => setFormOpen(o => !o)}
                  className="w-full flex items-center justify-between px-5 py-4 rounded-2xl border-2 border-dashed transition-all group"
                  style={{
                    borderColor: formOpen ? acFocusBorder : acEmpty,
                    background: formOpen ? "linear-gradient(110deg, #fff5f7, #fff8f9)" : "white",
                  }}
                >
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl flex items-center justify-center shadow-md shrink-0"
                      style={{ background: acGrad, boxShadow: acShadow }}>
                      <span className="material-symbols-outlined text-white" style={{ fontSize: 20, fontVariationSettings: "'FILL' 1" }}>rate_review</span>
                    </div>
                    <div className="text-start">
                      <p className="font-extrabold text-sm text-zinc-800" style={{ fontFamily: "var(--font-headline)" }}>
                        {t("Write a Review", "اكتب تقييمك")}
                      </p>
                      <p className="text-xs text-zinc-400 mt-0.5">
                        {t("Rate 6 categories · share your experience", "قيّم 6 فئات · شارك تجربتك")}
                      </p>
                    </div>
                  </div>
                  <span className="material-symbols-outlined text-zinc-400 transition-all"
                    style={{ transform: formOpen ? "rotate(180deg)" : "rotate(0deg)", transition: "transform 0.3s ease", color: formOpen ? ac : undefined }}>
                    expand_more
                  </span>
                </button>

                {/* Expanded form */}
                {formOpen && (
                  <div className="mt-3 rounded-2xl border border-zinc-100 overflow-hidden shadow-lg">
                    {/* Header band */}
                    <div className="px-6 py-4" style={{ background: "linear-gradient(110deg, #1a0a0d, #2d0f17)" }}>
                      <p className="text-xs font-bold uppercase tracking-widest" style={{ color: "rgba(255,160,178,0.7)" }}>
                        {t("Step 1 — Rate each category", "الخطوة ١ — قيّم كل فئة")}
                      </p>
                      <p className="text-white font-extrabold text-base mt-0.5" style={{ fontFamily: "var(--font-headline)" }}>
                        {t("How was your stay?", "كيف كانت إقامتك؟")}
                      </p>
                    </div>

                    <div className="bg-white px-6 py-5">
                      {/* Category gem ratings */}
                      <div className="flex flex-col gap-5 mb-6">
                        {REVIEW_CATS.map(cat => {
                          const selected = catRatings[cat.key] ?? 0;
                          const hovered = hoverCat?.key === cat.key ? (hoverCat.n) : 0;
                          const active = hovered || selected;
                          const labels = ["", t("Poor","ضعيف"), t("Fair","مقبول"), t("Good","جيد"), t("Great","رائع"), t("Excellent","ممتاز")];
                          const isComplete = selected > 0;
                          return (
                            <div key={cat.key} className="flex items-center gap-3 sm:gap-4">
                              {/* Category icon pill */}
                              <div className="w-9 h-9 rounded-xl flex items-center justify-center shrink-0 transition-all"
                                style={{
                                  background: isComplete ? acGrad : (darkMode ? "#27272a" : "#f5f5f5"),
                                  boxShadow: isComplete ? acShadow : "none",
                                  transition: "all 0.3s ease",
                                }}>
                                <span className="material-symbols-outlined transition-all"
                                  style={{ fontSize: 17, color: isComplete ? "white" : "#aaa", fontVariationSettings: "'FILL' 1", transition: "color 0.3s" }}>
                                  {cat.icon}
                                </span>
                              </div>

                              {/* Label */}
                              <span className="text-sm font-bold text-zinc-600 w-24 sm:w-28 shrink-0">
                                {t(cat.en, cat.ar)}
                              </span>

                              {/* Diamond gems */}
                              <div className="flex items-center gap-2 flex-1">
                                {[1,2,3,4,5].map(n => {
                                  const filled = n <= active;
                                  const isThisHov = hoverCat?.key === cat.key && hoverCat?.n === n;
                                  return (
                                    <button
                                      key={n}
                                      type="button"
                                      onMouseEnter={() => setHoverCat({ key: cat.key, n })}
                                      onMouseLeave={() => setHoverCat(null)}
                                      onClick={() => setCatRatings(prev => ({ ...prev, [cat.key]: n }))}
                                      style={{ width: 28, height: 28, background: "transparent", border: "none", padding: 0, cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center" }}
                                    >
                                      <div style={{
                                        width: 16,
                                        height: 16,
                                        borderRadius: 3,
                                        transform: `rotate(45deg) scale(${isThisHov ? 1.35 : 1})`,
                                        transition: "all 0.18s cubic-bezier(0.34, 1.56, 0.64, 1)",
                                        background: filled
                                          ? acGrad
                                          : "transparent",
                                        border: filled ? "none" : "2px solid #ddd",
                                        boxShadow: filled
                                          ? acGlow(isThisHov)
                                          : "none",
                                      }} />
                                    </button>
                                  );
                                })}
                              </div>

                              {/* Rating word label */}
                              <span className="text-xs font-black w-16 hidden sm:block"
                                style={{ color: active > 0 ? ac : (darkMode ? "#555" : "#ddd"), transition: "color 0.2s", fontFamily: "var(--font-headline)" }}>
                                {labels[active]}
                              </span>
                            </div>
                          );
                        })}
                      </div>

                      {/* Live overall score preview */}
                      {ratedCats.length > 0 && (
                        <div className="flex items-center gap-4 rounded-xl px-4 py-3 mb-6"
                          style={{ background: acBgLight, border: acBorderLight }}>
                          <div className="text-center shrink-0">
                            <span className="text-3xl font-extrabold block leading-none" style={{ fontFamily: "var(--font-headline)", color: acDark }}>
                              {liveAvg.toFixed(1)}
                            </span>
                            <span className="text-[10px] text-zinc-400 font-semibold uppercase tracking-wide">{t("Overall", "المجموع")}</span>
                          </div>
                          <div className="w-px h-10 bg-zinc-200 shrink-0" />
                          <div className="flex-1">
                            <div className="flex items-center gap-0.5 mb-1">
                              {[1,2,3,4,5].map(n => (
                                <span key={n} className="material-symbols-outlined"
                                  style={{ fontSize: 14, color: n <= Math.round(liveAvg) ? ac : acEmpty, fontVariationSettings: "'FILL' 1" }}>star</span>
                              ))}
                            </div>
                            <p className="text-xs text-zinc-400">
                              {ratedCats.length}/{REVIEW_CATS.length} {t("categories rated", "فئات مُقيَّمة")}
                              {allCatsRated && (
                                <span className="ms-2 text-emerald-500 font-bold">
                                  <span className="material-symbols-outlined text-xs align-middle" style={{ fontVariationSettings: "'FILL' 1" }}>check_circle</span>
                                  {" "}{t("All done!", "اكتمل!")}
                                </span>
                              )}
                            </p>
                          </div>
                        </div>
                      )}

                      {/* Divider */}
                      <div className="flex items-center gap-3 mb-5">
                        <div className="flex-1 h-px bg-zinc-100" />
                        <span className="text-xs font-bold uppercase tracking-widest text-zinc-300">{t("Step 2 — Your words", "الخطوة ٢ — كلماتك")}</span>
                        <div className="flex-1 h-px bg-zinc-100" />
                      </div>

                      {/* Name */}
                      <div className="mb-3">
                        <label className="text-xs font-bold text-zinc-400 uppercase tracking-wider block mb-1.5">
                          {t("Your name", "اسمك")}
                        </label>
                        <input
                          type="text"
                          value={formName}
                          onChange={e => setFormName(e.target.value)}
                          placeholder={t("e.g. Sarah K.", "مثال: سارة ك.")}
                          maxLength={50}
                          className="w-full border border-zinc-200 rounded-xl px-4 py-3 text-sm outline-none transition-all bg-zinc-50"
                          style={{ boxShadow: "none" }}
                          onFocus={e => { e.currentTarget.style.borderColor = acFocusBorder; e.currentTarget.style.boxShadow = acFocusShadow; }}
                          onBlur={e => { e.currentTarget.style.borderColor = "#e4e4e7"; e.currentTarget.style.boxShadow = "none"; }}
                        />
                      </div>

                      {/* Comment */}
                      <div className="mb-5">
                        <label className="text-xs font-bold text-zinc-400 uppercase tracking-wider block mb-1.5">
                          {t("Your experience", "تجربتك")}
                        </label>
                        <textarea
                          value={formComment}
                          onChange={e => setFormComment(e.target.value)}
                          placeholder={t("What made your stay memorable? Any tips for future guests?", "ما الذي جعل إقامتك لا تُنسى؟ هل لديك نصائح للضيوف القادمين؟")}
                          rows={4}
                          maxLength={400}
                          className="w-full border border-zinc-200 rounded-xl px-4 py-3 text-sm outline-none resize-none bg-zinc-50 transition-all"
                          onFocus={e => { e.currentTarget.style.borderColor = acFocusBorder; e.currentTarget.style.boxShadow = acFocusShadow; }}
                          onBlur={e => { e.currentTarget.style.borderColor = "#e4e4e7"; e.currentTarget.style.boxShadow = "none"; }}
                        />
                        <p className="text-end text-xs text-zinc-300 mt-1">{formComment.length}/400</p>
                      </div>

                      {/* Image upload */}
                      <div className="mb-5">
                        <div className="flex items-center justify-between mb-1.5">
                          <label className="text-xs font-bold text-zinc-400 uppercase tracking-wider">
                            {t("Add Photos", "أضف صوراً")}
                          </label>
                          <span className="text-xs text-zinc-300">{formImages.length}/4</span>
                        </div>

                        {/* Upload zone */}
                        {formImages.length < 4 && (
                          <label
                            className="flex flex-col items-center justify-center gap-2 w-full rounded-xl border-2 border-dashed cursor-pointer transition-all"
                            style={{
                              borderColor: "#e4e4e7",
                              background: "#fafafa",
                              padding: "20px 16px",
                            }}
                            onMouseEnter={e => { e.currentTarget.style.borderColor = acFocusBorder; e.currentTarget.style.background = "#fff8f9"; }}
                            onMouseLeave={e => { e.currentTarget.style.borderColor = "#e4e4e7"; e.currentTarget.style.background = "#fafafa"; }}
                          >
                            <input
                              type="file"
                              accept="image/*"
                              multiple
                              className="hidden"
                              onChange={handleImageUpload}
                            />
                            <div style={{
                              width: 44, height: 44,
                              borderRadius: "50%",
                              background: acGrad,
                              display: "flex", alignItems: "center", justifyContent: "center",
                              boxShadow: acShadow,
                            }}>
                              <span className="material-symbols-outlined text-white" style={{ fontSize: 22, fontVariationSettings: "'FILL' 1" }}>add_a_photo</span>
                            </div>
                            <p className="text-sm font-semibold text-zinc-500">
                              {t("Click to upload photos", "انقر لرفع الصور")}
                            </p>
                            <p className="text-xs text-zinc-300">
                              {t(`Up to ${4 - formImages.length} more · JPG, PNG, WEBP`, `حتى ${4 - formImages.length} صور إضافية · JPG, PNG, WEBP`)}
                            </p>
                          </label>
                        )}

                        {/* Thumbnails */}
                        {formImages.length > 0 && (
                          <div className="flex gap-2 mt-2 flex-wrap">
                            {formImages.map((src, i) => (
                              <div key={i} style={{ position: "relative", width: 72, height: 72 }}>
                                {/* eslint-disable-next-line @next/next/no-img-element */}
                                <img
                                  src={src}
                                  alt=""
                                  style={{ width: 72, height: 72, objectFit: "cover", borderRadius: 10, border: "2px solid #f0f0f0" }}
                                />
                                <button
                                  type="button"
                                  onClick={() => setFormImages(prev => prev.filter((_, idx) => idx !== i))}
                                  style={{
                                    position: "absolute", top: -6, right: -6,
                                    width: 20, height: 20,
                                    borderRadius: "50%",
                                    background: acDark,
                                    border: "2px solid white",
                                    display: "flex", alignItems: "center", justifyContent: "center",
                                    cursor: "pointer",
                                    boxShadow: "0 2px 6px rgba(0,0,0,0.2)",
                                  }}
                                >
                                  <span className="material-symbols-outlined text-white" style={{ fontSize: 10, fontVariationSettings: "'FILL' 1" }}>close</span>
                                </button>
                              </div>
                            ))}
                          </div>
                        )}
                      </div>

                      {/* Submit */}
                      <button
                        type="button"
                        onClick={submitReview}
                        disabled={!formName.trim() || !formComment.trim() || !allCatsRated}
                        className="w-full text-white font-extrabold py-4 rounded-xl active:scale-[0.98] transition-all disabled:opacity-40 disabled:cursor-not-allowed text-sm flex items-center justify-center gap-2"
                        style={{
                          fontFamily: "var(--font-headline)",
                          background: allCatsRated && formName.trim() && formComment.trim()
                            ? acGradH
                            : "#ddd",
                          boxShadow: allCatsRated && formName.trim() && formComment.trim()
                            ? acShadowLg
                            : "none",
                          transition: "all 0.3s ease",
                          letterSpacing: "0.03em",
                        }}
                      >
                        <span className="material-symbols-outlined text-base" style={{ fontVariationSettings: "'FILL' 1" }}>auto_awesome</span>
                        {t("Post My Review", "نشر تقييمي")}
                      </button>
                    </div>
                  </div>
                )}
              </div>
              )}
            </div>

            {/* Map */}
            <div className="border-t border-zinc-200 py-6">
              <h3 className="font-bold text-lg mb-2" style={{ fontFamily: "var(--font-headline)" }}>
                {t("Where you'll be", "موقعك")}
              </h3>
              <p className="text-zinc-400 text-sm mb-4">
                {lang === "ar" ? property.locationAr : property.location}
              </p>
              {property.lat && property.lng ? (
                <PropertyMap
                  lat={property.lat}
                  lng={property.lng}
                  title={lang === "ar" ? property.titleAr : property.title}
                  location={lang === "ar" ? property.locationAr : property.location}
                />
              ) : (
                <div className="w-full h-64 bg-zinc-100 rounded-2xl flex items-center justify-center">
                  <div className="text-center text-zinc-400">
                    <span className="material-symbols-outlined text-4xl block mb-2" style={{ fontVariationSettings: "'FILL' 1" }}>location_on</span>
                    <p className="text-sm font-semibold">{property.location}</p>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Right column – booking card */}
          <div className="w-full md:w-80 shrink-0">
            <div className={`sticky top-28 rounded-2xl p-6 shadow-md border ${darkMode ? "bg-[#1a1a1d] border-zinc-800" : "bg-white border-zinc-200"}`}>
              <div className="mb-4">
                <span className={`text-2xl font-extrabold ${darkMode ? "text-white" : ""}`} style={{ fontFamily: "var(--font-headline)" }}>
                  {property.priceLabel}
                </span>
                <span className={`text-sm ${darkMode ? "text-zinc-400" : "text-zinc-500"}`}> {property.pricePeriod}</span>
              </div>

              <div className="flex items-center gap-1 mb-6 text-sm">
                <span className="material-symbols-outlined text-sm" style={{ color: ac, fontVariationSettings: "'FILL' 1" }}>star</span>
                <span className={`font-semibold ${darkMode ? "text-zinc-200" : ""}`}>{property.rating ?? "4.90"}</span>
                <span className={`ms-1 ${darkMode ? "text-zinc-500" : "text-zinc-400"}`}>· 24 {t("reviews", "تقييم")}</span>
              </div>

              <SmartDateRangePicker
                rentType={property.rentType || "daily"}
                pricePerUnit={property.priceNum}
                onDatesChange={(ci, co, count) => {
                  setBookCheckIn(ci);
                  setBookCheckOut(co);
                  setUnitCount(count);
                }}
              />

              {(() => {
                const datesReady = !!(bookCheckIn && bookCheckOut);
                return (
                  <>
                    <button
                      disabled={!datesReady}
                      onClick={() => {
                        const booking = calculateBooking(
                          bookCheckIn!,
                          bookCheckOut!,
                          property.priceNum,
                          (property.rentType || "daily") as "daily" | "monthly" | "yearly",
                          25,
                          lang as "en" | "ar"
                        );
                        const params = new URLSearchParams({
                          id: property.id,
                          checkin: bookCheckIn!.toISOString(),
                          checkout: bookCheckOut!.toISOString(),
                          rentType: (property.rentType || "daily"),
                          unitCount: String(booking.unitCount),
                          price: String(property.priceNum),
                          fee: "25",
                          total: String(booking.total),
                        });
                        router.push(`/payment?${params.toString()}`);
                      }}
                      className="block w-full text-white text-center font-bold py-4 rounded-xl transition-all"
                      style={{
                        fontFamily: "var(--font-headline)",
                        background: datesReady
                          ? acGrad
                          : "#d4d4d8",
                        boxShadow: datesReady ? acShadowLg : "none",
                        cursor: datesReady ? "pointer" : "not-allowed",
                        opacity: datesReady ? 1 : 0.7,
                      }}
                    >
                      {datesReady ? t("Reserve", "حجز") : t("Select dates to reserve", "اختر التواريخ للحجز")}
                    </button>

                    <p className={`text-xs text-center mt-3 ${darkMode ? "text-zinc-500" : "text-zinc-400"}`}>
                      {datesReady
                        ? t("You won't be charged yet", "لن تُحسب أي رسوم الآن")
                        : t("Select dates above", "اختر التواريخ أعلاه")}
                    </p>
                  </>
                );
              })()}

              {(() => {
                const rentType = (property.rentType || "daily") as "daily" | "monthly" | "yearly";
                const serviceFee = 25;

                // Calculate booking with correct unit counting
                const booking = calculateBooking(
                  bookCheckIn,
                  bookCheckOut,
                  property.priceNum,
                  rentType,
                  serviceFee,
                  lang as "en" | "ar"
                );

                return (
                  <div className={`border-t mt-5 pt-4 space-y-2 text-sm ${darkMode ? "border-zinc-800" : "border-zinc-100"}`}>
                    {/* Subtotal Line */}
                    <div className="flex justify-between">
                      <span className={darkMode ? "text-zinc-400" : "text-zinc-600"}>
                        {property.priceLabel} × {booking.unitCount} {booking.unitLabel}
                      </span>
                      <span className={darkMode ? "text-zinc-300" : ""}>{booking.subtotal} JOD</span>
                    </div>

                    {/* Service Fee Line */}
                    <div className="flex justify-between">
                      <span className={darkMode ? "text-zinc-400" : "text-zinc-600"}>{t("Service fee", "رسوم الخدمة")}</span>
                      <span className={darkMode ? "text-zinc-300" : ""}>{booking.serviceFee} JOD</span>
                    </div>

                    {/* Total Line */}
                    <div className={`flex justify-between font-bold border-t pt-2 ${darkMode ? "border-zinc-800 text-white" : "border-zinc-100"}`}>
                      <span>{t("Total", "المجموع")}</span>
                      <span style={{ color: ac }}>{booking.total} JOD</span>
                    </div>
                  </div>
                );
              })()}
            </div>
          </div>
        </div>
      </main>

      {/* Toast Notification for Share Errors Only */}
      {shareToast && (
        <div className="fixed bottom-8 left-1/2 -translate-x-1/2 px-4 py-3 rounded-lg shadow-lg text-white text-sm font-semibold transition-all duration-300 animate-in fade-in flex items-center gap-3 bg-red-500">
          <span>{shareToast.message}</span>
          <button
            onClick={() => setShareToast(null)}
            className="hover:opacity-80 transition-opacity ml-2"
            aria-label="Close notification"
          >
            <span className="material-symbols-outlined text-base">close</span>
          </button>
        </div>
      )}

      <Footer />
    </div>
  );
}
