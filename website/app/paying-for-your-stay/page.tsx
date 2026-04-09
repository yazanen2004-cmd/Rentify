"use client";

import Link from "next/link";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { useAppStore } from "@/store/useAppStore";

export default function PayingForYourStayPage() {
  const lang = useAppStore((s) => s.lang);
  const t = (en: string, ar: string) => (lang === "ar" ? ar : en);

  return (
    <div className="min-h-screen flex flex-col bg-[#fcf9f8]">
      <Navbar searchBar={false} />

      <main className="max-w-3xl mx-auto px-4 py-16 flex-1 w-full">
        {/* Header */}
        <div className="mb-12">
          <span className="text-xs font-semibold uppercase tracking-widest text-[#ba0036] mb-3 block">
            {t("Getting Started", "البداية")}
          </span>
          <h1
            className="text-4xl md:text-5xl font-extrabold tracking-tight mb-5"
            style={{ fontFamily: "var(--font-headline)" }}
          >
            {t("Paying for Your Stay", "الدفع لإقامتك")}
          </h1>
          <p className="text-xl text-zinc-500 leading-relaxed">
            {t(
              "We make payments simple, transparent, and secure. All prices are in Jordanian Dinars (JOD).",
              "نجعل المدفوعات بسيطة وشفافة وآمنة. جميع الأسعار بالدينار الأردني (JOD)."
            )}
          </p>
        </div>

        <div className="space-y-5">
          {/* Price breakdown */}
          <div className="bg-white rounded-2xl border border-zinc-100 shadow-sm p-6">
            <h2
              className="font-bold text-lg mb-4 flex items-center gap-2"
              style={{ fontFamily: "var(--font-headline)" }}
            >
              <span className="material-symbols-outlined text-[#ba0036]" style={{ fontVariationSettings: "'FILL' 1" }}>
                receipt_long
              </span>
              {t("Understanding the price breakdown", "فهم تفاصيل السعر")}
            </h2>
            <div className="divide-y divide-zinc-50">
              {[
                {
                  title: t("Nightly rate", "السعر الليلي"),
                  desc: t("Set by the host per night", "يحدده المضيف لكل ليلة"),
                },
                {
                  title: t("Cleaning fee", "رسوم التنظيف"),
                  desc: t("One-time fee charged by some hosts", "رسوم لمرة واحدة تفرضها بعض المضيفين"),
                },
                {
                  title: t("Rentify service fee", "رسوم خدمة رينتيفاي"),
                  desc: t("Covers platform costs and guest protection", "تغطي تكاليف المنصة وحماية الضيوف"),
                },
                {
                  title: t("Taxes", "الضرائب"),
                  desc: t("Government-required taxes (Jordan GST)", "الضرائب الحكومية المطلوبة (ضريبة المبيعات الأردنية)"),
                },
              ].map((row, i) => (
                <div key={i} className="flex justify-between py-3">
                  <div>
                    <p className="font-semibold text-sm">{row.title}</p>
                    <p className="text-xs text-zinc-400">{row.desc}</p>
                  </div>
                  <span
                    className="material-symbols-outlined text-zinc-300"
                    style={{ fontVariationSettings: "'FILL' 0" }}
                  >
                    help_outline
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* Payment methods */}
          <div className="bg-white rounded-2xl border border-zinc-100 shadow-sm p-6">
            <h2
              className="font-bold text-lg mb-4 flex items-center gap-2"
              style={{ fontFamily: "var(--font-headline)" }}
            >
              <span className="material-symbols-outlined text-[#ba0036]" style={{ fontVariationSettings: "'FILL' 1" }}>
                credit_card
              </span>
              {t("Accepted payment methods", "طرق الدفع المقبولة")}
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              {[
                { icon: "credit_card", label: t("Visa / Mastercard", "فيزا / ماستركارد") },
                { icon: "account_balance", label: t("Bank Transfer", "تحويل بنكي") },
                { icon: "phone_iphone", label: t("CliQ (Jordan)", "كليك (الأردن)") },
              ].map((m, i) => (
                <div key={i} className="border border-zinc-100 rounded-xl p-4 flex items-center gap-3">
                  <span className="material-symbols-outlined text-zinc-400">{m.icon}</span>
                  <span className="text-sm font-semibold">{m.label}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Security */}
          <div className="bg-white rounded-2xl border border-zinc-100 shadow-sm p-6">
            <h2
              className="font-bold text-lg mb-3 flex items-center gap-2"
              style={{ fontFamily: "var(--font-headline)" }}
            >
              <span className="material-symbols-outlined text-[#ba0036]" style={{ fontVariationSettings: "'FILL' 1" }}>
                lock
              </span>
              {t("Payment security", "أمان الدفع")}
            </h2>
            <p className="text-zinc-500 text-sm leading-relaxed mb-4">
              {t(
                "All payments are processed through our encrypted payment gateway. Your card details are never stored on Rentify servers. We use 3D Secure authentication for all card transactions.",
                "تتم معالجة جميع المدفوعات من خلال بوابة دفع مشفرة. لا يتم تخزين بيانات بطاقتك على خوادم رينتيفاي. نستخدم مصادقة 3D Secure لجميع معاملات البطاقات."
              )}
            </p>
            <div className="flex items-center gap-2 text-emerald-700 bg-emerald-50 rounded-xl px-4 py-3 text-sm font-semibold">
              <span className="material-symbols-outlined text-base" style={{ fontVariationSettings: "'FILL' 1" }}>
                verified_user
              </span>
              {t("256-bit SSL encryption on all transactions", "تشفير SSL 256 بت على جميع المعاملات")}
            </div>
          </div>

          {/* When charged */}
          <div className="bg-white rounded-2xl border border-zinc-100 shadow-sm p-6">
            <h2
              className="font-bold text-lg mb-3 flex items-center gap-2"
              style={{ fontFamily: "var(--font-headline)" }}
            >
              <span className="material-symbols-outlined text-[#ba0036]" style={{ fontVariationSettings: "'FILL' 1" }}>
                schedule
              </span>
              {t("When are you charged?", "متى يتم الخصم؟")}
            </h2>
            <p className="text-zinc-500 text-sm leading-relaxed">
              {t(
                "Payment is collected in full at the time of booking confirmation. For long-stay bookings (28+ nights), a split payment option may be available. You will never be charged without your explicit confirmation.",
                "يتم تحصيل الدفع بالكامل عند تأكيد الحجز. بالنسبة لحجوزات الإقامة الطويلة (28+ ليلة)، قد يتوفر خيار تقسيم الدفع. لن يتم خصم أي مبلغ منك دون تأكيدك الصريح."
              )}
            </p>
          </div>
        </div>

        <div className="mt-10">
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
