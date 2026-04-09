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

const STATUS_STYLE: Record<string, { label: string; labelAr: string; color: string; bg: string }> = {
  upcoming:  { label: "Upcoming",  labelAr: "قادم",    color: "#16a34a", bg: "rgba(22,163,74,0.08)"  },
  completed: { label: "Completed", labelAr: "منتهي",   color: "#2563eb", bg: "rgba(37,99,235,0.08)"  },
  cancelled: { label: "Cancelled", labelAr: "ملغى",    color: "#ba0036", bg: "rgba(186,0,54,0.08)"   },
};

export default function TripsPage() {
  const { ready, user } = useAuthGuard();
  const { lang, bookings, cancelBooking } = useAppStore();
  const t = (en: string, ar: string) => lang === "ar" ? ar : en;

  const [cancelTarget, setCancelTarget] = useState<{ id: string; ref: string } | null>(null);

  // Transform bookings into trips format (filtered by current user)
  const trips = bookings
    .filter((b) => b.userId === user?.id)
    .map(b => {
    // Derive display status: if checkout < now and not cancelled, it's "completed"
    const now = new Date();
    const checkoutDate = new Date(b.checkout);
    const displayStatus = b.status === "cancelled" ? "cancelled" : checkoutDate < now ? "completed" : "upcoming";

    // Get the proper unit label based on rentType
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
    <div className="min-h-screen flex flex-col bg-[#fcf9f8]">
      <Navbar searchBar={false} />

      <main className="max-w-2xl mx-auto w-full px-4 py-8 flex-1 pb-28 md:pb-12">
        <h1 className="text-2xl font-extrabold text-zinc-900 mb-1" style={{ fontFamily: "var(--font-headline)" }}>
          {t("My Rentals", "إيجاراتي")}
        </h1>
        <p className="text-sm text-zinc-400 mb-8">
          {t("Your upcoming and past rentals", "إيجاراتك القادمة والسابقة")}
        </p>

        {trips.length === 0 ? (
          /* Empty state */
          <div className="flex flex-col items-center justify-center py-24 gap-4 text-center">
            <div
              className="w-20 h-20 rounded-full flex items-center justify-center"
              style={{ background: "linear-gradient(135deg, #fff0f3, #ffe0e6)", border: "2px solid rgba(186,0,54,0.1)" }}
            >
              <span className="material-symbols-outlined" style={{ fontSize: 38, color: "#ba0036", fontVariationSettings: "'FILL' 1" }}>
                luggage
              </span>
            </div>
            <p className="font-extrabold text-lg text-zinc-800" style={{ fontFamily: "var(--font-headline)" }}>
              {t("No rentals yet", "لا توجد إيجارات بعد")}
            </p>
            <p className="text-sm text-zinc-400 max-w-xs">
              {t("When you rent a property, it will show up here.", "عند استئجارك لعقار، ستظهر هنا.")}
            </p>
            <Link
              href="/"
              className="mt-2 text-sm font-bold text-white px-6 py-3 rounded-xl transition-all"
              style={{ background: "linear-gradient(135deg, #ba0036, #FF385C)", boxShadow: "0 6px 20px rgba(186,0,54,0.3)" }}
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
                  className="bg-white rounded-2xl border border-zinc-100 shadow-sm overflow-hidden"
                >
                  <div className="flex gap-4 p-4">
                    {/* Property thumbnail */}
                    <div className="relative w-24 h-24 rounded-xl overflow-hidden shrink-0">
                      <Image src={trip.img} alt={trip.title} fill className="object-cover" sizes="96px" />
                    </div>

                    {/* Info */}
                    <div className="flex-1 min-w-0">
                      <div className="flex items-start justify-between gap-2 mb-1">
                        <p className="font-extrabold text-sm text-zinc-900 leading-snug truncate" style={{ fontFamily: "var(--font-headline)" }}>
                          {t(trip.title, trip.titleAr)}
                        </p>
                        {/* Status badge */}
                        <span
                          className="shrink-0 text-[10px] font-bold px-2.5 py-0.5 rounded-full"
                          style={{ color: st.color, background: st.bg }}
                        >
                          {t(st.label, st.labelAr)}
                        </span>
                      </div>

                      <p className="text-xs text-zinc-400 flex items-center gap-1 mb-2">
                        <span className="material-symbols-outlined" style={{ fontSize: 12 }}>location_on</span>
                        {t(trip.location, trip.locationAr)}
                      </p>

                      <div className="flex items-center gap-2 text-xs text-zinc-500">
                        <span className="material-symbols-outlined" style={{ fontSize: 12 }}>date_range</span>
                        {trip.checkin} → {trip.checkout}
                        <span className="text-zinc-300">·</span>
                        <span>{trip.nights} {trip.unitLabel}</span>
                      </div>
                    </div>
                  </div>

                  {/* Footer row */}
                  <div
                    className="flex items-center justify-between px-4 py-3 border-t"
                    style={{ borderTopColor: "#f4f4f5", background: "#fafafa" }}
                  >
                    <div>
                      <span className="text-[10px] text-zinc-400 font-semibold uppercase tracking-wide block">{t("Booking ref", "رقم الحجز")}</span>
                      <span className="text-xs font-extrabold text-zinc-700 tracking-widest" style={{ fontFamily: "var(--font-headline)" }}>{trip.ref}</span>
                    </div>

                    <div className="flex items-center gap-2">
                      <span className="text-sm font-extrabold" style={{ color: "#ba0036", fontFamily: "var(--font-headline)" }}>
                        {trip.total} JOD
                      </span>
                      {trip.status === "upcoming" && (
                        <>
                          <button
                            onClick={() => canCancel(trip.checkinRaw) && setCancelTarget({ id: trip.ref, ref: trip.ref })}
                            disabled={!canCancel(trip.checkinRaw)}
                            className={`flex items-center gap-1 text-xs font-bold px-3 py-1.5 rounded-xl border transition-colors ${
                              canCancel(trip.checkinRaw)
                                ? "border-[#ba0036] text-[#ba0036] hover:bg-red-50"
                                : "border-zinc-200 text-zinc-300 cursor-not-allowed opacity-40"
                            }`}
                          >
                            {t("Cancel", "إلغاء")}
                            <span className="material-symbols-outlined" style={{ fontSize: 13 }}>cancel</span>
                          </button>
                          <Link
                            href={`/details/${trip.id}`}
                            className="flex items-center gap-1 text-xs font-bold text-white px-3 py-1.5 rounded-xl transition-all"
                            style={{ background: "linear-gradient(135deg, #ba0036, #FF385C)", boxShadow: "0 3px 10px rgba(186,0,54,0.25)" }}
                          >
                            {t("View", "عرض")}
                            <span className="material-symbols-outlined" style={{ fontSize: 13 }}>arrow_forward</span>
                          </Link>
                        </>
                      )}
                      {trip.status === "completed" && (
                        <Link
                          href={`/details/${trip.id}`}
                          className="flex items-center gap-1 text-xs font-bold text-zinc-600 px-3 py-1.5 rounded-xl border border-zinc-200 hover:bg-zinc-50 transition-colors"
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
            className="bg-white rounded-2xl max-w-sm w-full p-6 flex flex-col gap-6"
            dir={lang === "ar" ? "rtl" : "ltr"}
          >
            {/* Warning Icon */}
            <div className="flex justify-center">
              <div
                className="w-16 h-16 rounded-full flex items-center justify-center"
                style={{ background: "rgba(186,0,54,0.08)" }}
              >
                <span
                  className="material-symbols-outlined"
                  style={{ fontSize: 32, color: "#ba0036", fontVariationSettings: "'FILL' 1" }}
                >
                  cancel
                </span>
              </div>
            </div>

            {/* Title */}
            <h2 className="text-lg font-extrabold text-center text-zinc-900" style={{ fontFamily: "var(--font-headline)" }}>
              {t("Cancel Booking?", "إلغاء الحجز؟")}
            </h2>

            {/* Body */}
            <p className="text-sm text-zinc-600 text-center">
              {t(
                "Are you sure you want to cancel this booking? This action cannot be undone.",
                "هل أنت متأكد أنك تريد إلغاء هذا الحجز؟ لا يمكن التراجع عن هذا الإجراء."
              )}
            </p>

            {/* Booking Ref */}
            <div
              className="p-3 rounded-xl border"
              style={{ background: "rgba(186,0,54,0.04)", borderColor: "rgba(186,0,54,0.12)" }}
            >
              <p className="text-[10px] text-zinc-400 font-semibold uppercase tracking-wide">
                {t("Booking Reference", "رقم الحجز")}
              </p>
              <p className="text-sm font-extrabold text-zinc-700 tracking-widest" style={{ fontFamily: "var(--font-headline)" }}>
                {cancelTarget.ref}
              </p>
            </div>

            {/* Buttons */}
            <div className="flex gap-3">
              <button
                onClick={() => setCancelTarget(null)}
                className="flex-1 py-3 rounded-xl font-bold text-sm border border-zinc-200 text-zinc-600 hover:bg-zinc-50 transition-colors"
              >
                {t("Keep Booking", "الاحتفاظ بالحجز")}
              </button>
              <button
                onClick={() => {
                  cancelBooking(cancelTarget.id);
                  setCancelTarget(null);
                }}
                className="flex-1 py-3 rounded-xl font-bold text-sm text-white transition-all"
                style={{ background: "linear-gradient(135deg, #ba0036, #FF385C)", boxShadow: "0 3px 10px rgba(186,0,54,0.25)" }}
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
