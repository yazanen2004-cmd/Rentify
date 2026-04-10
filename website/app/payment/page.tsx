"use client";

import { useState, useEffect, Suspense } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import Navbar from "@/components/Navbar";
import { getPropertyById } from "@/lib/properties";
import { useAppStore } from "@/store/useAppStore";
import { useAuthGuard } from "@/hooks/useAuthGuard";
import { calculateBooking, getUnitLabel, type RentType } from "@/lib/bookingCalculations";
import { TermsOfServiceModal, PaymentTermsModal, PrivacyPolicyModal } from "@/components/LegalTermsModals";

/* ── Card number formatter ───────────────────────────────────────── */
function formatCard(raw: string) {
  return raw.replace(/\D/g, "").slice(0, 16).replace(/(.{4})/g, "$1 ").trim();
}
function formatExpiry(raw: string) {
  const digits = raw.replace(/\D/g, "").slice(0, 4);
  return digits.length > 2 ? digits.slice(0, 2) + "/" + digits.slice(2) : digits;
}

/* ── Card brand detector ─────────────────────────────────────────── */
function cardBrand(num: string): "visa" | "mastercard" | "amex" | null {
  const d = num.replace(/\s/g, "");
  if (d.startsWith("4")) return "visa";
  if (d.startsWith("5") || d.startsWith("2")) return "mastercard";
  if (d.startsWith("3")) return "amex";
  return null;
}

/* ── Format date for display ─────────────────────────────────────── */
function fmtDate(iso: string, lang: string) {
  if (!iso) return "";
  const d = new Date(iso);
  const months_en = ["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"];
  const months_ar = ["يناير","فبراير","مارس","أبريل","مايو","يونيو","يوليو","أغسطس","سبتمبر","أكتوبر","نوفمبر","ديسمبر"];
  const months = lang === "ar" ? months_ar : months_en;
  return `${d.getDate()} ${months[d.getMonth()]} ${d.getFullYear()}`;
}

