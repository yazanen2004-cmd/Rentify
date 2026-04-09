"use client";

import { useEffect, useRef, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import { useAppStore, type UserProperty } from "@/store/useAppStore";

const TYPES = ["Apartment", "Independent House", "Chalet", "Studio", "Farm", "Villa"];
const PERIODS = ["/ month", "/ night", "/ day", "/ year"];
const PERIODS_AR = ["/ شهر", "/ ليلة", "/ يوم", "/ سنة"];

interface FormData {
  title: string;
  titleAr: string;
  type: string;
  location: string;
  locationAr: string;
  beds: number;
  baths: number;
  area: number;
  priceNum: number;
  pricePeriod: string;
  description: string;
  descriptionAr: string;
  amenities: string[];
}

export default function EditListingPage() {
  const params = useParams();
  const router = useRouter();
  const { user, lang, userProperties, updateUserProperty } = useAppStore();
  const t = (en: string, ar: string) => (lang === "ar" ? ar : en);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const propertyId = params.id as string;

  const [form, setForm] = useState<FormData>({
    title: "",
    titleAr: "",
    type: "Apartment",
    location: "",
    locationAr: "",
    beds: 1,
    baths: 1,
    area: 0,
    priceNum: 0,
    pricePeriod: "/ month",
    description: "",
    descriptionAr: "",
    amenities: [],
  });
  const [images, setImages] = useState<string[]>([]);
  const [loaded, setLoaded] = useState(false);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!user) {
      router.push("/login");
      return;
    }
  }, [user, router]);

  useEffect(() => {
    if (user && propertyId) {
      const property = userProperties.find((p) => p.id === propertyId && p.userId === user.id);
      if (!property) {
        router.push("/myown");
        return;
      }

      setForm({
        title: property.title,
        titleAr: property.titleAr,
        type: property.type,
        location: property.location,
        locationAr: property.locationAr,
        beds: property.beds,
        baths: property.baths,
        area: property.area,
        priceNum: property.priceNum,
        pricePeriod: property.pricePeriod,
        description: property.description,
        descriptionAr: property.descriptionAr,
        amenities: property.amenities || [],
      });
      setImages(property.images || []);
      setLoaded(true);
    }
  }, [user, propertyId, userProperties, router]);

  function handleImageUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const files = Array.from(e.target.files ?? []);
    files.forEach((file) => {
      if (images.length + files.length > 10) {
        alert(t("Maximum 10 images allowed.", "الحد الأقصى هو 10 صور."));
        return;
      }
      const reader = new FileReader();
      reader.onload = (ev) => {
        const result = ev.target?.result as string;
        if (result.length > 5 * 1024 * 1024) {
          alert(t("Image size must be less than 5MB.", "يجب أن تكون حجم الصورة أقل من 5 ميجابايت."));
          return;
        }
        setImages((prev) => [...prev, result]);
      };
      reader.readAsDataURL(file);
    });
  }

  function removeImage(i: number) {
    setImages((prev) => prev.filter((_, idx) => idx !== i));
  }

  function addAmenity(amenity: string) {
    if (amenity && !form.amenities.includes(amenity)) {
      setForm((f) => ({
        ...f,
        amenities: [...f.amenities, amenity],
      }));
    }
  }

  function removeAmenity(i: number) {
    setForm((f) => ({
      ...f,
      amenities: f.amenities.filter((_, idx) => idx !== i),
    }));
  }

  async function saveChanges() {
    if (images.length < 1) {
      alert(t("Please provide at least one photo.", "يرجى توفير صورة واحدة على الأقل."));
      return;
    }
    if (!form.title.trim() || !form.location.trim()) {
      alert(t("Please fill in all required fields.", "يرجى ملء جميع الحقول المطلوبة."));
      return;
    }

    setSaving(true);
    try {
      const priceLabel = `${form.priceNum} JOD`;
      updateUserProperty(propertyId, user!.id ?? "", {
        ...form,
        priceLabel,
        img: images[0],
        images,
      });

      setTimeout(() => {
        router.push(`/listings/${propertyId}`);
      }, 300);
    } catch (error) {
      console.error(error);
      alert(t("Failed to save changes.", "فشل حفظ التغييرات."));
      setSaving(false);
    }
  }

  if (!loaded) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#fcf9f8]">
        <div className="w-8 h-8 border-4 border-[#ba0036] border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-[#fcf9f8]">
      {/* Header */}
      <header className="bg-white border-b border-zinc-200 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 h-16 flex items-center gap-4">
          {/* Left Group: Back Button + Logo */}
          <div className="flex items-center gap-3">
            <button
              onClick={() => router.push(`/listings/${propertyId}`)}
              className="flex items-center justify-center w-10 h-10 text-sm font-semibold border border-zinc-200 hover:border-zinc-800 rounded-full transition"
              title={t("Back to Listing", "العودة للإعلان")}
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
        </div>
      </header>

      <main className="flex-1 max-w-4xl mx-auto w-full px-4 py-6 md:py-8">
        <h1
          className="text-2xl md:text-3xl font-bold mb-6"
          style={{ fontFamily: "var(--font-headline)" }}
        >
          {t("Edit Listing", "تعديل الإعلان")}
        </h1>

        <div className="bg-white border border-zinc-200 rounded-2xl shadow-sm p-4 md:p-6 space-y-6">
          {/* Title */}
          <div className="border-b border-zinc-100 pb-4">
            <label className="block text-sm font-bold mb-2 text-zinc-800" style={{ fontFamily: "var(--font-headline)" }}>
              {t("Title", "العنوان")}
            </label>
            <input
              type="text"
              value={form.title}
              onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))}
              className="w-full border border-zinc-300 rounded-lg p-2.5 text-sm focus:ring-2 focus:ring-[#FF385C] focus:border-[#FF385C] outline-none"
              placeholder={t("Property title", "عنوان العقار")}
            />
          </div>

          {/* Location */}
          <div className="border-b border-zinc-100 pb-4">
            <label className="block text-sm font-bold mb-2 text-zinc-800" style={{ fontFamily: "var(--font-headline)" }}>
              {t("Location", "الموقع")}
            </label>
            <input
              type="text"
              value={form.location}
              onChange={(e) => setForm((f) => ({ ...f, location: e.target.value }))}
              className="w-full border border-zinc-300 rounded-lg p-2.5 text-sm focus:ring-2 focus:ring-[#FF385C] focus:border-[#FF385C] outline-none"
              placeholder={t("e.g., Amman, Abdoun", "مثال: عمّان، عبدون")}
            />
          </div>

          {/* Property Type */}
          <div className="border-b border-zinc-100 pb-4">
            <label className="block text-sm font-bold mb-3 text-zinc-800" style={{ fontFamily: "var(--font-headline)" }}>
              {t("Property Type", "نوع العقار")}
            </label>
            <div className="grid grid-cols-2 md:grid-cols-3 gap-2">
              {TYPES.map((type) => (
                <button
                  key={type}
                  onClick={() => setForm((f) => ({ ...f, type }))}
                  className={`p-2.5 rounded-lg border-2 font-semibold text-xs transition-all ${
                    form.type === type
                      ? "border-[#ba0036] bg-red-50 text-[#ba0036]"
                      : "border-zinc-300 text-zinc-700 hover:border-zinc-400"
                  }`}
                  style={{ fontFamily: "var(--font-headline)" }}
                >
                  {type}
                </button>
              ))}
            </div>
          </div>

          {/* Beds, Baths, Area */}
          <div className="border-b border-zinc-100 pb-4">
            <h3 className="text-sm font-bold mb-3 text-zinc-800" style={{ fontFamily: "var(--font-headline)" }}>
              {t("Property Details", "تفاصيل العقار")}
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-semibold text-zinc-700 mb-1.5">
                  {t("Bedrooms", "غرف النوم")}
                </label>
                <input
                  type="number"
                  value={form.beds}
                  onChange={(e) => setForm((f) => ({ ...f, beds: Math.max(0, parseInt(e.target.value) || 0) }))}
                  min={0}
                  className="w-full border border-zinc-300 rounded-lg p-2 text-sm focus:ring-2 focus:ring-[#FF385C] focus:border-[#FF385C] outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-zinc-700 mb-1.5">
                  {t("Bathrooms", "الحمامات")}
                </label>
                <input
                  type="number"
                  value={form.baths}
                  onChange={(e) => setForm((f) => ({ ...f, baths: Math.max(0, parseInt(e.target.value) || 0) }))}
                  min={0}
                  className="w-full border border-zinc-300 rounded-lg p-2 text-sm focus:ring-2 focus:ring-[#FF385C] focus:border-[#FF385C] outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-zinc-700 mb-1.5">
                  {t("Area (m²)", "المساحة (م²)")}
                </label>
                <input
                  type="number"
                  value={form.area}
                  onChange={(e) => setForm((f) => ({ ...f, area: Math.max(0, parseInt(e.target.value) || 0) }))}
                  min={0}
                  className="w-full border border-zinc-300 rounded-lg p-2 text-sm focus:ring-2 focus:ring-[#FF385C] focus:border-[#FF385C] outline-none"
                />
              </div>
            </div>
          </div>

          {/* Price */}
          <div className="border-b border-zinc-100 pb-4">
            <h3 className="text-sm font-bold mb-3 text-zinc-800" style={{ fontFamily: "var(--font-headline)" }}>
              {t("Pricing", "التسعير")}
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-zinc-700 mb-1.5">
                  {t("Price (JOD)", "السعر (دينار)")}
                </label>
                <input
                  type="number"
                  value={form.priceNum}
                  onChange={(e) => setForm((f) => ({ ...f, priceNum: Math.max(0, parseInt(e.target.value) || 0) }))}
                  min={0}
                  className="w-full border border-zinc-300 rounded-lg p-2 text-sm focus:ring-2 focus:ring-[#FF385C] focus:border-[#FF385C] outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-zinc-700 mb-1.5">
                  {t("Period", "الفترة")}
                </label>
                <select
                  value={form.pricePeriod}
                  onChange={(e) => setForm((f) => ({ ...f, pricePeriod: e.target.value }))}
                  className="w-full border border-zinc-300 rounded-lg p-2 text-sm focus:ring-2 focus:ring-[#FF385C] focus:border-[#FF385C] outline-none"
                >
                  {(lang === "ar" ? PERIODS_AR : PERIODS).map((period) => (
                    <option key={period} value={period}>
                      {period}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </div>

          {/* Description */}
          <div className="border-b border-zinc-100 pb-4">
            <h3 className="text-sm font-bold mb-2 text-zinc-800" style={{ fontFamily: "var(--font-headline)" }}>
              {t("Description", "الوصف")}
            </h3>
            <textarea
              rows={4}
              value={form.description}
              onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))}
              className="w-full border border-zinc-300 rounded-lg p-2.5 text-sm focus:ring-2 focus:ring-[#FF385C] focus:border-[#FF385C] outline-none resize-none"
              placeholder={t("Describe your property...", "صف عقارك...")}
            />
          </div>

          {/* Photos */}
          <div className="border-b border-zinc-100 pb-4">
            <div className="flex justify-between items-center mb-3">
              <h3 className="text-sm font-bold text-zinc-800" style={{ fontFamily: "var(--font-headline)" }}>
                {t("Photos", "الصور")}
              </h3>
              <button
                onClick={() => fileInputRef.current?.click()}
                className="bg-zinc-100 hover:bg-zinc-200 font-semibold px-3 py-1.5 rounded-lg text-xs flex items-center gap-1.5 transition-colors"
              >
                <span className="material-symbols-outlined text-sm">add_photo_alternate</span>
                {t("Upload", "تحميل")}
              </button>
              <input
                ref={fileInputRef}
                type="file"
                multiple
                accept="image/*"
                className="hidden"
                onChange={handleImageUpload}
              />
            </div>

            {images.length === 0 ? (
              <div className="py-8 text-center text-zinc-400 bg-zinc-50 border border-dashed border-zinc-300 rounded-lg text-xs">
                {t("No photos added yet.", "لم تتم إضافة صور بعد.")}
              </div>
            ) : (
              <div className="grid grid-cols-3 md:grid-cols-5 gap-2">
                {images.map((src, i) => (
                  <div
                    key={i}
                    className="relative group aspect-square rounded-lg overflow-hidden bg-zinc-100 shadow-sm border border-zinc-200"
                  >
                    <img src={src} alt="" className="w-full h-full object-cover" />
                    {i === 0 && (
                      <div className="absolute top-1 left-1 bg-zinc-900 text-white text-[10px] font-bold px-1.5 py-0.5 rounded">
                        {t("Primary", "الأساسية")}
                      </div>
                    )}
                    <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 flex items-center justify-center transition-opacity">
                      <button
                        onClick={() => removeImage(i)}
                        className="bg-red-500 hover:bg-red-600 text-white p-1.5 rounded-full shadow-lg"
                      >
                        <span className="material-symbols-outlined font-bold text-base">delete</span>
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Actions */}
          <div className="pt-4 border-t border-zinc-100 flex flex-col sm:flex-row justify-between items-center gap-3">
            <button
              onClick={saveChanges}
              disabled={saving}
              className="w-full sm:w-auto px-8 bg-[#FF385C] hover:bg-[#ba0036] text-white font-bold py-2.5 rounded-lg text-sm transition-colors disabled:opacity-50"
              style={{ fontFamily: "var(--font-headline)" }}
            >
              {saving ? t("Saving...", "جاري...") : t("Save", "حفظ")}
            </button>
            <Link
              href={`/listings/${propertyId}`}
              className="w-full sm:w-auto text-zinc-500 hover:text-zinc-700 font-semibold p-1.5 text-xs underline transition-colors text-center"
            >
              {t("Cancel", "إلغاء")}
            </Link>
          </div>
        </div>
      </main>
    </div>
  );
}
