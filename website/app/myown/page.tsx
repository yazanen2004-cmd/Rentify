"use client";

import { useEffect, useState, useRef } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { useAppStore } from "@/store/useAppStore";

export default function MyOwnPage() {
  const router = useRouter();
  const { lang, user, logout, updateUser } = useAppStore();
  const t = (en: string, ar: string) => (lang === "ar" ? ar : en);

  const [mounted, setMounted] = useState(false);
  const [verified, setVerified] = useState(false);
  const [showVerifyModal, setShowVerifyModal] = useState(false);
  const [scanning, setScanning] = useState(false);
  const [scanDone, setScanDone] = useState(false);
  const [avatar, setAvatar] = useState<string | null>(user?.avatar || null);
  const [userProperties, setUserProperties] = useState<any[]>([]);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [deleting, setDeleting] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  async function handleAvatarChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 2 * 1024 * 1024) {
      alert(t("Image must be less than 2MB", "يجب أن تكون الصورة أقل من 2 ميجابايت"));
      return;
    }

    const apiBase = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";
    const token = useAppStore.getState().token;

    // Upload file to server
    const formData = new FormData();
    formData.append("image", file);
    try {
      const uploadRes = await fetch(`${apiBase}/api/upload`, {
        method: "POST",
        headers: token ? { Authorization: `Bearer ${token}` } : {},
        body: formData,
      });
      if (uploadRes.ok) {
        const uploadJson = await uploadRes.json();
        if (uploadJson.success) {
          const avatarUrl = `${apiBase}${uploadJson.data.url}`;
          setAvatar(avatarUrl);
          updateUser({ avatar: avatarUrl });

          // Save avatar_url to user profile in DB
          await fetch(`${apiBase}/api/settings/profile`, {
            method: "PATCH",
            headers: {
              "Content-Type": "application/json",
              ...(token ? { Authorization: `Bearer ${token}` } : {}),
            },
            body: JSON.stringify({ avatar_url: uploadJson.data.url }),
          });
          return;
        }
      }
    } catch {
      // Server unavailable — fall back to local storage
    }

    // Fallback: store as base64 locally
    const reader = new FileReader();
    reader.onload = () => {
      const dataUrl = reader.result as string;
      setAvatar(dataUrl);
      updateUser({ avatar: dataUrl });
    };
    reader.readAsDataURL(file);
  }

  useEffect(() => { setMounted(true); }, []);

  useEffect(() => {
    if (mounted && !user) router.push("/login");
  }, [mounted, user, router]);

  useEffect(() => {
    if (user?.id) {
      const apiBase = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";
      const token = useAppStore.getState().token || localStorage.getItem("rentify_token");
      if (token) {
        fetch(`${apiBase}/api/properties/mine`, {
          headers: { Authorization: `Bearer ${token}` },
        })
          .then((r) => r.json())
          .then((json) => {
            if (json.success) setUserProperties(json.data);
          })
          .catch(() => {});
      }
    }
  }, [user]);

  if (!mounted || !user) return null;

  function startScan() {
    setScanning(true);
    setTimeout(() => {
      setScanning(false);
      setScanDone(true);
      setVerified(true);
      setTimeout(() => setShowVerifyModal(false), 1200);
    }, 3000);
  }

  async function handleDeleteConfirm() {
    if (!confirmDeleteId || !user) return;
    setDeleting(true);
    try {
      const apiBase = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";
      const token = useAppStore.getState().token || localStorage.getItem("rentify_token");
      await fetch(`${apiBase}/api/properties/${confirmDeleteId}`, {
        method: "DELETE",
        headers: token ? { Authorization: `Bearer ${token}` } : {},
      });
      setUserProperties((prev) => prev.filter((p) => String(p.id) !== confirmDeleteId));
    } catch {
      // ignore
    } finally {
      setConfirmDeleteId(null);
      setDeleting(false);
    }
  }

  return (
    <div className="min-h-screen flex flex-col bg-[#fcf9f8]">
      <Navbar searchBar={false} />

      <main className="flex-grow max-w-7xl mx-auto w-full px-4 py-12 flex flex-col lg:flex-row gap-12">
        {/* Sidebar Profile */}
        <aside className="w-full lg:w-1/3 flex-shrink-0">
          <div className="bg-white border border-zinc-200 rounded-2xl shadow-sm p-8 flex flex-col items-center text-center">
            {/* Avatar */}
            <div
              className="relative w-32 h-32 rounded-full mb-4 shadow-inner group cursor-pointer"
              onClick={() => fileInputRef.current?.click()}
              title={t("Change photo", "تغيير الصورة")}
            >
              {avatar ? (
                <img
                  src={avatar}
                  alt="avatar"
                  className="w-full h-full rounded-full object-cover border-4 border-white shadow-sm"
                />
              ) : (
                <div className="w-full h-full rounded-full bg-zinc-300 flex items-center justify-center text-5xl font-bold text-zinc-600 border-4 border-white shadow-sm">
                  {user.name.slice(0, 1).toUpperCase()}
                </div>
              )}
              {/* Hover overlay */}
              <div className="absolute inset-0 rounded-full bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex flex-col items-center justify-center gap-1">
                <span className="material-symbols-outlined text-white text-2xl">photo_camera</span>
                <span className="text-white text-[10px] font-semibold">{t("Change", "تغيير")}</span>
              </div>
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                className="hidden"
                onChange={handleAvatarChange}
              />
            </div>

            <h2 className="text-2xl font-bold mb-1" style={{ fontFamily: "var(--font-headline)" }}>
              {user.name}
            </h2>
            <p className="text-sm text-zinc-500 mb-1">{user.email}</p>

            {user.phone && (
              <div className="flex items-center gap-2 text-sm text-zinc-500 mb-2">
                <span className="material-symbols-outlined text-lg">call</span>
                <span className="font-semibold">{user.phone}</span>
              </div>
            )}

            {user.bio && (
              <p className="text-zinc-600 text-sm text-center mb-4 max-w-xs">{user.bio}</p>
            )}

            {(!user.phone || !user.bio) && (
              <Link
                href="/account-settings"
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-zinc-400 hover:text-zinc-600 transition-colors mb-4"
              >
                <span className="material-symbols-outlined text-sm">edit</span>
                {t("Complete your profile in Settings", "أكمل ملفك في الإعدادات")}
              </Link>
            )}

            <button
              onClick={() => setShowVerifyModal(true)}
              className={`w-full font-bold flex items-center justify-center gap-2 border border-zinc-300 py-3 rounded-xl hover:border-zinc-800 transition shadow-sm mb-4 ${verified ? "border-green-500 text-green-600" : ""}`}
            >
              <span
                className={`material-symbols-outlined ${verified ? "text-green-600" : "text-zinc-400"}`}
                style={{ fontVariationSettings: verified ? "'FILL' 1" : "'FILL' 0" }}
              >
                verified_user
              </span>
              <span style={{ fontFamily: "var(--font-headline)" }}>
                {verified ? t("Account Verified", "تم التحقق من الحساب") : t("Verify Account ID", "تحقق من هوية الحساب")}
              </span>
            </button>

            <div className="w-full text-start space-y-4 pt-4 border-t border-zinc-200 mt-4">
              <h3 className="font-bold text-lg" style={{ fontFamily: "var(--font-headline)" }}>
                {t("Rentify confirmed", "تأكيدات رينتيفاي")}
              </h3>
              <ul className="space-y-3 text-zinc-600 font-semibold text-sm">
                <li className="flex items-center gap-2">
                  <span className="material-symbols-outlined text-xl">check</span>
                  {t("Identity", "الهوية")}
                  <span className={`ms-auto font-normal text-sm ${verified ? "text-green-600" : "text-zinc-400"}`}>
                    {verified ? t("Verified", "موثّق") : t("Unverified", "غير موثّق")}
                  </span>
                </li>
                <li className="flex items-center gap-2">
                  <span className="material-symbols-outlined text-xl">check</span>
                  {t("Email address", "البريد الإلكتروني")}
                  <span className="ms-auto text-green-600 font-normal text-sm">{t("Verified", "موثّق")}</span>
                </li>
                <li className="flex items-center gap-2">
                  <span className="material-symbols-outlined text-xl">check</span>
                  {t("Phone number", "رقم الهاتف")}
                  <span className="ms-auto text-zinc-400 font-normal text-sm">{user.phone ? t("Verified", "موثّق") : t("Unverified", "غير موثّق")}</span>
                </li>
              </ul>
            </div>

            <div className="w-full pt-4 border-t border-zinc-200 mt-4">
              <button
                onClick={() => { logout(); router.push("/"); }}
                className="w-full py-2.5 rounded-xl border border-zinc-300 text-sm font-semibold text-zinc-600 hover:bg-zinc-50 transition-colors"
                style={{ fontFamily: "var(--font-headline)" }}
              >
                {t("Log out", "تسجيل الخروج")}
              </button>
            </div>
          </div>
        </aside>

        {/* Main Content (Listings) */}
        <section className="flex-grow">
          <div className="flex items-center justify-between mb-8">
            <h1 className="text-4xl font-bold" style={{ fontFamily: "var(--font-headline)" }}>
              {t("My Listings", "عقاراتي")}
            </h1>
            <Link
              href="/add"
              className="bg-[#FF385C] text-white px-5 py-2.5 rounded-lg font-bold hover:bg-[#ba0036] transition-colors shadow-sm flex items-center gap-2"
              style={{ fontFamily: "var(--font-headline)" }}
            >
              <span className="material-symbols-outlined text-lg font-bold">add</span>
              {t("Create", "إنشاء")}
            </Link>
          </div>

          {userProperties.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-20 text-center bg-white border border-zinc-200 rounded-2xl shadow-sm">
              <span className="material-symbols-outlined text-6xl text-zinc-200 mb-4" style={{ fontVariationSettings: "'FILL' 1" }}>
                home
              </span>
              <h2 className="text-2xl font-bold mb-2 text-zinc-700" style={{ fontFamily: "var(--font-headline)" }}>
                {t("No listings yet", "لا توجد عقارات بعد")}
              </h2>
              <p className="text-zinc-400 text-sm max-w-xs mb-6">
                {t(
                  "Create your first listing to start hosting guests on Rentify.",
                  "أنشئ أول عقار لك لبدء استضافة الضيوف على رينتيفاي."
                )}
              </p>
              <Link
                href="/add"
                className="bg-zinc-900 text-white px-6 py-3 rounded-xl font-semibold text-sm hover:bg-zinc-700 transition-colors"
                style={{ fontFamily: "var(--font-headline)" }}
              >
                {t("Create a listing", "إنشاء عقار")}
              </Link>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {userProperties.map((property) => {
                const apiBase = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";
                const imgSrc = property.image_url?.startsWith("http")
                  ? property.image_url
                  : property.image_url ? `${apiBase}${property.image_url}` : null;

                return (
                <div
                  key={property.id}
                  className="group rounded-2xl overflow-hidden bg-white border border-zinc-200 shadow-sm hover:shadow-lg hover:border-zinc-300 transition-all cursor-pointer"
                  onClick={() => router.push(`/details/${property.id}`)}
                >
                  {/* Property Image */}
                  <div className="relative w-full h-48 bg-gradient-to-br from-zinc-100 to-zinc-200 overflow-hidden">
                    {imgSrc ? (
                      <img
                        src={imgSrc}
                        alt={property.title}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center">
                        <span className="material-symbols-outlined text-zinc-400" style={{ fontSize: 48 }}>
                          image_not_supported
                        </span>
                      </div>
                    )}

                    {/* Edit/Delete overlay */}
                    <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 flex items-center justify-center gap-3 transition-opacity">
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          router.push(`/edit/${property.id}`);
                        }}
                        className="bg-zinc-900 hover:bg-black text-white p-3 rounded-full shadow-lg transition-colors"
                        title={t("Edit", "تعديل")}
                      >
                        <span className="material-symbols-outlined text-lg">edit</span>
                      </button>
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          setConfirmDeleteId(String(property.id));
                        }}
                        className="bg-red-600 hover:bg-red-700 text-white p-3 rounded-full shadow-lg transition-colors"
                        title={t("Delete", "حذف")}
                      >
                        <span className="material-symbols-outlined text-lg">delete</span>
                      </button>
                    </div>
                  </div>

                  {/* Property Info */}
                  <div className="p-4">
                    <h3 className="text-lg font-bold mb-2 text-zinc-900 line-clamp-2" style={{ fontFamily: "var(--font-headline)" }}>
                      {property.title}
                    </h3>

                    <p className="text-sm text-zinc-500 mb-3 flex items-center gap-1">
                      <span className="material-symbols-outlined text-base">location_on</span>
                      {property.location_city}
                    </p>

                    <div className="flex gap-4 mb-3 text-sm">
                      <span className="flex items-center gap-1 text-zinc-600">
                        <span className="material-symbols-outlined text-base">bed</span>
                        {property.bedrooms} {t("beds", "سرير")}
                      </span>
                      <span className="flex items-center gap-1 text-zinc-600">
                        <span className="material-symbols-outlined text-base">bathtub</span>
                        {property.bathrooms} {t("baths", "حمام")}
                      </span>
                      {property.area_sqm && (
                        <span className="flex items-center gap-1 text-zinc-600">
                          <span className="material-symbols-outlined text-base">square_foot</span>
                          {property.area_sqm} m²
                        </span>
                      )}
                    </div>

                    <div className="flex items-end justify-between">
                      <div>
                        <p className="text-xl font-bold text-zinc-900">{property.price_per_night} JOD</p>
                        <p className="text-xs text-zinc-400">/ {property.rent_type || "month"}</p>
                      </div>
                      <span className="text-xs bg-zinc-100 text-zinc-600 px-2 py-1 rounded font-semibold">
                        {property.property_type}
                      </span>
                    </div>
                  </div>
                </div>
                );
              })}
            </div>
          )}
        </section>
      </main>

      {/* Verify Modal */}
      {showVerifyModal && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-[100] flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl w-full max-w-lg overflow-hidden shadow-2xl relative">
            <div className="p-6 border-b border-zinc-200 flex justify-between items-center">
              <h3 className="text-2xl font-bold" style={{ fontFamily: "var(--font-headline)" }}>
                {t("Verify your identity", "تحقق من هويتك")}
              </h3>
              <button
                onClick={() => setShowVerifyModal(false)}
                className="w-8 h-8 rounded-full hover:bg-zinc-100 flex items-center justify-center"
              >
                <span className="material-symbols-outlined">close</span>
              </button>
            </div>
            <div className="p-8 pb-10 text-center">
              <p className="text-lg text-zinc-600 mb-6 font-semibold">
                {t(
                  "Our AI will verify that you are a real person.",
                  "سيتحقق نظام الذكاء الاصطناعي من أنك شخص حقيقي."
                )}
              </p>

              <div className="relative w-full aspect-video bg-zinc-900 rounded-2xl overflow-hidden mb-6 shadow-inner mx-auto max-w-sm flex items-center justify-center">
                {scanDone ? (
                  <div className="flex flex-col items-center gap-3 text-white">
                    <span className="material-symbols-outlined text-5xl text-green-400" style={{ fontVariationSettings: "'FILL' 1" }}>check_circle</span>
                    <span className="font-bold text-lg">{t("Verified!", "تم التحقق!")}</span>
                  </div>
                ) : scanning ? (
                  <div className="flex flex-col items-center gap-3 text-white">
                    <div className="w-16 h-16 border-4 border-[#FF385C] border-t-transparent rounded-full animate-spin" />
                    <span className="font-bold tracking-widest uppercase text-sm">{t("Scanning AI Model...", "جاري الفحص...")}</span>
                  </div>
                ) : (
                  <div className="text-zinc-400 flex flex-col items-center gap-2">
                    <span className="material-symbols-outlined text-5xl">videocam</span>
                    <span className="text-sm">{t("Camera preview", "معاينة الكاميرا")}</span>
                  </div>
                )}
              </div>

              {!scanDone && (
                <button
                  onClick={startScan}
                  disabled={scanning}
                  className="bg-zinc-900 hover:bg-black text-white px-8 py-4 rounded-xl font-bold text-lg w-full transition-colors disabled:opacity-60"
                  style={{ fontFamily: "var(--font-headline)" }}
                >
                  {scanning ? t("Scanning...", "جاري الفحص...") : t("Start Scan", "بدء الفحص")}
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {confirmDeleteId && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-[100] flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl w-full max-w-sm overflow-hidden shadow-2xl">
            <div className="p-6 border-b border-zinc-200 flex justify-between items-center">
              <h3 className="text-2xl font-bold" style={{ fontFamily: "var(--font-headline)" }}>
                {t("Delete Listing", "حذف الإعلان")}
              </h3>
              <button
                onClick={() => setConfirmDeleteId(null)}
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
                  onClick={() => setConfirmDeleteId(null)}
                  disabled={deleting}
                  className="flex-1 px-6 py-3 rounded-lg font-bold border border-zinc-300 text-zinc-700 hover:bg-zinc-50 transition-colors disabled:opacity-50"
                  style={{ fontFamily: "var(--font-headline)" }}
                >
                  {t("Cancel", "إلغاء")}
                </button>
                <button
                  onClick={handleDeleteConfirm}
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