function PaymentInner() {
  const { ready } = useAuthGuard();
  const searchParams = useSearchParams();
  const router = useRouter();
  const { lang, darkMode, addBooking, user } = useAppStore();
  const t = (en: string, ar: string) => lang === "ar" ? ar : en;
  const dm = darkMode;

  const propertyId = searchParams.get("id") ?? "";
  const checkin    = searchParams.get("checkin") ?? "";
  const checkout   = searchParams.get("checkout") ?? "";
  const rentType   = (searchParams.get("rentType") ?? "daily") as RentType;
  const unitCount  = Number(searchParams.get("unitCount") ?? 1);
  const price      = Number(searchParams.get("price") ?? 0);
  const fee        = Number(searchParams.get("fee") ?? 25);
  const total      = Number(searchParams.get("total") ?? price + fee);

  const property = getPropertyById(propertyId);

  // Get the correct unit label based on rentType
  const { label: unitLabel } = getUnitLabel(rentType, unitCount, lang as "en" | "ar");

  /* ── Form state ─────────────────────────────────────────────────── */
  const [cardNum,   setCardNum]   = useState("");
  const [cardName,  setCardName]  = useState("");
  const [expiry,    setExpiry]    = useState("");
  const [cvv,       setCvv]       = useState("");
  const [payMethod, setPayMethod] = useState<"card" | "cash">("card");
  const [agreed,    setAgreed]    = useState(false);
  const [loading,   setLoading]   = useState(false);
  const [success,   setSuccess]   = useState(false);
  const [touched,   setTouched]   = useState<Record<string, boolean>>({});
  const [bookingRef, setBookingRef] = useState("");

  /* ── Modal state ─────────────────────────────────────────────────── */
  const [showTerms, setShowTerms]       = useState(false);
  const [showPaymentTerms, setShowPaymentTerms] = useState(false);
  const [showPrivacy, setShowPrivacy]   = useState(false);

  const brand = cardBrand(cardNum);
  const digits = cardNum.replace(/\s/g, "");
  const isAmex = brand === "amex";

  const errors = {
    cardNum:  payMethod === "cash" || digits.length >= (isAmex ? 15 : 16) ? "" : t("Enter a valid card number", "أدخل رقم بطاقة صحيح"),
    cardName: payMethod === "cash" || cardName.trim() ? "" : t("Required", "مطلوب"),
    expiry:   payMethod === "cash" || expiry.length >= 5 ? "" : t("Enter MM/YY", "أدخل MM/YY"),
    cvv:      payMethod === "cash" || cvv.length >= (isAmex ? 4 : 3) ? "" : t("Required", "مطلوب"),
  };
  const isValid = Object.values(errors).every(e => !e) && agreed;

  function handleSubmit() {
    setTouched({ cardNum: true, cardName: true, expiry: true, cvv: true });
    if (!isValid) return;
    setLoading(true);
    setTimeout(() => {
      // Generate booking reference
      const ref = "RT-" + Math.random().toString(36).slice(2, 8).toUpperCase();
      setBookingRef(ref);

      // Save booking to store
      if (property) {
        addBooking({
          id: ref,
          ref,
          userId: user?.id ?? "",
          propertyId,
          propertyTitle: property.title,
          propertyTitleAr: property.titleAr,
          propertyImg: property.img,
          location: property.location,
          locationAr: property.locationAr,
          checkin,
          checkout,
          rentType,
          unitCount,
          total,
          status: "upcoming",
          createdAt: new Date().toISOString(),
        });
      }

      setLoading(false);
      setSuccess(true);
    }, 2200);
  }

  if (!ready) return null;

  if (success) return (
    <div className={`min-h-screen flex flex-col ${dm ? "bg-[#0f0f10]" : "bg-[#fcf9f8]"}`}>
      <Navbar searchBar={false} />
      <div className="flex-1 flex items-center justify-center px-4 py-16">
        <div className="text-center max-w-sm">
          <div
            className="w-20 h-20 rounded-full flex items-center justify-center mx-auto mb-6 shadow-xl"
            style={{
              background: dm ? "linear-gradient(135deg, #b45309, #d97706)" : "linear-gradient(135deg, #ba0036, #FF385C)",
              boxShadow: dm ? "0 8px 32px rgba(180,83,9,0.35)" : "0 8px 32px rgba(186,0,54,0.35)",
            }}
          >
            <span className="material-symbols-outlined text-white" style={{ fontSize: 40, fontVariationSettings: "'FILL' 1" }}>check_circle</span>
          </div>
          <h1 className={`text-2xl font-extrabold mb-2 ${dm ? "text-white" : "text-zinc-900"}`} style={{ fontFamily: "var(--font-headline)" }}>
            {t("Booking Confirmed!", "تم تأكيد الحجز!")}
          </h1>
          <p className={`text-sm mb-2 ${dm ? "text-zinc-400" : "text-zinc-500"}`}>
            {t("Your reservation has been placed successfully.", "تم إتمام حجزك بنجاح.")}
          </p>
          {property && (
            <p className={`text-xs mb-6 ${dm ? "text-zinc-500" : "text-zinc-400"}`}>
              {lang === "ar" ? property.titleAr : property.title}
              {checkin && checkout && (
                <> · {fmtDate(checkin, lang)} → {fmtDate(checkout, lang)}</>
              )}
            </p>
          )}
          <div
            className="flex items-center justify-center gap-3 mb-8 p-4 rounded-2xl"
            style={{
              background: dm ? "linear-gradient(110deg, rgba(251,191,36,0.06), rgba(180,83,9,0.08))" : "linear-gradient(110deg, #fff5f7, #fff0f3)",
              border: dm ? "1px solid rgba(251,191,36,0.15)" : "1px solid rgba(186,0,54,0.12)",
            }}
          >
            <span className="material-symbols-outlined" style={{ color: dm ? "#fbbf24" : "#ba0036", fontVariationSettings: "'FILL' 1" }}>confirmation_number</span>
            <div className="text-start">
              <p className={`text-xs ${dm ? "text-zinc-500" : "text-zinc-400"}`}>{t("Booking reference", "رقم الحجز")}</p>
              <p className={`font-extrabold tracking-widest text-sm ${dm ? "text-zinc-200" : "text-zinc-800"}`} style={{ fontFamily: "var(--font-headline)" }}>
                {bookingRef}
              </p>
            </div>
          </div>
          <div className="flex flex-col gap-3">
            <Link
              href={property?.hostId ? `/inbox?chatWith=${encodeURIComponent(property.hostId)}` : "/inbox"}
              className="block w-full py-3.5 rounded-xl text-white font-bold text-sm text-center transition-all"
              style={{
                background: dm ? "linear-gradient(135deg, #b45309, #d97706)" : "linear-gradient(135deg, #ba0036, #FF385C)",
                boxShadow: dm ? "0 6px 20px rgba(180,83,9,0.3)" : "0 6px 20px rgba(186,0,54,0.3)",
                fontFamily: "var(--font-headline)",
              }}
            >
              {t("Message your host", "راسل مضيفك")}
            </Link>
            <Link
              href="/trips"
              className={`block w-full py-3.5 rounded-xl font-bold text-sm text-center border transition-colors ${
                dm ? "border-zinc-700 text-zinc-300 hover:bg-zinc-800" : "border-zinc-200 text-zinc-600 hover:bg-zinc-50"
              }`}
            >
              {t("View My Bookings", "عرض حجوزاتي")}
            </Link>
            <Link
              href="/"
              className={`block w-full py-3.5 rounded-xl font-bold text-sm text-center border transition-colors ${
                dm ? "border-zinc-700 text-zinc-300 hover:bg-zinc-800" : "border-zinc-200 text-zinc-600 hover:bg-zinc-50"
              }`}
            >
              {t("Back to Home", "العودة للرئيسية")}
            </Link>
          </div>
        </div>
      </div>
    </div>
  );

  return (
    <div className={`min-h-screen flex flex-col ${dm ? "bg-[#0f0f10]" : "bg-[#fcf9f8]"}`}>
      <Navbar searchBar={false} />

      <main className="max-w-4xl mx-auto w-full px-4 py-8 flex-1">
        <h1 className={`text-2xl font-extrabold mb-8 ${dm ? "text-white" : "text-zinc-900"}`} style={{ fontFamily: "var(--font-headline)" }}>
          {t("Confirm and pay", "تأكيد ودفع")}
        </h1>

        <div className="flex flex-col-reverse md:flex-row gap-8 items-start">

          {/* ── LEFT: Payment form ──────────────────────────────── */}
          <div className="flex-1 w-full">

            {/* Dates summary */}
            {checkin && checkout && (
              <div
                className="flex items-center gap-3 rounded-2xl p-4 mb-6 border"
                style={{
                  background: dm ? "linear-gradient(110deg, rgba(251,191,36,0.05), rgba(180,83,9,0.07))" : "linear-gradient(110deg, #fff5f7, #fff8f9)",
                  borderColor: dm ? "rgba(251,191,36,0.15)" : "rgba(186,0,54,0.12)",
                }}
              >
                <span className="material-symbols-outlined" style={{ color: dm ? "#fbbf24" : "#ba0036", fontVariationSettings: "'FILL' 1" }}>date_range</span>
                <div className="flex-1 flex items-center gap-4 text-sm">
                  <div>
                    <p className={`text-[10px] font-bold uppercase tracking-widest ${dm ? "text-zinc-500" : "text-zinc-400"}`}>{t("Check-in", "الوصول")}</p>
                    <p className={`font-bold ${dm ? "text-zinc-200" : "text-zinc-800"}`}>{fmtDate(checkin, lang)}</p>
                  </div>
                  <span className={`material-symbols-outlined ${dm ? "text-zinc-600" : "text-zinc-300"}`} style={{ fontSize: 18 }}>arrow_forward</span>
                  <div>
                    <p className={`text-[10px] font-bold uppercase tracking-widest ${dm ? "text-zinc-500" : "text-zinc-400"}`}>{t("Check-out", "المغادرة")}</p>
                    <p className={`font-bold ${dm ? "text-zinc-200" : "text-zinc-800"}`}>{fmtDate(checkout, lang)}</p>
                  </div>
                </div>
                <span className={`text-xs font-bold px-2.5 py-1 rounded-full ${dm ? "text-amber-400 bg-amber-950/30" : "text-[#ba0036] bg-red-50"}`}>
                  {unitCount} {unitLabel}
                </span>
              </div>
            )}

            {/* Payment method */}
            <section className={`rounded-2xl border shadow-sm p-6 mb-5 ${dm ? "bg-[#1a1a1d] border-zinc-800" : "bg-white border-zinc-100"}`}>
              <h2 className={`font-extrabold text-base mb-4 ${dm ? "text-white" : ""}`} style={{ fontFamily: "var(--font-headline)" }}>
                {t("Payment method", "طريقة الدفع")}
              </h2>

              {/* Method toggle */}
              <div className="grid grid-cols-2 gap-3 mb-6">
                {(["card", "cash"] as const).map(method => {
                  const active = payMethod === method;
                  return (
                    <button
                      key={method}
                      type="button"
                      onClick={() => setPayMethod(method)}
                      className="flex items-center gap-3 px-4 py-3.5 rounded-xl border-2 text-start transition-all"
                      style={{
                        borderColor: active
                          ? (dm ? "#d97706" : "#ba0036")
                          : (dm ? "#3f3f46" : "#e4e4e7"),
                        background: active
                          ? (dm ? "linear-gradient(110deg, rgba(251,191,36,0.06), rgba(180,83,9,0.08))" : "linear-gradient(110deg, #fff5f7, #fff0f3)")
                          : (dm ? "#111113" : "#fafafa"),
                        boxShadow: active
                          ? (dm ? "0 0 0 1px #d97706, 0 4px 14px rgba(180,83,9,0.15)" : "0 0 0 1px #ba0036, 0 4px 14px rgba(186,0,54,0.1)")
                          : "none",
                      }}
                    >
                      <div
                        className="w-9 h-9 rounded-xl flex items-center justify-center shrink-0"
                        style={{
                          background: active
                            ? (dm ? "linear-gradient(135deg, #b45309, #d97706)" : "linear-gradient(135deg, #ba0036, #FF385C)")
                            : (dm ? "#27272a" : "#f0f0f0"),
                          boxShadow: active ? (dm ? "0 3px 10px rgba(180,83,9,0.3)" : "0 3px 10px rgba(186,0,54,0.3)") : "none",
                        }}
                      >
                        <span
                          className="material-symbols-outlined"
                          style={{ fontSize: 18, color: active ? "white" : (dm ? "#71717a" : "#aaa"), fontVariationSettings: "'FILL' 1" }}
                        >
                          {method === "card" ? "credit_card" : "payments"}
                        </span>
                      </div>
                      <div>
                        <p className="text-sm font-bold" style={{ color: active ? (dm ? "#fbbf24" : "#ba0036") : (dm ? "#d4d4d8" : "#3f3f46") }}>
                          {method === "card" ? t("Credit / Debit Card", "بطاقة ائتمان/خصم") : t("Cash on Arrival", "دفع نقدي")}
                        </p>
                        <p className={`text-[10px] mt-0.5 ${dm ? "text-zinc-500" : "text-zinc-400"}`}>
                          {method === "card" ? t("Visa, Mastercard, Amex", "فيزا، ماستركارد، أمكس") : t("Pay at check-in", "الدفع عند الوصول")}
                        </p>
                      </div>
                    </button>
                  );
                })}
              </div>

              {/* Cash instructions */}
              {payMethod === "cash" && (
                <div className="rounded-xl p-4 mb-2" style={{ background: "linear-gradient(110deg, #fffbeb, #fef9e7)", border: "1px solid rgba(245,158,11,0.25)" }}>
                  <div className="flex items-start gap-3">
                    <div className="w-9 h-9 rounded-xl flex items-center justify-center shrink-0" style={{ background: "linear-gradient(135deg, #b45309, #f59e0b)", boxShadow: "0 3px 10px rgba(180,83,9,0.3)" }}>
                      <span className="material-symbols-outlined text-white" style={{ fontSize: 18, fontVariationSettings: "'FILL' 1" }}>info</span>
                    </div>
                    <div>
                      <p className="font-bold text-sm text-amber-800 mb-1">{t("How cash payment works", "كيف يعمل الدفع النقدي")}</p>
                      <ul className="text-xs text-amber-700 space-y-1.5 leading-relaxed">
                        <li className="flex items-start gap-1.5">
                          <span className="material-symbols-outlined shrink-0 mt-px" style={{ fontSize: 13, fontVariationSettings: "'FILL' 1" }}>check_circle</span>
                          {t("Your booking is reserved but not charged now.", "يتم حجز مكانك الآن دون أي رسوم.")}
                        </li>
                        <li className="flex items-start gap-1.5">
                          <span className="material-symbols-outlined shrink-0 mt-px" style={{ fontSize: 13, fontVariationSettings: "'FILL' 1" }}>check_circle</span>
                          {t("Pay the full amount in cash directly to the host at check-in.", "ادفع المبلغ كاملاً نقداً للمضيف عند تسجيل الوصول.")}
                        </li>
                        <li className="flex items-start gap-1.5">
                          <span className="material-symbols-outlined shrink-0 mt-px" style={{ fontSize: 13, fontVariationSettings: "'FILL' 1" }}>check_circle</span>
                          {t("Cancellations within 48 hours of check-in may incur a fee.", "قد يترتب على الإلغاء خلال 48 ساعة من الوصول رسوم إضافية.")}
                        </li>
                      </ul>
                    </div>
                  </div>
                  <div className="flex items-center justify-between mt-4 pt-3 border-t" style={{ borderTopColor: "rgba(245,158,11,0.2)" }}>
                    <span className="text-xs text-amber-700 font-semibold">{t("Amount due at check-in", "المبلغ المستحق عند الوصول")}</span>
                    <span className="font-extrabold text-amber-800" style={{ fontFamily: "var(--font-headline)" }}>{total} JOD</span>
                  </div>
                </div>
              )}

              {/* Card form — only when paying by card */}
              {payMethod === "card" && <>

              {/* Card brand logos */}
              <div className="flex items-center gap-2 mb-5">

                {/* VISA */}
                <div
                  className="h-9 w-14 rounded-lg border-2 flex items-center justify-center transition-all overflow-hidden"
                  style={{
                    borderColor: brand === "visa" ? "#1A1F71" : "#e4e4e7",
                    background: "#1A1F71",
                    opacity: brand && brand !== "visa" ? 0.35 : 1,
                    boxShadow: brand === "visa" ? "0 0 0 2px rgba(26,31,113,0.25), 0 4px 12px rgba(26,31,113,0.3)" : "none",
                    transform: brand === "visa" ? "scale(1.08)" : "scale(1)",
                  }}
                >
                  <span
                    className="font-black tracking-tight text-white"
                    style={{ fontSize: 13, fontStyle: "italic", letterSpacing: "-0.03em" }}
                  >
                    VISA
                  </span>
                </div>

                {/* Mastercard */}
                <div
                  className="h-9 w-14 rounded-lg border-2 flex items-center justify-center transition-all overflow-hidden relative"
                  style={{
                    borderColor: brand === "mastercard" ? "#EB001B" : "#e4e4e7",
                    background: "#252525",
                    opacity: brand && brand !== "mastercard" ? 0.35 : 1,
                    boxShadow: brand === "mastercard" ? "0 0 0 2px rgba(235,0,27,0.25), 0 4px 12px rgba(235,0,27,0.25)" : "none",
                    transform: brand === "mastercard" ? "scale(1.08)" : "scale(1)",
                  }}
                >
                  {/* two overlapping circles */}
                  <div className="relative flex items-center justify-center" style={{ width: 34, height: 22 }}>
                    <div style={{ position: "absolute", left: 0, width: 22, height: 22, borderRadius: "50%", background: "#EB001B", opacity: 0.9 }} />
                    <div style={{ position: "absolute", right: 0, width: 22, height: 22, borderRadius: "50%", background: "#F79E1B", opacity: 0.9 }} />
                    <div style={{ position: "absolute", left: "50%", transform: "translateX(-50%)", width: 12, height: 22, background: "linear-gradient(90deg, #EB001B, #F79E1B)", opacity: 0.95 }} />
                  </div>
                </div>

                {/* AMEX */}
                <div
                  className="h-9 w-14 rounded-lg border-2 flex items-center justify-center transition-all overflow-hidden"
                  style={{
                    borderColor: brand === "amex" ? "#016FD0" : "#e4e4e7",
                    background: "linear-gradient(135deg, #016FD0, #0193E5)",
                    opacity: brand && brand !== "amex" ? 0.35 : 1,
                    boxShadow: brand === "amex" ? "0 0 0 2px rgba(1,111,208,0.25), 0 4px 12px rgba(1,111,208,0.3)" : "none",
                    transform: brand === "amex" ? "scale(1.08)" : "scale(1)",
                  }}
                >
                  <span
                    className="font-black text-white tracking-wider"
                    style={{ fontSize: 10, letterSpacing: "0.06em" }}
                  >
                    AMEX
                  </span>
                </div>

                <span className={`text-xs ms-1 ${dm ? "text-zinc-500" : "text-zinc-400"}`}>{t("& more", "وغيرها")}</span>
              </div>

              {/* Card number */}
              <div className="mb-4">
                <label className={`text-xs font-bold uppercase tracking-wider block mb-1.5 ${dm ? "text-zinc-400" : "text-zinc-500"}`}>
                  {t("Card number", "رقم البطاقة")}
                </label>
                <div className="relative">
                  <input
                    type="text"
                    inputMode="numeric"
                    value={cardNum}
                    placeholder="1234 5678 9012 3456"
                    maxLength={19}
                    onChange={e => setCardNum(formatCard(e.target.value))}
                    onBlur={() => setTouched(p => ({ ...p, cardNum: true }))}
                    className={`payment-input w-full rounded-xl px-4 py-3 text-sm font-mono tracking-widest ${dm ? "bg-zinc-800/60 text-zinc-200 border-zinc-700" : "bg-zinc-50"}${touched.cardNum && errors.cardNum ? " error" : ""}`}
                  />
                  <span
                    className={`material-symbols-outlined absolute end-3 top-1/2 -translate-y-1/2 ${dm ? "text-zinc-600" : "text-zinc-300"}`}
                    style={{ fontSize: 20, fontVariationSettings: "'FILL' 1" }}
                  >
                    credit_card
                  </span>
                </div>
                {touched.cardNum && errors.cardNum && (
                  <p className="text-[11px] text-[#ba0036] mt-1 font-semibold">{errors.cardNum}</p>
                )}
              </div>

              {/* Name on card */}
              <div className="mb-4">
                <label className={`text-xs font-bold uppercase tracking-wider block mb-1.5 ${dm ? "text-zinc-400" : "text-zinc-500"}`}>
                  {t("Name on card", "الاسم على البطاقة")}
                </label>
                <input
                  type="text"
                  value={cardName}
                  placeholder={t("e.g. Ahmad Al-Rashid", "مثال: أحمد الراشد")}
                  onChange={e => setCardName(e.target.value)}
                  onBlur={() => setTouched(p => ({ ...p, cardName: true }))}
                  className={`payment-input w-full rounded-xl px-4 py-3 text-sm ${dm ? "bg-zinc-800/60 text-zinc-200 border-zinc-700" : "bg-zinc-50"}${touched.cardName && errors.cardName ? " error" : ""}`}
                />
                {touched.cardName && errors.cardName && (
                  <p className="text-[11px] text-[#ba0036] mt-1 font-semibold">{errors.cardName}</p>
                )}
              </div>

              {/* Expiry + CVV */}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className={`text-xs font-bold uppercase tracking-wider block mb-1.5 ${dm ? "text-zinc-400" : "text-zinc-500"}`}>
                    {t("Expiry date", "تاريخ الانتهاء")}
                  </label>
                  <input
                    type="text"
                    inputMode="numeric"
                    value={expiry}
                    placeholder="MM/YY"
                    maxLength={5}
                    onChange={e => setExpiry(formatExpiry(e.target.value))}
                    onBlur={() => setTouched(p => ({ ...p, expiry: true }))}
                    className={`payment-input w-full rounded-xl px-4 py-3 text-sm ${dm ? "bg-zinc-800/60 text-zinc-200 border-zinc-700" : "bg-zinc-50"} font-mono tracking-widest${touched.expiry && errors.expiry ? " error" : ""}`}
                  />
                  {touched.expiry && errors.expiry && (
                    <p className="text-[11px] text-[#ba0036] mt-1 font-semibold">{errors.expiry}</p>
                  )}
                </div>
                <div>
                  <label className={`text-xs font-bold uppercase tracking-wider block mb-1.5 ${dm ? "text-zinc-400" : "text-zinc-500"}`}>
                    {t("Security code", "رمز الأمان")}
                  </label>
                  <div className="relative">
                    <input
                      type="password"
                      inputMode="numeric"
                      value={cvv}
                      placeholder={isAmex ? "4 digits" : "CVV"}
                      maxLength={isAmex ? 4 : 3}
                      onChange={e => setCvv(e.target.value.replace(/\D/g, ""))}
                      onBlur={() => setTouched(p => ({ ...p, cvv: true }))}
                      className={`payment-input w-full rounded-xl px-4 py-3 text-sm ${dm ? "bg-zinc-800/60 text-zinc-200 border-zinc-700" : "bg-zinc-50"} font-mono tracking-widest${touched.cvv && errors.cvv ? " error" : ""}`}
                    />
                    <span className={`material-symbols-outlined absolute end-3 top-1/2 -translate-y-1/2 ${dm ? "text-zinc-600" : "text-zinc-300"}`} style={{ fontSize: 16 }}>lock</span>
                  </div>
                  {touched.cvv && errors.cvv && (
                    <p className="text-[11px] text-[#ba0036] mt-1 font-semibold">{errors.cvv}</p>
                  )}
                </div>
              </div>

              </>}
            </section>

            {/* Cancellation policy */}
            <section className={`rounded-2xl border shadow-sm p-6 mb-5 ${dm ? "bg-[#1a1a1d] border-zinc-800" : "bg-white border-zinc-100"}`}>
              <h2 className={`font-extrabold text-base mb-3 ${dm ? "text-white" : ""}`} style={{ fontFamily: "var(--font-headline)" }}>
                {t("Cancellation policy", "سياسة الإلغاء")}
              </h2>
              <div className="flex items-start gap-3">
                <span className="material-symbols-outlined mt-0.5" style={{ fontSize: 20, color: dm ? "#fbbf24" : "#ba0036", fontVariationSettings: "'FILL' 1" }}>event_busy</span>
                <p className={`text-sm leading-relaxed ${dm ? "text-zinc-400" : "text-zinc-500"}`}>
                  {t(
                    "Free cancellation before 48 hours of check-in. After that, this booking is non-refundable.",
                    "إلغاء مجاني قبل 48 ساعة من تسجيل الوصول. بعد ذلك، هذا الحجز غير قابل للاسترداد."
                  )}
                </p>
              </div>
            </section>

            {/* Terms agreement with clickable links */}
            <label className="flex items-start gap-3 cursor-pointer mb-6 select-none">
              <div
                onClick={() => setAgreed(a => !a)}
                className="mt-0.5 w-5 h-5 rounded-md border-2 flex items-center justify-center shrink-0 transition-all"
                style={{
                  borderColor: agreed ? (dm ? "#d97706" : "#ba0036") : (dm ? "#52525b" : "#d4d4d8"),
                  background: agreed ? (dm ? "linear-gradient(135deg, #b45309, #d97706)" : "linear-gradient(135deg, #ba0036, #FF385C)") : (dm ? "#27272a" : "white"),
                  boxShadow: agreed ? (dm ? "0 2px 8px rgba(180,83,9,0.3)" : "0 2px 8px rgba(186,0,54,0.3)") : "none",
                }}
              >
                {agreed && <span className="material-symbols-outlined text-white" style={{ fontSize: 13, fontVariationSettings: "'FILL' 1" }}>check</span>}
              </div>
              <div className="flex-1">
                <p className={`text-sm leading-relaxed ${dm ? "text-zinc-400" : "text-zinc-500"}`}>
                  {lang === "ar" ? (
                    <>
                      أوافق على{" "}
                      <button
                        type="button"
                        onClick={(e) => {
                          e.preventDefault();
                          setShowTerms(true);
                        }}
                        className="text-blue-600 hover:text-blue-800 underline font-semibold"
                      >
                        شروط الخدمة
                      </button>
                      {" "}و{" "}
                      <button
                        type="button"
                        onClick={(e) => {
                          e.preventDefault();
                          setShowPaymentTerms(true);
                        }}
                        className="text-blue-600 hover:text-blue-800 underline font-semibold"
                      >
                        شروط الدفع
                      </button>
                      {" "}وأقرّ بـ{" "}
                      <button
                        type="button"
                        onClick={(e) => {
                          e.preventDefault();
                          setShowPrivacy(true);
                        }}
                        className="text-blue-600 hover:text-blue-800 underline font-semibold"
                      >
                        سياسة الخصوصية
                      </button>
                    </>
                  ) : (
                    <>
                      I agree to the{" "}
                      <button
                        type="button"
                        onClick={(e) => {
                          e.preventDefault();
                          setShowTerms(true);
                        }}
                        className="text-blue-600 hover:text-blue-800 underline font-semibold"
                      >
                        Terms of Service
                      </button>
                      {", "}
                      <button
                        type="button"
                        onClick={(e) => {
                          e.preventDefault();
                          setShowPaymentTerms(true);
                        }}
                        className="text-blue-600 hover:text-blue-800 underline font-semibold"
                      >
                        Payment Terms
                      </button>
                      {", and acknowledge the "}
                      <button
                        type="button"
                        onClick={(e) => {
                          e.preventDefault();
                          setShowPrivacy(true);
                        }}
                        className="text-blue-600 hover:text-blue-800 underline font-semibold"
                      >
                        Privacy Policy
                      </button>
                      {"."}
                    </>
                  )}
                </p>
              </div>
            </label>

            {/* Pay button */}
            <button
              onClick={handleSubmit}
              disabled={loading}
              className="w-full py-4 rounded-xl text-white font-extrabold text-base flex items-center justify-center gap-2.5 transition-all active:scale-[0.98] disabled:opacity-70"
              style={{
                fontFamily: "var(--font-headline)",
                background: isValid
                  ? (dm ? "linear-gradient(135deg, #b45309, #d97706)" : "linear-gradient(135deg, #ba0036, #FF385C)")
                  : (dm ? "linear-gradient(135deg, #3f3f46, #52525b)" : "linear-gradient(135deg, #d4d4d8, #a1a1aa)"),
                boxShadow: isValid ? (dm ? "0 8px 28px rgba(180,83,9,0.35)" : "0 8px 28px rgba(186,0,54,0.35)") : "none",
                transition: "all 0.3s ease",
              }}
            >
              {loading ? (
                <>
                  <span
                    className="w-5 h-5 rounded-full border-2 border-white/30 border-t-white animate-spin"
                  />
                  {t("Processing…", "جارٍ المعالجة…")}
                </>
              ) : (
                <>
                  <span className="material-symbols-outlined" style={{ fontSize: 20, fontVariationSettings: "'FILL' 1" }}>lock</span>
                  {t(`Confirm & Pay ${total} JOD`, `تأكيد والدفع ${total} دينار`)}
                </>
              )}
            </button>

            <p className={`text-center text-xs mt-3 flex items-center justify-center gap-1 ${dm ? "text-zinc-600" : "text-zinc-400"}`}>
              <span className="material-symbols-outlined" style={{ fontSize: 13 }}>shield</span>
              {t("Your payment info is encrypted and secure.", "معلومات دفعك مشفرة وآمنة.")}
            </p>
          </div>

          {/* ── RIGHT: Booking summary ──────────────────────────── */}
          <div className="w-full md:w-80 shrink-0">
            <div className={`sticky top-28 rounded-2xl shadow-md overflow-hidden border ${dm ? "bg-[#1a1a1d] border-zinc-800" : "bg-white border-zinc-100"}`}>
              {/* Property image */}
              {property && (
                <div className="relative h-44">
                  <Image src={property.img} alt={property.title} fill className="object-cover" sizes="320px" />
                  <div className="absolute inset-0" style={{ background: "linear-gradient(to top, rgba(0,0,0,0.45) 0%, transparent 60%)" }} />
                  <div className="absolute bottom-3 start-3 end-3">
                    <p className="text-white font-extrabold text-sm leading-snug" style={{ fontFamily: "var(--font-headline)" }}>
                      {lang === "ar" ? property.titleAr : property.title}
                    </p>
                    <p className="text-white/70 text-xs mt-0.5">
                      {lang === "ar" ? property.locationAr : property.location}
                    </p>
                  </div>
                </div>
              )}

              <div className="p-5">
                {/* Rating row */}
                {property && (
                  <div className="flex items-center gap-1 mb-4 text-sm">
                    <span className="material-symbols-outlined text-sm" style={{ color: dm ? "#fbbf24" : "#ba0036", fontVariationSettings: "'FILL' 1" }}>star</span>
                    <span className={`font-bold ${dm ? "text-zinc-200" : "text-zinc-800"}`}>{property.rating ?? "4.90"}</span>
                    <span className={`text-xs ${dm ? "text-zinc-500" : "text-zinc-400"}`}>· {property.reviewCount ?? 24} {t("reviews", "تقييم")}</span>
                  </div>
                )}

                {/* Price breakdown */}
                <div className="space-y-2.5 text-sm">
                  <div className={`flex justify-between ${dm ? "text-zinc-400" : "text-zinc-600"}`}>
                    <span>{price} JOD × {unitCount} {unitLabel}</span>
                    <span className="font-semibold">{price * unitCount} JOD</span>
                  </div>
                  <div className={`flex justify-between ${dm ? "text-zinc-400" : "text-zinc-600"}`}>
                    <span>{t("Service fee", "رسوم الخدمة")}</span>
                    <span className="font-semibold">{fee} JOD</span>
                  </div>
                  <div
                    className={`flex justify-between font-extrabold text-base pt-3 border-t ${dm ? "border-zinc-800 text-white" : ""}`}
                    style={dm ? undefined : { borderTopColor: "#f0f0f0" }}
                  >
                    <span>{t("Total", "المجموع")}</span>
                    <span style={{ color: dm ? "#fbbf24" : "#ba0036" }}>{total} JOD</span>
                  </div>
                </div>

                {/* Security badges */}
                <div className={`mt-5 pt-4 border-t flex items-center justify-center gap-5 ${dm ? "border-zinc-800" : "border-zinc-100"}`}>
                  {[
                    { icon: "shield",        label: t("Secure", "آمن"),        color: "#16a34a", bg: "rgba(22,163,74,0.1)"  },
                    { icon: "verified_user", label: t("Protected", "محمي"),    color: "#2563eb", bg: "rgba(37,99,235,0.1)"  },
                    { icon: "support_agent", label: t("24/7 Support", "دعم"),  color: "#ba0036", bg: "rgba(186,0,54,0.08)"  },
                  ].map(b => (
                    <div key={b.icon} className="flex flex-col items-center gap-1.5">
                      <div
                        className="w-9 h-9 rounded-xl flex items-center justify-center"
                        style={{ background: b.bg }}
                      >
                        <span
                          className="material-symbols-outlined"
                          style={{ fontSize: 19, color: b.color, fontVariationSettings: "'FILL' 1" }}
                        >
                          {b.icon}
                        </span>
                      </div>
                      <span className="text-[10px] font-bold" style={{ color: b.color }}>{b.label}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>

        </div>
      </main>

      {/* Legal Terms Modals */}
      <TermsOfServiceModal isOpen={showTerms} onClose={() => setShowTerms(false)} lang={lang as "en" | "ar"} />
      <PaymentTermsModal isOpen={showPaymentTerms} onClose={() => setShowPaymentTerms(false)} lang={lang as "en" | "ar"} />
      <PrivacyPolicyModal isOpen={showPrivacy} onClose={() => setShowPrivacy(false)} lang={lang as "en" | "ar"} />
    </div>
  );
}

export default function PaymentPage() {
  return (
    <Suspense>
      <PaymentInner />
    </Suspense>
  );
}
