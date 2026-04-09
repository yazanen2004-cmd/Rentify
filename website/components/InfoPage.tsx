"use client";

import Link from "next/link";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { useAppStore } from "@/store/useAppStore";

interface Section {
  icon?: string;
  iconColor?: string;
  iconBg?: string;
  heading: string;
  headingAr: string;
  body: string;
  bodyAr: string;
}

interface InfoPageProps {
  badge?: string;
  badgeAr?: string;
  badgeColor?: string;
  title: string;
  titleAr: string;
  subtitle: string;
  subtitleAr: string;
  sections: Section[];
  cta?: { label: string; labelAr: string; href: string; variant?: "primary" | "secondary" };
}

export default function InfoPage({
  badge,
  badgeAr,
  badgeColor = "text-[#ba0036]",
  title,
  titleAr,
  subtitle,
  subtitleAr,
  sections,
  cta,
}: InfoPageProps) {
  const lang = useAppStore((s) => s.lang);
  const t = (en: string, ar: string) => (lang === "ar" ? ar : en);

  return (
    <div className="min-h-screen flex flex-col bg-[#fcf9f8]">
      <Navbar searchBar={false} />

      <main className="max-w-3xl mx-auto px-4 py-16 flex-1 w-full">
        <div className="mb-12 text-start">
          {badge && (
            <span className={`text-xs font-semibold uppercase tracking-widest ${badgeColor} mb-3 block`}>
              {t(badge, badgeAr ?? badge)}
            </span>
          )}
          <h1
            className="text-4xl md:text-5xl font-extrabold tracking-tight mb-5"
            style={{ fontFamily: "var(--font-headline)" }}
          >
            {t(title, titleAr)}
          </h1>
          <p className="text-xl text-zinc-500 leading-relaxed">{t(subtitle, subtitleAr)}</p>
        </div>

        <div className="space-y-5">
          {sections.map((s, i) => (
            <div
              key={i}
              className="bg-white rounded-2xl border border-zinc-100 shadow-sm p-6 flex items-start gap-4"
            >
              {s.icon && (
                <div
                  className={`w-10 h-10 ${s.iconBg ?? "bg-zinc-100"} rounded-xl flex items-center justify-center shrink-0`}
                >
                  <span
                    className={`material-symbols-outlined ${s.iconColor ?? "text-zinc-600"}`}
                    style={{ fontVariationSettings: "'FILL' 1" }}
                  >
                    {s.icon}
                  </span>
                </div>
              )}
              <div>
                <h3
                  className="font-bold mb-2"
                  style={{ fontFamily: "var(--font-headline)" }}
                >
                  {t(s.heading, s.headingAr)}
                </h3>
                <p className="text-zinc-500 text-sm leading-relaxed">{t(s.body, s.bodyAr)}</p>
              </div>
            </div>
          ))}
        </div>

        {cta && (
          <div className="mt-10">
            <Link
              href={cta.href}
              className={`inline-flex items-center gap-2 px-8 py-4 rounded-xl font-bold transition-all ${
                cta.variant === "secondary"
                  ? "bg-zinc-100 text-zinc-900 hover:bg-zinc-200"
                  : "bg-[#ba0036] text-white hover:bg-[#920029] shadow-lg shadow-red-100"
              }`}
              style={{ fontFamily: "var(--font-headline)" }}
            >
              {t(cta.label, cta.labelAr)}
            </Link>
          </div>
        )}
      </main>

      <Footer />
    </div>
  );
}
