"use client";

import { useState } from "react";
import Link from "next/link";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { HELP_ARTICLES } from "@/lib/helpArticles";
import { useAppStore } from "@/store/useAppStore";

const CATEGORIES = [
  { id: "Getting Started", labelAr: "البدء", icon: "flight_takeoff", color: "text-[#ba0036]", bg: "bg-red-50" },
  { id: "Hosting", labelAr: "الاستضافة", icon: "meeting_room", color: "text-amber-600", bg: "bg-amber-100" },
  { id: "Safety & Trust", labelAr: "الأمان والثقة", icon: "verified_user", color: "text-emerald-600", bg: "bg-emerald-100" },
];

export default function HelpPage() {
  const lang = useAppStore((s) => s.lang);
  const t = (en: string, ar: string) => (lang === "ar" ? ar : en);
  const [query, setQuery] = useState("");

  const filtered = query
    ? HELP_ARTICLES.filter(
        (a) =>
          a.title.toLowerCase().includes(query.toLowerCase()) ||
          a.titleAr.includes(query)
      )
    : HELP_ARTICLES;

  return (
    <div className="min-h-screen flex flex-col bg-[#fcf9f8]">
      <Navbar searchBar={false} />

      {/* Hero */}
      <section className="bg-white border-b border-zinc-100 pt-16 pb-24">
        <div className="max-w-4xl mx-auto px-4 text-center">
          <h1 className="text-4xl md:text-5xl font-extrabold tracking-tight mb-8" style={{ fontFamily: "var(--font-headline)" }}>
            {t("How can we help?", "كيف يمكننا مساعدتك؟")}
          </h1>
          <div className="relative max-w-2xl mx-auto">
            <div className="absolute inset-y-0 start-0 ps-5 flex items-center pointer-events-none">
              <span className="material-symbols-outlined text-zinc-400">search</span>
            </div>
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={t("Search help articles", "ابحث عن مقالات المساعدة")}
              className="block w-full ps-14 pe-4 py-5 bg-white border border-zinc-300 rounded-2xl shadow-sm focus:ring-2 focus:ring-[#ba0036] focus:border-[#ba0036] text-lg transition-all outline-none"
            />
          </div>
        </div>
      </section>

      <main className="max-w-6xl mx-auto px-4 py-16 flex-1 w-full">
        {query ? (
          <>
            <h2 className="font-bold text-lg mb-6" style={{ fontFamily: "var(--font-headline)" }}>
              {t(`${filtered.length} results for "${query}"`, `${filtered.length} نتيجة لـ "${query}"`)}
            </h2>
            <div className="space-y-3">
              {filtered.map((a) => (
                <Link
                  key={a.slug}
                  href={`/help/${a.slug}`}
                  className="flex items-center gap-4 bg-white border border-zinc-200 rounded-2xl p-5 hover:shadow-md transition-shadow group"
                >
                  <span className="material-symbols-outlined text-zinc-400 text-2xl">{a.categoryIcon}</span>
                  <div className="flex-1">
                    <p className="font-semibold text-sm" style={{ fontFamily: "var(--font-headline)" }}>
                      {lang === "ar" ? a.titleAr : a.title}
                    </p>
                    <p className="text-xs text-zinc-400">{lang === "ar" ? a.categoryAr : a.category}</p>
                  </div>
                  <span className="material-symbols-outlined text-zinc-300 group-hover:text-zinc-600 transition-colors">
                    {lang === "ar" ? "arrow_back_ios" : "arrow_forward_ios"}
                  </span>
                </Link>
              ))}
            </div>
          </>
        ) : (
          <>
            {/* Category cards — matching original 3-column layout */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-24 text-start">
              {CATEGORIES.map((cat) => {
                const articles = HELP_ARTICLES.filter((a) => a.category === cat.id);
                return (
                  <div key={cat.id} className="group p-8 bg-white rounded-3xl border border-zinc-100 shadow-sm hover:shadow-xl hover:-translate-y-1 transition-all cursor-pointer">
                    <div className={`w-14 h-14 ${cat.bg} rounded-2xl flex items-center justify-center mb-6 ${cat.color} transition-transform group-hover:scale-110`}>
                      <span className="material-symbols-outlined text-3xl" style={{ fontVariationSettings: "'FILL' 1" }}>
                        {cat.icon}
                      </span>
                    </div>
                    <h3 className="text-xl font-bold mb-3" style={{ fontFamily: "var(--font-headline)" }}>
                      {t(cat.id, cat.labelAr)}
                    </h3>
                    <p className="text-zinc-500 text-sm leading-relaxed mb-6">
                      {cat.id === "Getting Started"
                        ? t("Learn the basics of booking, communicating with hosts, and finding your perfect stay.", "تعلّم أساسيات الحجز والتواصل مع المضيفين.")
                        : cat.id === "Hosting"
                        ? t("Everything you need to know about listing your home, managing bookings, and earning.", "كل ما تحتاج معرفته عن إدراج منزلك وإدارة الحجوزات.")
                        : t("Learn about our safety features, verification systems, and how we protect you.", "تعرّف على ميزات الأمان وأنظمة التحقق.")}
                    </p>
                    <div className="flex flex-col gap-3">
                      {articles.slice(0, 3).map((a) => (
                        <Link key={a.slug} href={`/help/${a.slug}`} className={`text-sm font-bold hover:underline ${cat.color}`}>
                          {lang === "ar" ? a.titleAr : a.title}
                        </Link>
                      ))}
                    </div>
                  </div>
                );
              })}
            </div>

            {/* All articles list */}
            <h2 className="text-2xl font-bold mb-8" style={{ fontFamily: "var(--font-headline)" }}>
              {t("All Topics", "جميع المواضيع")}
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {HELP_ARTICLES.map((a) => (
                <Link
                  key={a.slug}
                  href={`/help/${a.slug}`}
                  className="flex items-center gap-3 bg-white border border-zinc-200 rounded-2xl p-5 hover:shadow-md transition-shadow group"
                >
                  <span className="material-symbols-outlined text-zinc-400 text-xl">{a.categoryIcon}</span>
                  <span className="flex-1 font-semibold text-sm" style={{ fontFamily: "var(--font-headline)" }}>
                    {lang === "ar" ? a.titleAr : a.title}
                  </span>
                  <span className="material-symbols-outlined text-zinc-300 text-base group-hover:text-zinc-600 transition-colors">
                    {lang === "ar" ? "arrow_back_ios" : "arrow_forward_ios"}
                  </span>
                </Link>
              ))}
            </div>
          </>
        )}
      </main>

      <Footer />
    </div>
  );
}
