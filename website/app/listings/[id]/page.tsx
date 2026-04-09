"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import Footer from "@/components/Footer";
import ImageGalleryLightbox from "@/components/ImageGalleryLightbox";
import { useAppStore, type UserProperty } from "@/store/useAppStore";

export default function ListingDetailPage() {
  const params = useParams();
  const router = useRouter();
  const { user, lang, userProperties, deleteUserProperty } = useAppStore();
  const t = (en: string, ar: string) => (lang === "ar" ? ar : en);

  const [mounted, setMounted] = useState(false);
  const [property, setProperty] = useState<UserProperty | null>(null);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const propertyId = params.id as string;

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (mounted && !user) {
      router.push("/login");
      return;
    }
  }, [mounted, user, router]);

  useEffect(() => {
    if (mounted && user && propertyId) {
      const found = userProperties.find((p) => p.id === propertyId);
      if (!found) {
        router.push("/myown");
        return;
      }
      setProperty(found);
    }
  }, [mounted, user, propertyId, userProperties, router]);

  if (!mounted || !user || !property) return null;

  const isOwner = user.id === property.userId;

  function handleDelete() {
    if (!property || !user) return;
    setDeleting(true);
    deleteUserProperty(property.id, user.id ?? "");
    setTimeout(() => {
      setShowDeleteModal(false);
      router.push("/myown");
    }, 300);
  }

  return (
    <div className="min-h-screen flex flex-col bg-[#fcf9f8]">
      {/* Custom Header */}
      <header className="bg-white border-b border-zinc-200 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 h-16 flex items-center gap-4">
          {/* Left Group: Back Button + Logo */}
          <div className="flex items-center gap-3">
            <button
              onClick={() => router.push("/myown")}
              className="flex items-center justify-center w-10 h-10 text-sm font-semibold border border-zinc-200 hover:border-zinc-800 rounded-full transition"
              title={t("Back to My Listings", "العودة إلى عقاراتي")}
            >
              <span className="material-symbols-outlined text-base">{lang === "ar" ? "arrow_forward" : "arrow_back"}</span>
            </button>

            <Link
              href="/"
              className="text-[#FF385C] text-2xl font-bold tracking-tighter flex items-center gap-1"
              style={{ fontFamily: "var(--font-headline)" }}
            >
              <span className="material-symbols-outlined text-3xl" style={{ fontVariationSettings: "'FILL' 1" }}>
                bedtime
              </span>
              <span className="hidden sm:inline">Rentify</span>
            </Link>
          </div>

          {/* Spacer */}
          <div className="flex-grow" />

          {/* Right Group: Edit + Delete Buttons */}
          {isOwner && (
            <div className="flex items-center gap-2">
              <Link
                href={`/edit/${property.id}`}
                className="flex items-center justify-center gap-1 bg-zinc-900 text-white px-3 py-2 rounded-lg font-semibold hover:bg-black transition-colors text-xs sm:text-sm h-10"
                style={{ fontFamily: "var(--font-headline)" }}
              >
                <span className="material-symbols-outlined text-base">edit</span>
                <span className="hidden sm:inline">{t("Edit", "تعديل")}</span>
              </Link>
              <button
                onClick={() => setShowDeleteModal(true)}
                className="flex items-center justify-center gap-1 border border-red-300 text-red-600 px-3 py-2 rounded-lg font-semibold hover:bg-red-50 transition-colors text-xs sm:text-sm h-10"
                style={{ fontFamily: "var(--font-headline)" }}
              >
                <span className="material-symbols-outlined text-base">delete</span>
                <span className="hidden sm:inline">{t("Delete", "حذف")}</span>
              </button>
            </div>
          )}
        </div>
      </header>

      <main className="flex-grow max-w-7xl mx-auto w-full px-4 py-8">

        {/* Image Gallery */}
        <div className="mb-8 -mx-4 md:mx-0 md:rounded-2xl overflow-hidden">
          {property.images && property.images.length > 0 ? (
            <ImageGalleryLightbox
              images={property.images}
              alt={lang === "ar" ? property.titleAr : property.title}
            />
          ) : (
            <div className="w-full h-96 bg-gradient-to-br from-zinc-100 to-zinc-200 rounded-2xl flex items-center justify-center">
              <span className="material-symbols-outlined text-6xl text-zinc-300">image_not_supported</span>
            </div>
          )}
        </div>

        {/* Main Content */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Left content */}
          <div className="lg:col-span-2 space-y-8">
            {/* Title and basic info */}
            <div>
              <h1
                className="text-4xl font-bold mb-4 text-zinc-900"
                style={{ fontFamily: "var(--font-headline)" }}
              >
                {lang === "ar" ? property.titleAr : property.title}
              </h1>

              <div className="flex items-center gap-2 mb-4">
                <span className="material-symbols-outlined text-lg">location_on</span>
                <span className="text-lg text-zinc-600 font-semibold">
                  {lang === "ar" ? property.locationAr : property.location}
                </span>
              </div>

              {/* Type badge and key details */}
              <div className="flex flex-wrap gap-3 items-center">
                <span className="bg-zinc-100 text-zinc-700 px-4 py-2 rounded-full font-semibold text-sm">
                  {property.type}
                </span>
                <div className="flex items-center gap-4 text-sm font-semibold text-zinc-600">
                  <span className="flex items-center gap-1">
                    <span className="material-symbols-outlined text-lg">bed</span>
                    {property.beds} {t("beds", "سرير")}
                  </span>
                  <span className="flex items-center gap-1">
                    <span className="material-symbols-outlined text-lg">bathtub</span>
                    {property.baths} {t("baths", "حمام")}
                  </span>
                  <span className="flex items-center gap-1">
                    <span className="material-symbols-outlined text-lg">square_foot</span>
                    {property.area} m²
                  </span>
                </div>
              </div>
            </div>

            {/* About this space */}
            <div className="border-t border-zinc-200 pt-8">
              <h2
                className="text-2xl font-bold mb-4 text-zinc-900"
                style={{ fontFamily: "var(--font-headline)" }}
              >
                {t("About this space", "حول هذا المكان")}
              </h2>
              <p className="text-zinc-600 leading-relaxed whitespace-pre-wrap">
                {lang === "ar" ? property.descriptionAr : property.description}
              </p>
            </div>

            {/* Amenities */}
            {property.amenities && property.amenities.length > 0 && (
              <div className="border-t border-zinc-200 pt-8">
                <h2
                  className="text-2xl font-bold mb-4 text-zinc-900"
                  style={{ fontFamily: "var(--font-headline)" }}
                >
                  {t("What this place offers", "ما يوفره هذا المكان")}
                </h2>
                <div className="flex flex-wrap gap-3">
                  {property.amenities.map((amenity, idx) => (
                    <span
                      key={idx}
                      className="bg-zinc-100 text-zinc-700 px-4 py-2 rounded-full font-semibold text-sm"
                    >
                      {amenity}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Right sidebar - Price card */}
          <div>
            <div className="bg-white border border-zinc-200 rounded-2xl shadow-sm p-6 sticky top-24">
              <div className="mb-6">
                <p className="text-sm text-zinc-500 mb-1">{t("Price", "السعر")}</p>
                <p className="text-4xl font-bold text-zinc-900" style={{ fontFamily: "var(--font-headline)" }}>
                  {property.priceLabel}
                </p>
                <p className="text-sm text-zinc-400 mt-1">{property.pricePeriod}</p>
              </div>

              <div className="space-y-3">
                <div className="flex justify-between text-sm">
                  <span className="text-zinc-600">{t("Property Type", "نوع العقار")}</span>
                  <span className="font-semibold text-zinc-900">{property.type}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-zinc-600">{t("Bedrooms", "غرف النوم")}</span>
                  <span className="font-semibold text-zinc-900">{property.beds}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-zinc-600">{t("Bathrooms", "الحمامات")}</span>
                  <span className="font-semibold text-zinc-900">{property.baths}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-zinc-600">{t("Area", "المساحة")}</span>
                  <span className="font-semibold text-zinc-900">{property.area} m²</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>

      {/* Delete Confirmation Modal */}
      {showDeleteModal && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-[100] flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl w-full max-w-sm overflow-hidden shadow-2xl">
            <div className="p-6 border-b border-zinc-200 flex justify-between items-center">
              <h3 className="text-2xl font-bold" style={{ fontFamily: "var(--font-headline)" }}>
                {t("Delete Listing", "حذف الإعلان")}
              </h3>
              <button
                onClick={() => setShowDeleteModal(false)}
                disabled={deleting}
                className="w-8 h-8 rounded-full hover:bg-zinc-100 flex items-center justify-center disabled:opacity-50"
              >
                <span className="material-symbols-outlined">close</span>
              </button>
            </div>
            <div className="p-8 text-center">
              <p className="text-lg text-zinc-600 mb-6 font-semibold">
                {t(
                  "Are you sure you want to delete this listing? This action cannot be undone.",
                  "هل أنت متأكد أنك تريد حذف هذا الإعلان؟ لا يمكن التراجع عن هذا الإجراء."
                )}
              </p>
              <div className="flex gap-3">
                <button
                  onClick={() => setShowDeleteModal(false)}
                  disabled={deleting}
                  className="flex-1 px-6 py-3 rounded-lg font-bold border border-zinc-300 text-zinc-700 hover:bg-zinc-50 transition-colors disabled:opacity-50"
                  style={{ fontFamily: "var(--font-headline)" }}
                >
                  {t("Cancel", "إلغاء")}
                </button>
                <button
                  onClick={handleDelete}
                  disabled={deleting}
                  className="flex-1 px-6 py-3 rounded-lg font-bold bg-red-600 hover:bg-red-700 text-white transition-colors disabled:opacity-50"
                  style={{ fontFamily: "var(--font-headline)" }}
                >
                  {deleting ? t("Deleting...", "جاري الحذف...") : t("Delete", "حذف")}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      <Footer />
    </div>
  );
}
