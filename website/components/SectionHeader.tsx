"use client";

import Link from "next/link";
import { useAppStore } from "@/store/useAppStore";

interface SectionHeaderProps {
  title: string;
  titleAr: string;
  subtitle?: string;
  subtitleAr?: string;
  cityKey: string;
}

export default function SectionHeader({
  title,
  titleAr,
  subtitle,
  subtitleAr,
  cityKey,
}: SectionHeaderProps) {
  const { lang } = useAppStore();
  const t = (en: string, ar: string) => (lang === "ar" ? ar : en);

  return (
    <div className="flex items-end justify-between mb-5">
      <div>
        <h2
          className="text-xl md:text-2xl font-bold text-zinc-900 leading-tight"
          style={{ fontFamily: "var(--font-headline)" }}
        >
          {t(title, titleAr)}
        </h2>
        {subtitle && subtitleAr && (
          <p className="text-xs md:text-sm text-zinc-500 mt-1">
            {t(subtitle, subtitleAr)}
          </p>
        )}
      </div>
      <Link
        href={`/search?city=${encodeURIComponent(cityKey)}`}
        className="shrink-0 text-sm font-semibold text-zinc-700 underline underline-offset-2 hover:text-zinc-900 transition-colors"
        style={{ fontFamily: "var(--font-headline)" }}
      >
        {t("Show all", "عرض الكل")}
      </Link>
    </div>
  );
}
