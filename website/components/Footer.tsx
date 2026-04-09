"use client";

import Link from "next/link";
import { useAppStore } from "@/store/useAppStore";

const SECTIONS = [
  {
    titleEn: "Support & Resources",
    titleAr: "الدعم والموارد",
    icon: "support_agent",
    links: [
      { href: "/help",                  en: "Help Center",            ar: "مركز المساعدة"       },
      { href: "/anti-discrimination",   en: "Anti-discrimination",    ar: "مكافحة التمييز"      },
      { href: "/disability-support",    en: "Disability support",     ar: "دعم ذوي الإعاقة"    },
    ],
  },
  {
    titleEn: "Community",
    titleAr: "المجتمع",
    icon: "groups",
    links: [
      { href: "/disaster-relief",          en: "Disaster relief",           ar: "إسكان الكوارث"       },
      { href: "/combating-discrimination", en: "Combating discrimination",  ar: "مكافحة التمييز"      },
      { href: "/community-forum",          en: "Community forum",           ar: "منتدى المجتمع"       },
    ],
  },
  {
    titleEn: "Hosting",
    titleAr: "الاستضافة",
    icon: "home",
    links: [
      { href: "/hosting-essentials", en: "Hosting essentials", ar: "أساسيات الاستضافة"  },
      { href: "/hosting-resources",  en: "Hosting resources",  ar: "موارد المضيف"       },
    ],
  },
  {
    titleEn: "About",
    titleAr: "نبذة عنا",
    icon: "info",
    links: [
      { href: "/newsroom",     en: "Newsroom",     ar: "غرفة الأخبار"   },
      { href: "/new-features", en: "New features", ar: "الميزات الجديدة" },
      { href: "/careers",      en: "Careers",      ar: "الوظائف"         },
      { href: "/investors",    en: "Investors",    ar: "المستثمرون"      },
    ],
  },
];

const LEGAL = [
  { href: "/privacy", en: "Privacy", ar: "الخصوصية" },
  { href: "/terms",   en: "Terms",   ar: "الشروط"    },
  { href: "/sitemap", en: "Sitemap", ar: "خريطة الموقع" },
];

export default function Footer() {
  const { lang, setLang, darkMode } = useAppStore();
  const t = (en: string, ar: string) => (lang === "ar" ? ar : en);

  const accent = darkMode ? "#fbbf24" : "#ba0036";

  return (
    <footer
      className="w-full border-t mt-12 pb-24 md:pb-0 transition-all duration-400"
      style={{
        background: darkMode
          ? "linear-gradient(110deg, #0a0a0b 0%, #111113 50%, #0d0d0e 100%)"
          : "linear-gradient(110deg, #FFEDEC 0%, #F2F0F0 50%, #E5E2E1 100%)",
        borderTopColor: darkMode ? "#2a2a2e" : "#E5E2E1",
      }}
    >
      {/* ── Column grid ──────────────────────────────────────────── */}
      <div className="max-w-7xl mx-auto px-4 md:px-8 lg:px-12 pt-12 pb-10 grid grid-cols-2 md:grid-cols-4 gap-x-8 gap-y-10">
        {SECTIONS.map((section) => (
          <div key={section.titleEn} className="flex flex-col gap-4">
            {/* Section heading */}
            <div className="flex items-center gap-2">
              <div
                className="w-7 h-7 rounded-lg flex items-center justify-center shrink-0"
                style={{
                  background: darkMode
                    ? "linear-gradient(135deg, rgba(251,191,36,0.12), rgba(245,158,11,0.08))"
                    : "linear-gradient(135deg, rgba(186,0,54,0.12), rgba(255,56,92,0.08))",
                  border: `1px solid ${darkMode ? "rgba(251,191,36,0.15)" : "rgba(186,0,54,0.1)"}`,
                }}
              >
                <span
                  className="material-symbols-outlined"
                  style={{ fontSize: 15, color: accent, fontVariationSettings: "'FILL' 1" }}
                >
                  {section.icon}
                </span>
              </div>
              <h4
                className="font-extrabold text-sm text-zinc-800 tracking-tight"
                style={{ fontFamily: "var(--font-headline)" }}
              >
                {t(section.titleEn, section.titleAr)}
              </h4>
            </div>

            {/* Links */}
            <ul className="flex flex-col gap-2.5 ms-1">
              {section.links.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="text-sm flex items-center gap-1.5 group"
                  >
                    <span
                      className="w-1 h-1 rounded-full shrink-0 transition-all group-hover:w-2"
                      style={{ background: accent, opacity: 0.35 }}
                    />
                    {"rainbow" in link && link.rainbow ? (
                      <span className="rf-rainbow-link text-sm">{t(link.en, link.ar)}</span>
                    ) : (
                      <span className={`transition-colors ${darkMode ? "text-zinc-500 hover:text-zinc-300" : "text-zinc-500 hover:text-zinc-900"}`}>{t(link.en, link.ar)}</span>
                    )}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>

      {/* ── Bottom bar ───────────────────────────────────────────── */}
      <div
        className="max-w-7xl mx-auto px-4 md:px-8 lg:px-12 py-5 border-t flex flex-col md:flex-row justify-between items-center gap-4"
        style={{ borderTopColor: darkMode ? "rgba(251,191,36,0.1)" : "rgba(186,0,54,0.1)" }}
      >
        {/* Copyright + legal links */}
        <div className={`flex flex-wrap items-center justify-center md:justify-start gap-x-3 gap-y-1 text-xs ${darkMode ? "text-zinc-500" : "text-zinc-400"}`}>
          <span className={`font-semibold ${darkMode ? "text-zinc-400" : "text-zinc-500"}`}>© {new Date().getFullYear()} Rentify, Inc.</span>
          <span className={`hidden md:inline ${darkMode ? "text-zinc-600" : "text-zinc-300"}`}>·</span>
          {LEGAL.map((item, i) => (
            <span key={item.href} className="flex items-center gap-3">
              {i > 0 && <span className={darkMode ? "text-zinc-600" : "text-zinc-300"}>·</span>}
              <Link href={item.href} className={`transition-colors ${darkMode ? "hover:text-zinc-300" : "hover:text-zinc-700"}`}>
                {t(item.en, item.ar)}
              </Link>
            </span>
          ))}
        </div>

        {/* Right controls */}
        <div className="flex items-center gap-4">
          <button
            onClick={() => setLang(lang === "en" ? "ar" : "en")}
            className={`flex items-center gap-1.5 text-xs font-bold transition-colors px-3 py-1.5 rounded-full ${
              darkMode
                ? "text-zinc-400 hover:text-zinc-200 hover:bg-white/5"
                : "text-zinc-600 hover:text-zinc-900 hover:bg-white/60"
            }`}
            style={{ fontFamily: "var(--font-headline)" }}
          >
            <span className="material-symbols-outlined" style={{ fontSize: 16 }}>language</span>
            {lang === "en" ? "English (US)" : "العربية"}
          </button>
          <div className={`flex items-center gap-1.5 text-xs font-bold px-3 py-1.5 rounded-full ${
            darkMode ? "text-zinc-400 bg-white/5" : "text-zinc-600 bg-white/40"
          }`}>
            <span className="material-symbols-outlined" style={{ fontSize: 16 }}>paid</span>
            JOD
          </div>
        </div>
      </div>
    </footer>
  );
}
