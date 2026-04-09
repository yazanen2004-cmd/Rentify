"use client";

import Link from "next/link";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { useAppStore } from "@/store/useAppStore";

export default function RefundPolicyPage() {
  const lang = useAppStore((s) => s.lang);
  const t = (en: string, ar: string) => (lang === "ar" ? ar : en);

  const policies = [
    {
      icon: "check_circle",
      iconColor: "text-emerald-600",
      iconBg: "bg-emerald-100",
      name: t("Flexible", "مرن"),
      badge: { label: t("Most Flexible", "الأكثر مرونة"), color: "text-emerald-700 bg-emerald-50" },
      rules: [
        { icon: "check", color: "text-emerald-600", text: t("Full refund if cancelled 24 hours before check-in.", "استرداد كامل عند الإلغاء قبل 24 ساعة من تسجيل الوصول.") },
        { icon: "close", color: "text-zinc-400", text: t("No refund if cancelled within 24 hours of check-in.", "لا استرداد عند الإلغاء خلال 24 ساعة من تسجيل الوصول.") },
        { icon: "close", color: "text-zinc-400", text: t("Service fee is non-refundable.", "رسوم الخدمة غير قابلة للاسترداد.") },
      ],
    },
    {
      icon: "schedule",
      iconColor: "text-amber-600",
      iconBg: "bg-amber-100",
      name: t("Moderate", "معتدل"),
      badge: null,
      rules: [
        { icon: "check", color: "text-emerald-600", text: t("Full refund if cancelled 5 days before check-in.", "استرداد كامل عند الإلغاء قبل 5 أيام من تسجيل الوصول.") },
        { icon: "remove", color: "text-amber-500", text: t("50% refund if cancelled between 5 days and 24 hours before check-in.", "استرداد 50% عند الإلغاء بين 5 أيام و24 ساعة قبل تسجيل الوصول.") },
        { icon: "close", color: "text-zinc-400", text: t("No refund if cancelled within 24 hours of check-in.", "لا استرداد عند الإلغاء خلال 24 ساعة من تسجيل الوصول.") },
      ],
    },
    {
      icon: "lock",
      iconColor: "text-red-600",
      iconBg: "bg-red-100",
      name: t("Strict", "صارم"),
      badge: { label: t("Least Flexible", "الأقل مرونة"), color: "text-red-700 bg-red-50" },
      rules: [
        { icon: "check", color: "text-emerald-600", text: t("Full refund only within 48 hours of booking (and at least 14 days before check-in).", "استرداد كامل فقط خلال 48 ساعة من الحجز (و14 يومًا على الأقل قبل تسجيل الوصول).") },
        { icon: "remove", color: "text-amber-500", text: t("50% refund if cancelled more than 7 days before check-in.", "استرداد 50% عند الإلغاء قبل أكثر من 7 أيام من تسجيل الوصول.") },
        { icon: "close", color: "text-zinc-400", text: t("No refund if cancelled within 7 days of check-in.", "لا استرداد عند الإلغاء خلال 7 أيام من تسجيل الوصول.") },
      ],
    },
  ];

  return (
    <div className="min-h-screen flex flex-col bg-[#fcf9f8]">
      <Navbar searchBar={false} />

      <main className="max-w-3xl mx-auto px-4 py-16 flex-1 w-full">
        <div className="mb-12">
          <span className="text-xs font-semibold uppercase tracking-widest text-emerald-600 mb-3 block">
            {t("Safety & Trust", "الأمان والثقة")}
          </span>
          <h1
            className="text-4xl md:text-5xl font-extrabold tracking-tight mb-5"
            style={{ fontFamily: "var(--font-headline)" }}
          >
            {t("Refund Policy", "سياسة الاسترداد")}
          </h1>
          <p className="text-xl text-zinc-500 leading-relaxed">
            {t(
              "Understand your rights and options when cancelling a booking or requesting a refund on Rentify.",
              "افهم حقوقك وخياراتك عند إلغاء حجز أو طلب استرداد على رينتيفاي."
            )}
          </p>
        </div>

        {/* Cancellation policies */}
        <div className="mb-10">
          <h2 className="text-2xl font-bold mb-3" style={{ fontFamily: "var(--font-headline)" }}>
            {t("Cancellation Policies", "سياسات الإلغاء")}
          </h2>
          <p className="text-zinc-500 text-sm mb-6">
            {t(
              "Each listing has one of three cancellation policies set by the host. The policy is always shown clearly before you book.",
              "كل إعلان له إحدى ثلاث سياسات إلغاء يحددها المضيف. تُعرض السياسة دائمًا بوضوح قبل الحجز."
            )}
          </p>
          <div className="space-y-4">
            {policies.map((p, i) => (
              <div key={i} className="bg-white rounded-2xl border border-zinc-100 shadow-sm p-6">
                <div className="flex items-center gap-3 mb-4">
                  <div className={`w-10 h-10 ${p.iconBg} rounded-xl flex items-center justify-center shrink-0 ${p.iconColor}`}>
                    <span className="material-symbols-outlined" style={{ fontVariationSettings: "'FILL' 0" }}>{p.icon}</span>
                  </div>
                  <h3 className="font-bold text-lg" style={{ fontFamily: "var(--font-headline)" }}>{p.name}</h3>
                  {p.badge && (
                    <span className={`ms-auto text-xs font-semibold px-3 py-1 rounded-full ${p.badge.color}`}>
                      {p.badge.label}
                    </span>
                  )}
                </div>
                <div className="space-y-2">
                  {p.rules.map((r, j) => (
                    <div key={j} className="flex items-start gap-2 text-sm text-zinc-500">
                      <span className={`material-symbols-outlined text-base shrink-0 mt-0.5 ${r.color}`}>{r.icon}</span>
                      <p>{r.text}</p>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Guest Protection */}
        <div className="bg-white rounded-2xl border border-zinc-100 shadow-sm p-6 mb-5">
          <h2 className="font-bold text-lg mb-3 flex items-center gap-2" style={{ fontFamily: "var(--font-headline)" }}>
            <span className="material-symbols-outlined text-[#ba0036]" style={{ fontVariationSettings: "'FILL' 1" }}>shield</span>
            {t("Rentify's Guest Protection", "حماية ضيوف رينتيفاي")}
          </h2>
          <p className="text-zinc-500 text-sm leading-relaxed mb-3">
            {t(
              "If the property is significantly different from its listing, is unavailable at check-in, or has a serious safety hazard — you are entitled to a full refund regardless of the host's cancellation policy.",
              "إذا كان العقار يختلف اختلافًا جوهريًا عن إعلانه، أو غير متاح عند تسجيل الوصول، أو به خطر أمني جسيم — فأنت مستحق لاسترداد كامل بغض النظر عن سياسة إلغاء المضيف."
            )}
          </p>
          <p className="text-zinc-400 text-sm">
            {t(
              "This protection applies when you report the issue within 24 hours of check-in and provide supporting evidence (photos, messages).",
              "تسري هذه الحماية عند الإبلاغ عن المشكلة خلال 24 ساعة من تسجيل الوصول وتقديم الأدلة الداعمة (صور، رسائل)."
            )}
          </p>
        </div>

        {/* Refund timeline */}
        <div className="bg-white rounded-2xl border border-zinc-100 shadow-sm p-6 mb-10">
          <h2 className="font-bold text-lg mb-3 flex items-center gap-2" style={{ fontFamily: "var(--font-headline)" }}>
            <span className="material-symbols-outlined text-[#ba0036]" style={{ fontVariationSettings: "'FILL' 1" }}>account_balance</span>
            {t("Refund timeline", "الجدول الزمني للاسترداد")}
          </h2>
          <p className="text-zinc-500 text-sm leading-relaxed mb-4">
            {t(
              "Once a refund is approved, it is processed within 3–7 business days depending on your bank or payment provider. CliQ transfers may be instant.",
              "بمجرد الموافقة على الاسترداد، تتم معالجته خلال 3-7 أيام عمل حسب البنك أو مزود الدفع. تحويلات كليك قد تكون فورية."
            )}
          </p>
          <div className="space-y-2 text-sm text-zinc-500">
            {[
              { icon: "credit_card", text: t("Credit/Debit card — 5–7 business days", "بطاقة ائتمان/خصم — 5-7 أيام عمل") },
              { icon: "account_balance", text: t("Bank transfer — 3–5 business days", "تحويل بنكي — 3-5 أيام عمل") },
              { icon: "phone_iphone", text: t("CliQ — Same day or next business day", "كليك — نفس اليوم أو يوم العمل التالي") },
            ].map((row, i) => (
              <div key={i} className="flex items-center gap-3 p-3 bg-zinc-50 rounded-xl">
                <span className="material-symbols-outlined text-base text-[#ba0036]">{row.icon}</span>
                <span>{row.text}</span>
              </div>
            ))}
          </div>
        </div>

        <div>
          <Link
            href="/contactus"
            className="inline-flex items-center gap-2 px-8 py-4 rounded-xl font-bold bg-[#ba0036] text-white hover:bg-[#920029] shadow-lg shadow-red-100 transition-all"
            style={{ fontFamily: "var(--font-headline)" }}
          >
            {t("Contact Support", "تواصل مع الدعم")}
          </Link>
        </div>
      </main>

      <Footer />
    </div>
  );
}
