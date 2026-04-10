"use client";

import { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { useAppStore } from "@/store/useAppStore";
import { useAuthGuard } from "@/hooks/useAuthGuard";
import { getUnitLabel } from "@/lib/bookingCalculations";

/* ── Format ISO date to display format (e.g., "Apr 10, 2026") ── */
function formatDateDisplay(isoString: string): string {
  const d = new Date(isoString);
  const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  return `${months[d.getMonth()]} ${d.getDate()}, ${d.getFullYear()}`;
}

/* ── Check if booking can be cancelled (>= 48 hours until check-in) ── */
function canCancel(checkinIso: string): boolean {
  return new Date(checkinIso).getTime() - Date.now() >= 48 * 60 * 60 * 1000;
}

const STATUS_STYLE: Record<string, { label: string; labelAr: string; color: string; darkColor: string; bg: string; darkBg: string }> = {
  upcoming:  { label: "Upcoming",  labelAr: "قادم",    color: "#16a34a", darkColor: "#4ade80", bg: "rgba(22,163,74,0.08)",  darkBg: "rgba(74,222,128,0.12)" },
  completed: { label: "Completed", labelAr: "منتهي",   color: "#2563eb", darkColor: "#60a5fa", bg: "rgba(37,99,235,0.08)",  darkBg: "rgba(96,165,250,0.12)" },
  cancelled: { label: "Cancelled", labelAr: "ملغى",    color: "#ba0036", darkColor: "#fbbf24", bg: "rgba(186,0,54,0.08)",   darkBg: "rgba(251,191,36,0.12)" },
};

export default function TripsPage() {
  const { ready, user } = useAuthGuard();
  const { lang, darkMode, bookings, cancelBooking } = useAppStore();
  const t = (en: string, ar: string) => lang === "ar" ? ar : en;
  const dm = darkMode;

  const [cancelTarget, setCancelTarget] = useState<{ id: string; ref: string } | null>(null);

  const trips = bookings
    .filter((b) => b.userId === user?.id)
    .map(b => {
    const now = new Date();
    const checkoutDate = new Date(b.checkout);
    const displayStatus = b.status === "cancelled" ? "cancelled" : checkoutDate < now ? "completed" : "upcoming";
    const { label: unitLabel } = getUnitLabel(b.rentType, b.unitCount, lang as "en" | "ar");

    return {
      id: b.propertyId,
      title: b.propertyTitle,
      titleAr: b.propertyTitleAr,
      location: b.location,
      locationAr: b.locationAr,
      checkinRaw: b.checkin,
      checkin: formatDateDisplay(b.checkin),
      checkout: formatDateDisplay(b.checkout),
      nights: b.unitCount,
      unitLabel,
      total: b.total,
      status: displayStatus,
      img: b.propertyImg,
      ref: b.ref,
    };
  });

  if (!ready) return null;

  return (
    <div className={`min-h-screen flex flex-col ${dm ? "bg-[#0f0f10]" : "bg-[#fcf9f8]"}`}>
      <Navbar searchBar={false} />

      <main className="max-w-2xl mx-auto w-full px-4 py-8 flex-1 pb-28 md:pb-12">
        <h1 className={`text-2xl font-extrabold mb-1 ${dm ? "text-white" : "text-zinc-900"}`} style={{ fontFamily: "var(--font-headline)" }}>
          {t("My Rentals", "إيجاراتي")}
        </h1>
        <p className={`text-sm mb-8 ${dm ? "text-zinc-500" : "text-zinc-400"}`}>
          {t("Your upcoming and past rentals", "إيجاراتك القادمة والسابقة")}
        </p>

        {trips.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-24 gap-4 text-center">
            <div
              className="w-20 h-20 rounded-full flex items-center justify-center"
              style={{
                background: dm ? "linear-gradient(135deg, rgba(251,191,36,0.1), rgba(217,119,6,0.1))" : "linear-gradient(135deg, #fff0f3, #ffe0e6)",
                border: dm ? "2px solid rgba(251,191,36,0.15)" : "2px solid rgba(186,0,54,0.1)",
              }}
            >
              <span className="material-symbols-outlined" style={{ fontSize: 38, color: dm ? "#fbbf24" : "#ba0036", fontVariationSettings: "'FILL' 1" }}>
                luggage
              </span>
            </div>
            <p className={`font-extrabold text-lg ${dm ? "text-zinc-200" : "text-zinc-800"}`} style={{ fontFamily: "var(--font-headline)" }}>
              {t("No rentals yet", "لا توجد إيجارات بعد")}
            </p>
            <p className={`text-sm max-w-xs ${dm ? "text-zinc-500" : "text-zinc-400"}`}>
              {t("When you rent a property, it will show up here.", "عند استئجارك لعقار، ستظهر هنا.")}
            </p>
            <Link
              href="/"
              className="mt-2 text-sm font-bold text-white px-6 py-3 rounded-xl transition-all"
              style={{
                background: dm ? "linear-gradient(135deg, #b45309, #d97706)" : "linear-gradient(135deg, #ba0036, #FF385C)",
                boxShadow: dm ? "0 6px 20px rgba(180,83,9,0.3)" : "0 6px 20px rgba(186,0,54,0.3)",
              }}
            >
              {t("Start exploring", "ابدأ الاستكشاف")}
          </Link>
          </div>
        ) : (
          <div className="flex flex-col gap-4">
            {trips.map(trip => {
              const st = STATUS_STYLE[trip.status];
              return (
                <div
                  key={trip.ref}
                  className={`rounded-2xl border shadow-sm overflow-hidden ${
                    dm ? "bg-[#1a1a1d] border-zinc-800" : "bg-white border-zinc-100"
                  }`}
                >
                  <div className="flex gap-4 p-4">
                    {/* Property thumbnail */}
                    <div className="relative w-24 h-24 rounded-xl overflow-hidden shrink-0">
                      <Image src={trip.img} alt={trip.title} fill className="object-cover" sizes="96px" />
                    </div>

                    {/* Info */}
                    <div className="flex-1 min-w-0">
                      <div className="flex items-start justify-between gap-2 mb-1">
                        <p className={`font-extrabold text-sm leading-snug truncate ${dm ? "text-white" : "text-zinc-900"}`} style={{ fontFamily: "var(--font-headline)" }}>
                          {t(trip.title, trip.titleAr)}
                        </p>
                        <span
                          className="shrink-0 text-[10px] font-bold px-2.5 py-0.5 rounded-full"
                          style={{ color: dm ? st.darkColor : st.color, background: dm ? st.darkBg : st.bg }}
                        >
                          {t(st.label, st.labelAr)}
                        </span>
                      </div>

                      <p className={`text-xs flex items-center gap-1 mb-2 ${dm ? "text-zinc-500" : "text-zinc-400"}`}>
                        <span className="material-symbols-outlined" style={{ fontSize: 12 }}>location_on</span>
                        {t(trip.location, trip.locationAr)}
                      </p>

                      <div className={`flex items-center gap-2 text-xs ${dm ? "text-zinc-400" : "text-zinc-500"}`}>
                        <span className="material-symbols-outlined" style={{ fontSize: 12 }}>date_range</span>
                        {trip.checkin} → {trip.checkout}
                        <span className={dm ? "text-zinc-600" : "text-zinc-300"}>·</span>
                        <span>{trip.nights} {trip.unitLabel}</span>
                      </div>
                    </div>
                  </div>

                  {/* Footer row */}
                  <div
                    className={`flex items-center justify-between px-4 py-3 border-t ${
                      dm ? "border-zinc-800 bg-zinc-900/50" : "border-zinc-100 bg-[#fafafa]"
                    }`}
                  >
                    <div>
                      <span className={`text-[10px] font-semibold uppercase tracking-wide block ${dm ? "text-zinc-600" : "text-zinc-400"}`}>
                        {t("Booking ref", "رقم الحجز")}
                      </span>
                      <span className={`text-xs font-extrabold tracking-widest ${dm ? "text-zinc-300" : "text-zinc-700"}`} style={{ fontFamily: "var(--font-headline)" }}>
                        {trip.ref}
                      </span>
                    </div>

                    <div className="flex items-center gap-2">
                      <span className="text-sm font-extrabold" style={{ color: dm ? "#fbbf24" : "#ba0036", fontFamily: "var(--font-headline)" }}>
                        {trip.total} JOD
                      </span>
                      {trip.status === "upcoming" && (
                        <>
                          <button
                            onClick={() => canCancel(trip.checkinRaw) && setCancelTarget({ id: trip.ref, ref: trip.ref })}
                            disabled={!canCancel(trip.checkinRaw)}
                            className={`flex items-center gap-1 text-xs font-bold px-3 py-1.5 rounded-xl border transition-colors ${
                              canCancel(trip.checkinRaw)
                                ? (dm ? "border-amber-600 text-amber-400 hover:bg-amber-950/20" : "border-[#ba0036] text-[#ba0036] hover:bg-red-50")
                                : (dm ? "border-zinc-700 text-zinc-600 cursor-not-allowed opacity-40" : "border-zinc-200 text-zinc-300 cursor-not-allowed opacity-40")
                            }`}
                          >
                            {t("Cancel", "إلغاء")}
                            <span className="material-symbols-outlined" style={{ fontSize: 13 }}>cancel</span>
                          </button>
                          <Link
                            href={`/details/${trip.id}`}
                            className="flex items-center gap-1 text-xs font-bold text-white px-3 py-1.5 rounded-xl transition-all"
                            style={{
                              background: dm ? "linear-gradient(135deg, #b45309, #d97706)" : "linear-gradient(135deg, #ba0036, #FF385C)",
                              boxShadow: dm ? "0 3px 10px rgba(180,83,9,0.25)" : "0 3px 10px rgba(186,0,54,0.25)",
                            }}
                          >
                            {t("View", "عرض")}
                            <span className="material-symbols-outlined" style={{ fontSize: 13 }}>arrow_forward</span>
                          </Link>
                        </>
                      )}
                      {trip.status === "completed" && (
                        <Link
                          href={`/details/${trip.id}`}
                          className={`flex items-center gap-1 text-xs font-bold px-3 py-1.5 rounded-xl border transition-colors ${
                            dm ? "text-zinc-300 border-zinc-700 hover:bg-zinc-800" : "text-zinc-600 border-zinc-200 hover:bg-zinc-50"
                          }`}
                        >
                          {t("Review", "قيّم")}
                          <span className="material-symbols-outlined" style={{ fontSize: 13 }}>rate_review</span>
                        </Link>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </main>

      {/* Confirmation Modal */}
      {cancelTarget && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
          <div
            className={`rounded-2xl max-w-sm w-full p-6 flex flex-col gap-6 ${dm ? "bg-[#1a1a1d]" : "bg-white"}`}
            dir={lang === "ar" ? "rtl" : "ltr"}
          >
            <div className="flex justify-center">
              <div
                className="w-16 h-16 rounded-full flex items-center justify-center"
                style={{ background: dm ? "rgba(251,191,36,0.1)" : "rgba(186,0,54,0.08)" }}
              >
                <span
                  className="material-symbols-outlined"
                  style={{ fontSize: 32, color: dm ? "#fbbf24" : "#ba0036", fontVariationSettings: "'FILL' 1" }}
                >
                  cancel
                </span>
              </div>
            </div>

            <h2 className={`text-lg font-extrabold text-center ${dm ? "text-white" : "text-zinc-900"}`} style={{ fontFamily: "var(--font-headline)" }}>
              {t("Cancel Booking?", "إلغاء الحجز؟")}
            </h2>

            <p className={`text-sm text-center ${dm ? "text-zinc-400" : "text-zinc-600"}`}>
              {t(
                "Are you sure you want to cancel this booking? This action cannot be undone.",
                "هل أنت متأكد أنك تريد إلغاء هذا الحجز؟ لا يمكن التراجع عن هذا الإجراء."
              )}
            </p>

            <div
              className="p-3 rounded-xl border"
              style={{
                background: dm ? "rgba(251,191,36,0.05)" : "rgba(186,0,54,0.04)",
                borderColor: dm ? "rgba(251,191,36,0.15)" : "rgba(186,0,54,0.12)",
              }}
            >
              <p className={`text-[10px] font-semibold uppercase tracking-wide ${dm ? "text-zinc-500" : "text-zinc-400"}`}>
                {t("Booking Reference", "رقم الحجز")}
              </p>
              <p className={`text-sm font-extrabold tracking-widest ${dm ? "text-zinc-200" : "text-zinc-700"}`} style={{ fontFamily: "var(--font-headline)" }}>
                {cancelTarget.ref}
              </p>
            </div>

            <div className="flex gap-3">
              <button
                onClick={() => setCancelTarget(null)}
                className={`flex-1 py-3 rounded-xl font-bold text-sm border transition-colors ${
                  dm ? "border-zinc-700 text-zinc-300 hover:bg-zinc-800" : "border-zinc-200 text-zinc-600 hover:bg-zinc-50"
                }`}
              >
                {t("Keep Booking", "الاحتفاظ بالحجز")}
              </button>
              <button
                onClick={() => {
                  cancelBooking(cancelTarget.id);
                  setCancelTarget(null);
                }}
                className="flex-1 py-3 rounded-xl font-bold text-sm text-white transition-all"
                style={{
                  background: dm ? "linear-gradient(135deg, #b45309, #d97706)" : "linear-gradient(135deg, #ba0036, #FF385C)",
                  boxShadow: dm ? "0 3px 10px rgba(180,83,9,0.25)" : "0 3px 10px rgba(186,0,54,0.25)",
                }}
              >
                {t("Yes, Cancel", "نعم، ألغِ")}
              </button>
            </div>
          </div>
        </div>
      )}

      <Footer />
    </div>
  );
}
