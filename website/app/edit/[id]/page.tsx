"use client";

import { useEffect, useRef, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import { useAppStore } from "@/store/useAppStore";

const TYPES = ["Apartment", "Independent House", "Chalet", "Studio", "Farm", "Villa"];

interface FormData {
  title: string;
  description: string;
  property_type: string;
  price_per_night: number;
  bedrooms: number;
  bathrooms: number;
  area_sqm: number;
  location_city: string;
  rent_type: string;
  image_url: string;
  max_guests: number;
}

export default function EditListingPage() {
  const params = useParams();
  const router = useRouter();
  const { user, lang } = useAppStore();
  const t = (en: string, ar: string) => (lang === "ar" ? ar : en);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const propertyId = params.id as string;
  const apiBase = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

  const [form, setForm] = useState<FormData>({
    title: "",
    description: "",
    property_type: "Apartment",
    price_per_night: 0,
    bedrooms: 1,
    bathrooms: 1,
    area_sqm: 0,
    location_city: "",
    rent_type: "monthly",
    image_url: "",
    max_guests: 1,
  });
  const [images, setImages] = useState<string[]>([]);
  const [loaded, setLoaded] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!user) {
      router.push("/login");
      return;
    }
  }, [user, router]);

  // Fetch property from API
  useEffect(() => {
    if (!user || !propertyId) return;
    const token = useAppStore.getState().token;
    if (!token) return;

    fetch(`${apiBase}/api/properties/${propertyId}`, {
      headers: { Authorization: `Bearer ${token}` },
    })
      .then((r) => r.json())
      .then((json) => {
        if (json.success && json.data) {
          const p = json.data;
          // Check ownership
          if (String(p.owner_id) !== String(user.id)) {
            router.push("/myown");
            return;
          }
          setForm({
            title: p.title || "",
            description: p.description || "",
            property_type: p.property_type || "Apartment",
            price_per_night: p.price_per_night || 0,
            bedrooms: p.bedrooms || 1,
            bathrooms: p.bathrooms || 1,
            area_sqm: p.area_sqm || 0,
            location_city: p.location_city || "",
            rent_type: p.rent_type || "monthly",
            image_url: p.image_url || "",
            max_guests: p.max_guests || 1,
          });
          // Load existing images
          const existingImages: string[] = [];
          if (p.image_url) {
            existingImages.push(
              p.image_url.startsWith("http") ? p.image_url : `${apiBase}${p.image_url}`
            );
          }
          if (Array.isArray(p.images)) {
            p.images.forEach((img: string) => {
              const url = img.startsWith("http") ? img : `${apiBase}${img}`;
              if (!existingImages.includes(url)) existingImages.push(url);
            });
          }
          setImages(existingImages);
          setLoaded(true);
        } else {
          router.push("/myown");
        }
      })
      .catch(() => {
        router.push("/myown");
      });
  }, [user, propertyId, apiBase, router]);

  function handleImageUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const files = Array.from(e.target.files ?? []);
    if (images.length + files.length > 10) {
      alert(t("Maximum 10 images allowed.", "الحد الأقصى هو 10 صور."));
      return;
    }
    const token = useAppStore.getState().token;

    files.forEach(async (file) => {
      if (file.size > 5 * 1024 * 1024) {
        alert(t("Image size must be less than 5MB.", "يجب أن يكون حجم الصورة أقل من 5 ميجابايت."));
        return;
      }
      const formData = new FormData();
      formData.append("image", file);
      try {
        const res = await fetch(`${apiBase}/api/upload`, {
          method: "POST",
          headers: token ? { Authorization: `Bearer ${token}` } : {},
          body: formData,
        });
        if (res.ok) {
          const json = await res.json();
          if (json.success) {
            setImages((prev) => [...prev, `${apiBase}${json.data.url}`]);
            return;
          }
        }
      } catch {}
      // Fallback: local base64
      const reader = new FileReader();
      reader.onload = (ev) => {
        setImages((prev) => [...prev, ev.target?.result as string]);
      };
      reader.readAsDataURL(file);
    });
  }

  function removeImage(i: number) {
    setImages((prev) => prev.filter((_, idx) => idx !== i));
  }

  async function saveChanges() {
    if (!form.title.trim() || !form.location_city.trim()) {
      setError(t("Please fill in title and location.", "يرجى ملء العنوان والموقع."));
      return;
    }
    setError("");
    setSaving(true);
    try {
      const token = useAppStore.getState().token;
      const res = await fetch(`${apiBase}/api/properties/${propertyId}`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        body: JSON.stringify({
          title: form.title,
          description: form.description,
          property_type: form.property_type,
          price_per_night: form.price_per_night,
          max_guests: form.max_guests,
          bedrooms: form.bedrooms,
          location_city: form.location_city,
          image_url: form.image_url || undefined,
        }),
      });
      const json = await res.json();
      if (json.success) {
        router.push(`/details/${propertyId}`);
      } else {
        setError(json.error || t("Failed to save changes.", "فشل حفظ التغييرات."));
        setSaving(false);
      }
    } catch {
      setError(t("Unable to connect to server.", "تعذر الاتصال بالخادم."));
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
          <div className="flex items-center gap-3">
            <button
              onClick={() => router.back()}
              className="flex items-center justify-center w-10 h-10 text-sm font-semibold border border-zinc-200 hover:border-zinc-800 rounded-full transition"
              title={t("Back", "رجوع")}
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

        {error && (
          <div className="bg-red-50 text-red-700 text-sm px-4 py-3 rounded-xl mb-4 border border-red-200">
            {error}
          </div>
        )}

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
              value={form.location_city}
              onChange={(e) => setForm((f) => ({ ...f, location_city: e.target.value }))}
              className="w-full border border-zinc-300 rounded-lg p-2.5 text-sm focus:ring-2 focus:ring-[#FF385C] focus:border-[#FF385C] outline-none"
              placeholder={t("e.g., Amman, Jordan", "مثال: عمّان، الأردن")}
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
                  onClick={() => setForm((f) => ({ ...f, property_type: type }))}
                  className={`p-2.5 rounded-lg border-2 font-semibold text-xs transition-all ${
                    form.property_type === type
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
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <div>
                <label className="block text-xs font-semibold text-zinc-700 mb-1.5">
                  {t("Bedrooms", "غرف النوم")}
                </label>
                <input
                  type="number"
                  value={form.bedrooms}
                  onChange={(e) => setForm((f) => ({ ...f, bedrooms: Math.max(0, parseInt(e.target.value) || 0) }))}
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
                  value={form.bathrooms}
                  onChange={(e) => setForm((f) => ({ ...f, bathrooms: Math.max(0, parseInt(e.target.value) || 0) }))}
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
                  value={form.area_sqm}
                  onChange={(e) => setForm((f) => ({ ...f, area_sqm: Math.max(0, parseInt(e.target.value) || 0) }))}
                  min={0}
                  className="w-full border border-zinc-300 rounded-lg p-2 text-sm focus:ring-2 focus:ring-[#FF385C] focus:border-[#FF385C] outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-zinc-700 mb-1.5">
                  {t("Max Guests", "أقصى عدد ضيوف")}
                </label>
                <input
                  type="number"
                  value={form.max_guests}
                  onChange={(e) => setForm((f) => ({ ...f, max_guests: Math.max(1, parseInt(e.target.value) || 1) }))}
                  min={1}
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
                  value={form.price_per_night}
                  onChange={(e) => setForm((f) => ({ ...f, price_per_night: Math.max(0, parseInt(e.target.value) || 0) }))}
                  min={0}
                  className="w-full border border-zinc-300 rounded-lg p-2 text-sm focus:ring-2 focus:ring-[#FF385C] focus:border-[#FF385C] outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-zinc-700 mb-1.5">
                  {t("Rent Type", "نوع الإيجار")}
                </label>
                <select
                  value={form.rent_type}
                  onChange={(e) => setForm((f) => ({ ...f, rent_type: e.target.value }))}
                  className="w-full border border-zinc-300 rounded-lg p-2 text-sm focus:ring-2 focus:ring-[#FF385C] focus:border-[#FF385C] outline-none"
                >
                  <option value="daily">{t("Daily", "يومي")}</option>
                  <option value="monthly">{t("Monthly", "شهري")}</option>
                  <option value="yearly">{t("Yearly", "سنوي")}</option>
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
              {saving ? t("Saving...", "جاري الحفظ...") : t("Save Changes", "حفظ التغييرات")}
            </button>
            <button
              onClick={() => router.back()}
              className="w-full sm:w-auto text-zinc-500 hover:text-zinc-700 font-semibold p-1.5 text-xs underline transition-colors text-center"
            >
              {t("Cancel", "إلغاء")}
            </button>
          </div>
        </div>
      </main>
    </div>
  );
}
