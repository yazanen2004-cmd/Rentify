"use client";

import { use, useState, useEffect } from "react";
import { notFound } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import PropertyCard from "@/components/PropertyCard";
import { fetchHost } from "@/lib/hosts";
import { useAppStore } from "@/store/useAppStore";
import type { Host, Property } from "@/types";

export default function HostProfilePage({
  params,
}: {
  params: Promise<{ hostId: string }>;
}) {
  const { hostId } = use(params);
  const lang = useAppStore((s) => s.lang);
  const t = (en: string, ar: string) => (lang === "ar" ? ar : en);

  const [host, setHost] = useState<Host | null>(null);
  const [properties, setProperties] = useState<Property[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchHost(decodeURIComponent(hostId)).then((data) => {
      if (data) {
        setHost(data.host);
        setProperties(data.properties);
      }
      setLoading(false);
    });
  }, [hostId]);

  if (loading) {
    return (
      <div className="min-h-screen bg-white">
        <Navbar />
        <div className="flex items-center justify-center pt-40">
          <div className="w-8 h-8 border-4 border-[#FF385C] border-t-transparent rounded-full animate-spin" />
        </div>
      </div>
    );
  }

  if (!host) return notFound();

  return (
    <div className="min-h-screen bg-white" dir={lang === "ar" ? "rtl" : "ltr"}>
      <Navbar />

      <main className="max-w-6xl mx-auto px-4 sm:px-6 pt-28 pb-16">
        {/* ── Host Header Card ── */}
        <div className="flex flex-col md:flex-row gap-8 md:gap-12 items-start">
          {/* Left: Avatar + core info */}
          <div className="flex flex-col items-center text-center md:min-w-[260px] shrink-0">
            <div className="relative w-32 h-32 rounded-full overflow-hidden ring-4 ring-white shadow-xl">
              <Image
                src={host.avatar}
                alt={lang === "ar" ? host.nameAr : host.name}
                fill
                className="object-cover"
                sizes="128px"
              />
            </div>

            <h1 className="mt-4 text-2xl font-bold" style={{ fontFamily: "var(--font-headline)" }}>
              {lang === "ar" ? host.nameAr : host.name}
            </h1>

            {host.isSuperhost && (
              <span className="mt-2 inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold text-white bg-gradient-to-r from-[#ba0036] to-[#FF385C]">
                <span className="material-symbols-outlined" style={{ fontSize: 14, fontVariationSettings: "'FILL' 1" }}>workspace_premium</span>
                {t("Superhost", "مضيف متميز")}
              </span>
            )}

            {/* Stats row */}
            <div className="mt-6 flex items-center gap-6 text-center">
              <div>
                <p className="text-2xl font-bold" style={{ fontFamily: "var(--font-headline)" }}>{properties.length}</p>
                <p className="text-xs text-zinc-500">{t("Listings", "عقار")}</p>
              </div>
              <div className="w-px h-10 bg-zinc-200" />
              <div>
                <p className="text-2xl font-bold" style={{ fontFamily: "var(--font-headline)" }}>{host.yearsHosting}</p>
                <p className="text-xs text-zinc-500">{t("Years hosting", "سنوات استضافة")}</p>
              </div>
              <div className="w-px h-10 bg-zinc-200" />
              <div>
                <p className="text-2xl font-bold" style={{ fontFamily: "var(--font-headline)" }}>{host.responseRate}%</p>
                <p className="text-xs text-zinc-500">{t("Response rate", "معدل الاستجابة")}</p>
              </div>
            </div>

            {/* ── Message Button ── */}
            <Link
              href={`/inbox?chatWith=${hostId}`}
              className="mt-6 w-full flex items-center justify-center gap-2 py-3 px-6 rounded-xl text-white font-bold text-sm transition-all"
              style={{
                background: "linear-gradient(135deg, #ba0036, #FF385C)",
                boxShadow: "0 4px 14px rgba(186,0,54,0.3)",
                fontFamily: "var(--font-headline)",
              }}
            >
              <span className="material-symbols-outlined" style={{ fontSize: 18, fontVariationSettings: "'FILL' 1" }}>chat</span>
              {t("Message Host", "مراسلة المضيف")}
            </Link>
          </div>

          {/* Right: Details */}
          <div className="flex-1 w-full">
            {/* Verified section */}
            <div className="border border-zinc-200 rounded-2xl p-6 mb-6">
              <h2 className="font-bold text-lg mb-4" style={{ fontFamily: "var(--font-headline)" }}>
                {t("Verified information", "معلومات موثقة")}
              </h2>
              <div className="space-y-3">
                {host.isVerified && (
                  <div className="flex items-center gap-3">
                    <span className="material-symbols-outlined text-[#FF385C]" style={{ fontSize: 22, fontVariationSettings: "'FILL' 1" }}>verified</span>
                    <span className="text-sm">{t("Identity verified", "الهوية موثقة")}</span>
                  </div>
                )}
                <div className="flex items-center gap-3">
                  <span className="material-symbols-outlined text-[#FF385C]" style={{ fontSize: 22, fontVariationSettings: "'FILL' 1" }}>mail</span>
                  <span className="text-sm">{t("Email address confirmed", "البريد الإلكتروني مؤكد")}</span>
                </div>
                <div className="flex items-center gap-3">
                  <span className="material-symbols-outlined text-[#FF385C]" style={{ fontSize: 22, fontVariationSettings: "'FILL' 1" }}>phone</span>
                  <span className="text-sm">{t("Phone number confirmed", "رقم الهاتف مؤكد")}</span>
                </div>
              </div>
            </div>

            {/* About section */}
            {host.bio && (
              <div className="mb-6">
                <h2 className="font-bold text-lg mb-3" style={{ fontFamily: "var(--font-headline)" }}>
                  {t("About " + host.name, "عن " + host.nameAr)}
                </h2>
                <p className="text-zinc-600 text-sm leading-relaxed">
                  {lang === "ar" ? host.bioAr : host.bio}
                </p>
              </div>
            )}

            {/* Details grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
              {host.languages.length > 0 && (
                <div className="flex items-center gap-3">
                  <span className="material-symbols-outlined text-zinc-500" style={{ fontSize: 20 }}>translate</span>
                  <div>
                    <p className="text-zinc-400 text-xs">{t("Languages", "اللغات")}</p>
                    <p className="font-medium">{(lang === "ar" ? host.languagesAr : host.languages).join(", ")}</p>
                  </div>
                </div>
              )}
              {host.responseTime && (
                <div className="flex items-center gap-3">
                  <span className="material-symbols-outlined text-zinc-500" style={{ fontSize: 20 }}>schedule</span>
                  <div>
                    <p className="text-zinc-400 text-xs">{t("Response time", "وقت الاستجابة")}</p>
                    <p className="font-medium">{lang === "ar" ? host.responseTimeAr : host.responseTime}</p>
                  </div>
                </div>
              )}
              {host.joinedDate && (
                <div className="flex items-center gap-3">
                  <span className="material-symbols-outlined text-zinc-500" style={{ fontSize: 20 }}>calendar_month</span>
                  <div>
                    <p className="text-zinc-400 text-xs">{t("Joined", "انضم في")}</p>
                    <p className="font-medium">{lang === "ar" ? host.joinedDateAr : host.joinedDate}</p>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* ── Properties Section ── */}
        <section className="mt-16">
          <h2 className="text-xl font-bold mb-2" style={{ fontFamily: "var(--font-headline)" }}>
            {t(`${host.name}'s listings`, `عقارات ${host.nameAr}`)}
          </h2>
          <p className="text-zinc-500 text-sm mb-8">
            {t(`${properties.length} properties available`, `${properties.length} عقارات متاحة`)}
          </p>

          {properties.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
              {properties.map((property) => (
                <PropertyCard key={property.id} property={property} />
              ))}
            </div>
          ) : (
            <div className="text-center py-16 text-zinc-400">
              <span className="material-symbols-outlined mb-3" style={{ fontSize: 48 }}>home</span>
              <p>{t("No listings yet", "لا توجد عقارات بعد")}</p>
            </div>
          )}
        </section>
      </main>

      <Footer />
    </div>
  );
}
