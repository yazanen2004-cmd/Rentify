"use client";

import { use } from "react";
import { notFound } from "next/navigation";
import Link from "next/link";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { getArticle, HELP_ARTICLES } from "@/lib/helpArticles";
import { useAppStore } from "@/store/useAppStore";

export default function HelpArticlePage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = use(params);
  const article = getArticle(slug);
  const lang = useAppStore((s) => s.lang);
  const t = (en: string, ar: string) => (lang === "ar" ? ar : en);

  if (!article) notFound();

  const related = HELP_ARTICLES.filter(
    (a) => a.category === article.category && a.slug !== article.slug
  ).slice(0, 3);

  return (
    <div className="min-h-screen flex flex-col bg-[#fcf9f8]">
      <Navbar searchBar={false} />

      <main className="max-w-3xl mx-auto px-4 py-12 flex-1 w-full">
        {/* Breadcrumb */}
        <nav className="flex items-center gap-2 text-sm text-zinc-400 mb-8">
          <Link href="/help" className="hover:text-zinc-700 transition-colors">
            {t("Help Center", "مركز المساعدة")}
          </Link>
          <span className="material-symbols-outlined text-sm">chevron_right</span>
          <span className="text-zinc-500">
            {lang === "ar" ? article.categoryAr : article.category}
          </span>
          <span className="material-symbols-outlined text-sm">chevron_right</span>
          <span className="text-zinc-700 font-medium">
            {lang === "ar" ? article.titleAr : article.title}
          </span>
        </nav>

        {/* Header */}
        <div className="mb-10">
          <span className="text-xs font-semibold uppercase tracking-widest text-[#ba0036] mb-2 block">
            {lang === "ar" ? article.categoryAr : article.category}
          </span>
          <h1 className="text-3xl md:text-4xl font-extrabold tracking-tight mb-4" style={{ fontFamily: "var(--font-headline)" }}>
            {lang === "ar" ? article.titleAr : article.title}
          </h1>
        </div>

        {/* Sections */}
        <div className="space-y-8">
          {article.sections.map((s, i) => (
            <div key={i} className="bg-white rounded-2xl border border-zinc-100 shadow-sm p-6">
              <h2 className="text-lg font-bold mb-3" style={{ fontFamily: "var(--font-headline)" }}>
                {lang === "ar" ? s.headingAr : s.heading}
              </h2>
              <p className="text-zinc-600 leading-relaxed text-sm">
                {lang === "ar" ? s.bodyAr : s.body}
              </p>
            </div>
          ))}
        </div>

        {/* Contact CTA */}
        <div className="mt-10 bg-zinc-900 text-white rounded-2xl p-6 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div>
            <p className="font-bold text-base" style={{ fontFamily: "var(--font-headline)" }}>
              {t("Didn't find what you were looking for?", "لم تجد ما تبحث عنه؟")}
            </p>
            <p className="text-zinc-400 text-sm mt-1">
              {t("Our support team is here to help.", "فريق الدعم لدينا هنا للمساعدة.")}
            </p>
          </div>
          <Link
            href="/contactus"
            className="shrink-0 bg-white text-zinc-900 font-bold px-6 py-3 rounded-xl text-sm hover:bg-zinc-100 transition-colors"
            style={{ fontFamily: "var(--font-headline)" }}
          >
            {t("Contact Us", "تواصل معنا")}
          </Link>
        </div>

        {/* Related articles */}
        {related.length > 0 && (
          <div className="mt-10">
            <h3 className="font-bold text-lg mb-4" style={{ fontFamily: "var(--font-headline)" }}>
              {t("Related articles", "مقالات ذات صلة")}
            </h3>
            <div className="space-y-3">
              {related.map((a) => (
                <Link
                  key={a.slug}
                  href={`/help/${a.slug}`}
                  className="flex items-center gap-3 bg-white border border-zinc-200 rounded-2xl p-4 hover:shadow-md transition-shadow group"
                >
                  <span className="material-symbols-outlined text-zinc-400">{a.categoryIcon}</span>
                  <span className="flex-1 font-semibold text-sm" style={{ fontFamily: "var(--font-headline)" }}>
                    {lang === "ar" ? a.titleAr : a.title}
                  </span>
                  <span className="material-symbols-outlined text-zinc-300 text-sm group-hover:text-zinc-600">
                    {lang === "ar" ? "arrow_back_ios" : "arrow_forward_ios"}
                  </span>
                </Link>
              ))}
            </div>
          </div>
        )}
      </main>

      <Footer />
    </div>
  );
}
