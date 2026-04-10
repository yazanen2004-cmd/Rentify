"use client";

import { useEffect, useState, useRef, useCallback } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import Cropper from "react-easy-crop";
import type { Area } from "react-easy-crop";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { useAppStore } from "@/store/useAppStore";

export default function MyOwnPage() {
  const router = useRouter();
  const { lang, user, updateUser } = useAppStore();
  const t = (en: string, ar: string) => (lang === "ar" ? ar : en);

  const [mounted, setMounted] = useState(false);
  const [verified, setVerified] = useState(false);
  const [showVerifyModal, setShowVerifyModal] = useState(false);
  const [verifyStep, setVerifyStep] = useState(0); // 0=photo check, 1=id entry, 2=doc upload, 3=submitting/done
  const [idType, setIdType] = useState<"national_id" | "passport" | "other">("national_id");
  const [idNumber, setIdNumber] = useState("");
  const [idError, setIdError] = useState("");
  const [docImage, setDocImage] = useState<string | null>(null);
  const [docFile, setDocFile] = useState<File | null>(null);
  const [verifySubmitting, setVerifySubmitting] = useState(false);
  const [verifyStatus, setVerifyStatus] = useState<string | null>(null); // 'pending', 'approved', 'rejected'
  const [verifyRejectReason, setVerifyRejectReason] = useState<string | null>(null);
  const docInputRef = useRef<HTMLInputElement>(null);
  const [avatar, setAvatar] = useState<string | null>(user?.avatar || null);
  const [userProperties, setUserProperties] = useState<any[]>([]);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [listingSearch, setListingSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [sortBy, setSortBy] = useState<"newest" | "price-asc" | "price-desc" | "name">("newest");
  const [viewMode, setViewMode] = useState<"grid" | "list">("grid");
  const [currentPage, setCurrentPage] = useState(1);
  const ITEMS_PER_PAGE = 12;
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Cropper state
  const [cropImage, setCropImage] = useState<string | null>(null);
  const [crop, setCrop] = useState({ x: 0, y: 0 });
  const [zoom, setZoom] = useState(1);
  const [croppedAreaPixels, setCroppedAreaPixels] = useState<Area | null>(null);
  const [savingAvatar, setSavingAvatar] = useState(false);
  const [faceError, setFaceError] = useState("");

  const onCropComplete = useCallback((_: Area, croppedPixels: Area) => {
    setCroppedAreaPixels(croppedPixels);
  }, []);

  function getCroppedImg(imageSrc: string, pixelCrop: Area): Promise<Blob> {
    return new Promise((resolve, reject) => {
      const img = new Image();
      img.crossOrigin = "anonymous";
      img.onload = () => {
        const canvas = document.createElement("canvas");
        canvas.width = pixelCrop.width;
        canvas.height = pixelCrop.height;
        const ctx = canvas.getContext("2d")!;
        ctx.drawImage(
          img,
          pixelCrop.x, pixelCrop.y, pixelCrop.width, pixelCrop.height,
          0, 0, pixelCrop.width, pixelCrop.height
        );
        canvas.toBlob((blob) => {
          if (blob) resolve(blob);
          else reject(new Error("Canvas toBlob failed"));
        }, "image/jpeg", 0.92);
      };
      img.onerror = reject;
      img.src = imageSrc;
    });
  }

  function handleFileSelect(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 5 * 1024 * 1024) {
      alert(t("Image must be less than 5MB", "يجب أن تكون الصورة أقل من 5 ميجابايت"));
      return;
    }
    const reader = new FileReader();
    reader.onload = () => setCropImage(reader.result as string);
    reader.readAsDataURL(file);
    e.target.value = "";
  }

  async function handleCropSave() {
    if (!cropImage || !croppedAreaPixels) return;
    setSavingAvatar(true);
    setFaceError("");
    try {
      const croppedBlob = await getCroppedImg(cropImage, croppedAreaPixels);
      const apiBase = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";
      const token = useAppStore.getState().token;

      const formData = new FormData();
      formData.append("image", croppedBlob, "avatar.jpg");
      try {
        const uploadRes = await fetch(`${apiBase}/api/upload/avatar`, {
          method: "POST",
          headers: token ? { Authorization: `Bearer ${token}` } : {},
          body: formData,
        });
        const uploadJson = await uploadRes.json();
        if (!uploadRes.ok && uploadJson.moderation) {
          setFaceError(lang === "ar"
            ? "يرجى رفع صورة حقيقية لنفسك، وليس رسمًا أو صورة كرتونية."
            : uploadJson.error);
          setSavingAvatar(false);
          return; // Keep modal open to show error
        }
        if (uploadRes.ok && uploadJson.success) {
          const avatarUrl = `${apiBase}${uploadJson.data.url}`;
          setAvatar(avatarUrl);
          updateUser({ avatar: avatarUrl });
          await fetch(`${apiBase}/api/settings/profile`, {
            method: "PATCH",
            headers: {
              "Content-Type": "application/json",
              ...(token ? { Authorization: `Bearer ${token}` } : {}),
            },
            body: JSON.stringify({ avatar_url: uploadJson.data.url }),
          });
          setCropImage(null);
          setCrop({ x: 0, y: 0 });
          setZoom(1);
          setSavingAvatar(false);
          return;
        }
      } catch {
        // Server unavailable — fall back to local
      }

      // Fallback: store as base64 (only reached if server is down)
      const localReader = new FileReader();
      localReader.onload = () => {
        const dataUrl = localReader.result as string;
        setAvatar(dataUrl);
        updateUser({ avatar: dataUrl });
      };
      localReader.readAsDataURL(croppedBlob);
      setCropImage(null);
      setCrop({ x: 0, y: 0 });
      setZoom(1);
    } finally {
      setSavingAvatar(false);
    }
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

  // Fetch verification status on mount
  useEffect(() => {
    if (user?.id) {
      const apiBase = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";
      const token = useAppStore.getState().token;
      if (token) {
        fetch(`${apiBase}/api/verification/status`, {
          headers: { Authorization: `Bearer ${token}` },
        })
          .then((r) => r.json())
          .then((json) => {
            if (!json.success) return;
            // Admin-verified or approval-verified
            if (json.is_verified) {
              setVerified(true);
              return;
            }
            // Check verification request status
            if (json.data) {
              setVerifyStatus(json.data.status);
              if (json.data.status === "approved") setVerified(true);
              if (json.data.status === "rejected") setVerifyRejectReason(json.data.reject_reason);
            }
          })
          .catch(() => {});
      }
    }
  }, [user]);

  if (!mounted || !user) return null;

  function openVerifyWizard() {
    if (verified || verifyStatus === "pending") return;
    setVerifyStep(avatar ? 1 : 0);
    setIdNumber("");
    setIdError("");
    setDocImage(null);
    setDocFile(null);
    setShowVerifyModal(true);
  }

  function handleDocSelect(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 5 * 1024 * 1024) {
      alert(t("Image must be less than 5MB", "يجب أن تكون الصورة أقل من 5 ميجابايت"));
      return;
    }
    setDocFile(file);
    const reader = new FileReader();
    reader.onload = () => setDocImage(reader.result as string);
    reader.readAsDataURL(file);
    e.target.value = "";
  }

  function validateIdNumber(): boolean {
    if (idType === "national_id") {
      if (!/^\d{10}$/.test(idNumber)) {
        setIdError(t("Jordanian national ID must be exactly 10 digits", "يجب أن يكون الرقم الوطني الأردني 10 أرقام بالضبط"));
        return false;
      }
    } else if (idType === "passport") {
      if (!/^[A-Za-z0-9]{6,20}$/.test(idNumber)) {
        setIdError(t("Passport number must be 6-20 alphanumeric characters", "يجب أن يكون رقم جواز السفر 6-20 حرفًا أو رقمًا"));
        return false;
      }
    } else {
      if (idNumber.trim().length < 4) {
        setIdError(t("Please enter a valid document number", "يرجى إدخال رقم مستند صالح"));
        return false;
      }
    }
    setIdError("");
    return true;
  }

  async function handleVerifySubmit() {
    if (!docFile) return;
    setVerifySubmitting(true);
    try {
      const apiBase = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";
      const token = useAppStore.getState().token;

      // Upload document image
      const formData = new FormData();
      formData.append("image", docFile);
      const uploadRes = await fetch(`${apiBase}/api/upload`, {
        method: "POST",
        headers: token ? { Authorization: `Bearer ${token}` } : {},
        body: formData,
      });
      const uploadJson = await uploadRes.json();
      if (!uploadRes.ok || !uploadJson.success) {
        setIdError(t("Failed to upload document", "فشل رفع المستند"));
        return;
      }

      // Submit verification request
      const verifyRes = await fetch(`${apiBase}/api/verification`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        body: JSON.stringify({
          id_type: idType,
          id_number: idNumber,
          document_url: uploadJson.data.url,
        }),
      });
      const verifyJson = await verifyRes.json();
      if (verifyRes.ok && verifyJson.success) {
        setVerifyStatus("pending");
        setVerifyStep(3);
      } else {
        setIdError(verifyJson.error || t("Failed to submit", "فشل الإرسال"));
      }
    } catch {
      setIdError(t("Something went wrong", "حدث خطأ ما"));
    } finally {
      setVerifySubmitting(false);
    }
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
                onChange={handleFileSelect}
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
                <span className="material-symbols-outlined text-sm">edit_note</span>
                {t("Complete your profile in Settings", "أكمل ملفك في الإعدادات")}
              </Link>
            )}

            {!verified && (
              <>
                <button
                  onClick={openVerifyWizard}
                  disabled={verifyStatus === "pending"}
                  className={`w-full font-bold flex items-center justify-center gap-2 border py-3 rounded-xl transition shadow-sm mb-4 ${
                    verifyStatus === "pending" ? "border-amber-400 text-amber-600 cursor-default" :
                    verifyStatus === "rejected" ? "border-red-400 text-red-600 hover:border-red-600" :
                    "border-zinc-300 hover:border-zinc-800"
                  }`}
                >
                  <span
                    className={`material-symbols-outlined ${
                      verifyStatus === "pending" ? "text-amber-500" :
                      verifyStatus === "rejected" ? "text-red-500" :
                      "text-zinc-400"
                    }`}
                  >
                    {verifyStatus === "pending" ? "hourglass_top" : "verified_user"}
                  </span>
                  <span style={{ fontFamily: "var(--font-headline)" }}>
                    {verifyStatus === "pending" ? t("Verification Pending", "التحقق قيد المراجعة") :
                     verifyStatus === "rejected" ? t("Verification Rejected — Try Again", "تم رفض التحقق — حاول مرة أخرى") :
                     t("Verify Account ID", "تحقق من هوية الحساب")}
                  </span>
                </button>
                {verifyStatus === "rejected" && verifyRejectReason && (
                  <p className="text-xs text-red-500 mb-4 -mt-2 text-center">{verifyRejectReason}</p>
                )}
              </>
            )}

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

          </div>
        </aside>

        {/* Main Content (Listings) */}
        <section className="flex-grow">
          {(() => {
            const apiBase = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

            // Stats
            const totalCount = userProperties.length;
            const availableCount = userProperties.filter((p) => p.status === "Available").length;
            const rentedCount = userProperties.filter((p) => p.status === "Rented").length;
            const otherCount = totalCount - availableCount - rentedCount;

            // Filter + search + sort
            const filtered = userProperties
              .filter((p) => {
                if (statusFilter !== "all" && p.status?.toLowerCase() !== statusFilter) return false;
                if (listingSearch) {
                  const q = listingSearch.toLowerCase();
                  return p.title?.toLowerCase().includes(q) || p.location_city?.toLowerCase().includes(q) || p.property_type?.toLowerCase().includes(q);
                }
                return true;
              })
              .sort((a, b) => {
                if (sortBy === "price-asc") return (a.price_per_night || 0) - (b.price_per_night || 0);
                if (sortBy === "price-desc") return (b.price_per_night || 0) - (a.price_per_night || 0);
                if (sortBy === "name") return (a.title || "").localeCompare(b.title || "");
                return (b.id || 0) - (a.id || 0); // newest
              });

            const totalPages = Math.max(1, Math.ceil(filtered.length / ITEMS_PER_PAGE));
            const safePage = Math.min(currentPage, totalPages);
            const paginated = filtered.slice((safePage - 1) * ITEMS_PER_PAGE, safePage * ITEMS_PER_PAGE);

            const statusTabs = [
              { key: "all", label: t("All", "الكل"), count: totalCount, color: "zinc" },
              { key: "available", label: t("Available", "متاح"), count: availableCount, color: "emerald" },
              { key: "rented", label: t("Rented", "مؤجر"), count: rentedCount, color: "blue" },
              ...(otherCount > 0 ? [{ key: "maintenance", label: t("Other", "أخرى"), count: otherCount, color: "amber" }] : []),
            ];

            return (
              <>
                {/* Header */}
                <div className="flex items-center justify-between mb-6">
                  <div>
                    <h1 className="text-3xl font-bold" style={{ fontFamily: "var(--font-headline)" }}>
                      {t("My Listings", "عقاراتي")}
                    </h1>
                    <p className="text-sm text-zinc-400 mt-1">
                      {totalCount} {t("total properties", "عقار إجمالاً")}
                    </p>
                  </div>
                  <Link
                    href="/add"
                    className="bg-[#FF385C] text-white px-5 py-2.5 rounded-xl font-bold hover:bg-[#ba0036] transition-colors shadow-sm flex items-center gap-2"
                    style={{ fontFamily: "var(--font-headline)" }}
                  >
                    <span className="material-symbols-outlined text-lg font-bold">add</span>
                    {t("Create", "إنشاء")}
                  </Link>
                </div>

                {totalCount === 0 ? (
                  <div className="flex flex-col items-center justify-center py-20 text-center bg-white border border-zinc-200 rounded-2xl shadow-sm">
                    <span className="material-symbols-outlined text-6xl text-zinc-200 mb-4" style={{ fontVariationSettings: "'FILL' 1" }}>home</span>
                    <h2 className="text-2xl font-bold mb-2 text-zinc-700" style={{ fontFamily: "var(--font-headline)" }}>
                      {t("No listings yet", "لا توجد عقارات بعد")}
                    </h2>
                    <p className="text-zinc-400 text-sm max-w-xs mb-6">
                      {t("Create your first listing to start hosting guests on Rentify.", "أنشئ أول عقار لك لبدء استضافة الضيوف على رينتيفاي.")}
                    </p>
                    <Link href="/add" className="bg-zinc-900 text-white px-6 py-3 rounded-xl font-semibold text-sm hover:bg-zinc-700 transition-colors" style={{ fontFamily: "var(--font-headline)" }}>
                      {t("Create a listing", "إنشاء عقار")}
                    </Link>
                  </div>
                ) : (
                  <>
                    {/* Mini stats */}
                    <div className="grid grid-cols-3 gap-3 mb-5">
                      <div className="bg-white border border-zinc-200 rounded-xl p-3 text-center">
                        <p className="text-2xl font-bold text-zinc-900">{availableCount}</p>
                        <p className="text-[11px] font-semibold text-emerald-600">{t("Available", "متاح")}</p>
                      </div>
                      <div className="bg-white border border-zinc-200 rounded-xl p-3 text-center">
                        <p className="text-2xl font-bold text-zinc-900">{rentedCount}</p>
                        <p className="text-[11px] font-semibold text-blue-600">{t("Rented", "مؤجر")}</p>
                      </div>
                      <div className="bg-white border border-zinc-200 rounded-xl p-3 text-center">
                        <p className="text-2xl font-bold text-zinc-900">{totalCount}</p>
                        <p className="text-[11px] font-semibold text-zinc-500">{t("Total", "الإجمالي")}</p>
                      </div>
                    </div>

                    {/* Status tabs */}
                    <div className="flex gap-2 mb-4 overflow-x-auto pb-1">
                      {statusTabs.map((tab) => (
                        <button
                          key={tab.key}
                          onClick={() => { setStatusFilter(tab.key); setCurrentPage(1); }}
                          className={`flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-bold whitespace-nowrap transition-all ${
                            statusFilter === tab.key
                              ? "bg-zinc-900 text-white shadow-sm"
                              : "bg-white border border-zinc-200 text-zinc-600 hover:border-zinc-400"
                          }`}
                        >
                          {tab.label}
                          <span className={`text-[10px] px-1.5 py-0.5 rounded-full ${
                            statusFilter === tab.key ? "bg-white/20" : "bg-zinc-100"
                          }`}>
                            {tab.count}
                          </span>
                        </button>
                      ))}
                    </div>

                    {/* Search + Sort + View toggle */}
                    <div className="flex flex-col sm:flex-row gap-3 mb-5">
                      <div className="relative flex-1">
                        <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-zinc-400 text-lg">search</span>
                        <input
                          type="text"
                          value={listingSearch}
                          onChange={(e) => { setListingSearch(e.target.value); setCurrentPage(1); }}
                          placeholder={t("Search listings...", "ابحث في العقارات...")}
                          className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-zinc-200 bg-white text-sm focus:outline-none focus:border-zinc-400 focus:ring-1 focus:ring-zinc-200 transition-all"
                        />
                      </div>
                      <select
                        value={sortBy}
                        onChange={(e) => setSortBy(e.target.value as typeof sortBy)}
                        className="px-3 py-2.5 rounded-xl border border-zinc-200 bg-white text-sm font-semibold text-zinc-600 focus:outline-none focus:border-zinc-400 cursor-pointer"
                      >
                        <option value="newest">{t("Newest first", "الأحدث أولاً")}</option>
                        <option value="price-asc">{t("Price: Low → High", "السعر: منخفض → مرتفع")}</option>
                        <option value="price-desc">{t("Price: High → Low", "السعر: مرتفع → منخفض")}</option>
                        <option value="name">{t("Name A-Z", "الاسم أ-ي")}</option>
                      </select>
                      <div className="flex rounded-xl border border-zinc-200 bg-white overflow-hidden">
                        <button
                          onClick={() => setViewMode("grid")}
                          className={`px-3 py-2.5 transition-colors ${viewMode === "grid" ? "bg-zinc-900 text-white" : "text-zinc-400 hover:text-zinc-600"}`}
                        >
                          <span className="material-symbols-outlined text-lg">grid_view</span>
                        </button>
                        <button
                          onClick={() => setViewMode("list")}
                          className={`px-3 py-2.5 transition-colors ${viewMode === "list" ? "bg-zinc-900 text-white" : "text-zinc-400 hover:text-zinc-600"}`}
                        >
                          <span className="material-symbols-outlined text-lg">view_list</span>
                        </button>
                      </div>
                    </div>

                    {/* Results info */}
                    {listingSearch && (
                      <p className="text-xs text-zinc-400 mb-3">
                        {filtered.length} {t("results", "نتيجة")} {listingSearch && <>— &quot;{listingSearch}&quot;</>}
                      </p>
                    )}

                    {filtered.length === 0 ? (
                      <div className="text-center py-16 bg-white border border-zinc-200 rounded-2xl">
                        <span className="material-symbols-outlined text-4xl text-zinc-200 mb-2">search_off</span>
                        <p className="text-zinc-500 font-semibold">{t("No listings match your filters", "لا توجد عقارات تطابق الفلاتر")}</p>
                      </div>
                    ) : viewMode === "grid" ? (
                      /* Grid View */
                      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
                        {paginated.map((property) => {
                          const imgSrc = property.image_url?.startsWith("http")
                            ? property.image_url
                            : property.image_url ? `${apiBase}${property.image_url}` : null;
                          const statusDot = property.status === "Available" ? "bg-emerald-500" : property.status === "Rented" ? "bg-blue-500" : "bg-amber-500";
                          const statusText = property.status === "Available" ? "text-emerald-600" : property.status === "Rented" ? "text-blue-600" : "text-amber-600";

                          return (
                            <div
                              key={property.id}
                              className="group rounded-2xl bg-white border border-zinc-100 hover:border-zinc-200 shadow-sm hover:shadow-md transition-all cursor-pointer"
                              onClick={() => router.push(`/details/${property.id}`)}
                            >
                              {/* Image */}
                              <div className="relative w-full aspect-[4/3] rounded-t-2xl overflow-hidden bg-zinc-50">
                                {imgSrc ? (
                                  <img src={imgSrc} alt={property.title} className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-500" />
                                ) : (
                                  <div className="w-full h-full flex flex-col items-center justify-center gap-1">
                                    <span className="material-symbols-outlined text-zinc-200" style={{ fontSize: 36, fontVariationSettings: "'FILL' 1" }}>apartment</span>
                                  </div>
                                )}
                                {/* Top-right action buttons */}
                                <div className="absolute top-2.5 right-2.5 flex gap-1.5 opacity-0 group-hover:opacity-100 transition-opacity duration-200">
                                  <button
                                    onClick={(e) => { e.stopPropagation(); router.push(`/edit/${property.id}`); }}
                                    className="w-8 h-8 rounded-full bg-white/95 backdrop-blur-sm shadow-md flex items-center justify-center text-zinc-600 hover:text-[#FF385C] hover:scale-110 transition-all"
                                    title={t("Edit", "تعديل")}
                                  >
                                    <span className="material-symbols-outlined" style={{ fontSize: 16 }}>stylus</span>
                                  </button>
                                  <button
                                    onClick={(e) => { e.stopPropagation(); setConfirmDeleteId(String(property.id)); }}
                                    className="w-8 h-8 rounded-full bg-white/95 backdrop-blur-sm shadow-md flex items-center justify-center text-zinc-600 hover:text-red-500 hover:scale-110 transition-all"
                                    title={t("Delete", "حذف")}
                                  >
                                    <span className="material-symbols-outlined" style={{ fontSize: 16 }}>delete_outline</span>
                                  </button>
                                </div>
                              </div>

                              {/* Info */}
                              <div className="p-4">
                                <div className="flex items-start justify-between gap-2 mb-2">
                                  <h3 className="text-[15px] font-bold text-zinc-900 line-clamp-1 leading-tight" style={{ fontFamily: "var(--font-headline)" }}>{property.title}</h3>
                                  <div className="flex items-center gap-1 shrink-0">
                                    <span className={`w-1.5 h-1.5 rounded-full ${statusDot}`} />
                                    <span className={`text-[10px] font-semibold ${statusText}`}>{property.status}</span>
                                  </div>
                                </div>

                                <p className="text-xs text-zinc-400 mb-3 flex items-center gap-1">
                                  <span className="material-symbols-outlined" style={{ fontSize: 14 }}>pin_drop</span>
                                  {property.location_city}
                                  <span className="mx-0.5">·</span>
                                  {property.property_type}
                                </p>

                                <div className="flex items-center gap-3 mb-3 text-[11px] text-zinc-400">
                                  <span className="flex items-center gap-1"><span className="material-symbols-outlined" style={{ fontSize: 14, fontVariationSettings: "'FILL' 1" }}>king_bed</span>{property.bedrooms}</span>
                                  <span className="flex items-center gap-1"><span className="material-symbols-outlined" style={{ fontSize: 14, fontVariationSettings: "'FILL' 1" }}>shower</span>{property.bathrooms}</span>
                                  {property.area_sqm && <span className="flex items-center gap-1"><span className="material-symbols-outlined" style={{ fontSize: 14 }}>straighten</span>{property.area_sqm}m²</span>}
                                </div>

                                <div className="pt-3 border-t border-zinc-100">
                                  <p className="text-lg font-bold text-zinc-900">{property.price_per_night} <span className="text-xs font-medium text-zinc-400">JOD</span> <span className="text-xs font-normal text-zinc-300">/ {property.rent_type || "night"}</span></p>
                                </div>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    ) : (
                      /* List View */
                      <div className="bg-white border border-zinc-100 rounded-2xl overflow-hidden divide-y divide-zinc-100">
                        {paginated.map((property) => {
                          const imgSrc = property.image_url?.startsWith("http")
                            ? property.image_url
                            : property.image_url ? `${apiBase}${property.image_url}` : null;
                          const statusDot = property.status === "Available" ? "bg-emerald-500" : property.status === "Rented" ? "bg-blue-500" : "bg-amber-500";

                          return (
                            <div
                              key={property.id}
                              className="group flex items-center gap-4 px-4 py-3.5 hover:bg-zinc-50/50 transition-colors cursor-pointer"
                              onClick={() => router.push(`/details/${property.id}`)}
                            >
                              {/* Thumbnail */}
                              <div className="w-16 h-16 rounded-xl bg-zinc-50 overflow-hidden shrink-0">
                                {imgSrc ? (
                                  <img src={imgSrc} alt={property.title} className="w-full h-full object-cover" />
                                ) : (
                                  <div className="w-full h-full flex items-center justify-center"><span className="material-symbols-outlined text-zinc-200" style={{ fontVariationSettings: "'FILL' 1" }}>apartment</span></div>
                                )}
                              </div>

                              {/* Details */}
                              <div className="flex-1 min-w-0">
                                <div className="flex items-center gap-2">
                                  <h3 className="text-sm font-bold text-zinc-900 truncate" style={{ fontFamily: "var(--font-headline)" }}>{property.title}</h3>
                                  <span className={`w-1.5 h-1.5 rounded-full shrink-0 ${statusDot}`} />
                                </div>
                                <p className="text-xs text-zinc-400 mt-0.5 flex items-center gap-1">
                                  <span className="material-symbols-outlined" style={{ fontSize: 12 }}>pin_drop</span>
                                  {property.location_city}
                                  <span className="text-zinc-200 mx-0.5">·</span>
                                  {property.property_type}
                                  <span className="text-zinc-200 mx-0.5">·</span>
                                  {property.bedrooms}bd · {property.bathrooms}ba
                                </p>
                              </div>

                              {/* Price */}
                              <div className="text-end shrink-0 me-2">
                                <p className="text-sm font-bold text-zinc-900">{property.price_per_night} <span className="text-[10px] font-medium text-zinc-400">JOD</span></p>
                              </div>

                              {/* Actions */}
                              <div className="flex gap-0.5 shrink-0 opacity-0 group-hover:opacity-100 transition-opacity">
                                <button onClick={(e) => { e.stopPropagation(); router.push(`/edit/${property.id}`); }} className="w-8 h-8 rounded-lg flex items-center justify-center text-zinc-300 hover:text-[#FF385C] hover:bg-zinc-100 transition-all">
                                  <span className="material-symbols-outlined" style={{ fontSize: 18 }}>stylus</span>
                                </button>
                                <button onClick={(e) => { e.stopPropagation(); setConfirmDeleteId(String(property.id)); }} className="w-8 h-8 rounded-lg flex items-center justify-center text-zinc-300 hover:text-red-500 hover:bg-red-50 transition-all">
                                  <span className="material-symbols-outlined" style={{ fontSize: 18 }}>delete_outline</span>
                                </button>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    )}

                    {/* Pagination */}
                    {totalPages > 1 && (
                      <div className="flex items-center justify-center gap-2 mt-8">
                        <button
                          onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                          disabled={safePage === 1}
                          className="p-2 rounded-lg border border-zinc-200 hover:bg-zinc-50 disabled:opacity-30 transition-colors"
                        >
                          <span className="material-symbols-outlined text-lg">chevron_left</span>
                        </button>
                        {Array.from({ length: totalPages }, (_, i) => i + 1)
                          .filter((p) => p === 1 || p === totalPages || Math.abs(p - safePage) <= 2)
                          .reduce<(number | string)[]>((acc, p, i, arr) => {
                            if (i > 0 && p - (arr[i - 1] as number) > 1) acc.push("...");
                            acc.push(p);
                            return acc;
                          }, [])
                          .map((p, i) =>
                            p === "..." ? (
                              <span key={`dot-${i}`} className="px-1 text-zinc-400">…</span>
                            ) : (
                              <button
                                key={p}
                                onClick={() => setCurrentPage(p as number)}
                                className={`w-9 h-9 rounded-lg text-sm font-bold transition-all ${
                                  safePage === p ? "bg-zinc-900 text-white shadow-sm" : "text-zinc-500 hover:bg-zinc-100"
                                }`}
                              >
                                {p}
                              </button>
                            )
                          )}
                        <button
                          onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                          disabled={safePage === totalPages}
                          className="p-2 rounded-lg border border-zinc-200 hover:bg-zinc-50 disabled:opacity-30 transition-colors"
                        >
                          <span className="material-symbols-outlined text-lg">chevron_right</span>
                        </button>
                      </div>
                    )}
                  </>
                )}
              </>
            );
          })()}
        </section>
      </main>

      {/* Verify Wizard Modal */}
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

            {/* Step indicators */}
            {verifyStep < 3 && (
              <div className="flex items-center justify-center gap-2 px-6 pt-5">
                {[0, 1, 2].map((s) => (
                  <div key={s} className={`h-1.5 rounded-full transition-all ${s <= verifyStep ? "bg-[#FF385C] w-12" : "bg-zinc-200 w-8"}`} />
                ))}
              </div>
            )}

            <div className="p-6 pb-8">
              {/* Step 0: Profile photo required */}
              {verifyStep === 0 && (
                <div className="text-center">
                  <span className="material-symbols-outlined text-5xl text-amber-500 mb-3" style={{ fontVariationSettings: "'FILL' 1" }}>account_circle</span>
                  <h4 className="text-lg font-bold mb-2" style={{ fontFamily: "var(--font-headline)" }}>
                    {t("Profile Photo Required", "صورة الملف الشخصي مطلوبة")}
                  </h4>
                  <p className="text-sm text-zinc-500 mb-6">
                    {t(
                      "You need to upload a profile photo before verifying your identity. Go to your profile and add a real photo of yourself.",
                      "يجب عليك رفع صورة شخصية قبل التحقق من هويتك. اذهب إلى ملفك الشخصي وأضف صورة حقيقية لنفسك."
                    )}
                  </p>
                  <button
                    onClick={() => { setShowVerifyModal(false); fileInputRef.current?.click(); }}
                    className="bg-[#FF385C] hover:bg-[#ba0036] text-white px-6 py-3 rounded-xl font-bold w-full transition-colors"
                    style={{ fontFamily: "var(--font-headline)" }}
                  >
                    {t("Upload Profile Photo", "رفع صورة الملف الشخصي")}
                  </button>
                </div>
              )}

              {/* Step 1: Enter ID info */}
              {verifyStep === 1 && (
                <div>
                  <h4 className="text-lg font-bold mb-1" style={{ fontFamily: "var(--font-headline)" }}>
                    {t("Enter your ID information", "أدخل معلومات الهوية")}
                  </h4>
                  <p className="text-sm text-zinc-500 mb-5">
                    {t(
                      "Select your document type and enter the number exactly as it appears.",
                      "اختر نوع المستند وأدخل الرقم كما يظهر بالضبط."
                    )}
                  </p>

                  {/* ID type selector */}
                  <div className="grid grid-cols-3 gap-2 mb-4">
                    {([
                      { value: "national_id" as const, label: t("National ID", "الهوية الوطنية"), icon: "badge" },
                      { value: "passport" as const, label: t("Passport", "جواز السفر"), icon: "menu_book" },
                      { value: "other" as const, label: t("Other", "أخرى"), icon: "description" },
                    ]).map((opt) => (
                      <button
                        key={opt.value}
                        onClick={() => { setIdType(opt.value); setIdError(""); }}
                        className={`flex flex-col items-center gap-1 p-3 rounded-xl border-2 transition-all text-sm font-semibold ${
                          idType === opt.value
                            ? "border-[#FF385C] bg-red-50 text-[#FF385C]"
                            : "border-zinc-200 text-zinc-500 hover:border-zinc-300"
                        }`}
                      >
                        <span className="material-symbols-outlined text-xl">{opt.icon}</span>
                        {opt.label}
                      </button>
                    ))}
                  </div>

                  {/* ID number input */}
                  <input
                    type="text"
                    value={idNumber}
                    onChange={(e) => { setIdNumber(e.target.value); setIdError(""); }}
                    placeholder={
                      idType === "national_id" ? t("10-digit national ID number", "رقم الهوية الوطنية (10 أرقام)") :
                      idType === "passport" ? t("Passport number", "رقم جواز السفر") :
                      t("Document number", "رقم المستند")
                    }
                    className="w-full px-4 py-3 rounded-xl border border-zinc-300 text-sm focus:outline-none focus:border-[#FF385C] focus:ring-1 focus:ring-[#FF385C]/20 mb-2"
                    dir="ltr"
                  />
                  {idError && <p className="text-xs text-red-500 mb-2">{idError}</p>}

                  <button
                    onClick={() => { if (validateIdNumber()) setVerifyStep(2); }}
                    className="bg-[#FF385C] hover:bg-[#ba0036] text-white px-6 py-3 rounded-xl font-bold w-full transition-colors mt-3"
                    style={{ fontFamily: "var(--font-headline)" }}
                  >
                    {t("Continue", "متابعة")}
                  </button>
                </div>
              )}

              {/* Step 2: Upload document photo */}
              {verifyStep === 2 && (
                <div>
                  <h4 className="text-lg font-bold mb-1" style={{ fontFamily: "var(--font-headline)" }}>
                    {t("Upload your document", "ارفع صورة المستند")}
                  </h4>
                  <p className="text-sm text-zinc-500 mb-5">
                    {t(
                      "Take a clear photo of your ID card, passport, or official document.",
                      "التقط صورة واضحة لبطاقة الهوية أو جواز السفر أو المستند الرسمي."
                    )}
                  </p>

                  <input ref={docInputRef} type="file" accept="image/*" className="hidden" onChange={handleDocSelect} />

                  {docImage ? (
                    <div className="relative mb-4">
                      <img src={docImage} alt="Document" className="w-full h-48 object-contain rounded-xl border border-zinc-200 bg-zinc-50" />
                      <button
                        onClick={() => { setDocImage(null); setDocFile(null); }}
                        className="absolute top-2 right-2 w-7 h-7 rounded-full bg-black/60 text-white flex items-center justify-center hover:bg-black/80"
                      >
                        <span className="material-symbols-outlined text-sm">close</span>
                      </button>
                    </div>
                  ) : (
                    <button
                      onClick={() => docInputRef.current?.click()}
                      className="w-full h-48 rounded-xl border-2 border-dashed border-zinc-300 hover:border-[#FF385C] transition-colors flex flex-col items-center justify-center gap-2 text-zinc-400 hover:text-[#FF385C] mb-4"
                    >
                      <span className="material-symbols-outlined text-4xl">cloud_upload</span>
                      <span className="text-sm font-semibold">{t("Click to upload", "انقر للرفع")}</span>
                      <span className="text-xs">{t("JPG, PNG up to 5MB", "JPG, PNG حتى 5 ميجابايت")}</span>
                    </button>
                  )}

                  {idError && <p className="text-xs text-red-500 mb-2">{idError}</p>}

                  <div className="flex gap-3">
                    <button
                      onClick={() => setVerifyStep(1)}
                      className="flex-1 px-6 py-3 rounded-xl font-bold border border-zinc-300 text-zinc-700 hover:bg-zinc-50 transition-colors"
                      style={{ fontFamily: "var(--font-headline)" }}
                    >
                      {t("Back", "رجوع")}
                    </button>
                    <button
                      onClick={handleVerifySubmit}
                      disabled={!docFile || verifySubmitting}
                      className="flex-1 px-6 py-3 rounded-xl font-bold bg-[#FF385C] hover:bg-[#ba0036] text-white transition-colors disabled:opacity-50"
                      style={{ fontFamily: "var(--font-headline)" }}
                    >
                      {verifySubmitting ? t("Submitting...", "جاري الإرسال...") : t("Submit", "إرسال")}
                    </button>
                  </div>
                </div>
              )}

              {/* Step 3: Success */}
              {verifyStep === 3 && (
                <div className="text-center">
                  <span className="material-symbols-outlined text-5xl text-green-500 mb-3" style={{ fontVariationSettings: "'FILL' 1" }}>task_alt</span>
                  <h4 className="text-lg font-bold mb-2" style={{ fontFamily: "var(--font-headline)" }}>
                    {t("Request Submitted!", "تم إرسال الطلب!")}
                  </h4>
                  <p className="text-sm text-zinc-500 mb-6">
                    {t(
                      "Your verification request has been sent to our team for review. You will be notified once it's approved.",
                      "تم إرسال طلب التحقق إلى فريقنا للمراجعة. سيتم إعلامك بمجرد الموافقة عليه."
                    )}
                  </p>
                  <button
                    onClick={() => setShowVerifyModal(false)}
                    className="bg-zinc-900 hover:bg-black text-white px-6 py-3 rounded-xl font-bold w-full transition-colors"
                    style={{ fontFamily: "var(--font-headline)" }}
                  >
                    {t("Done", "تم")}
                  </button>
                </div>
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

      {/* Crop Avatar Modal */}
      {cropImage && (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-sm z-[100] flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl w-full max-w-lg overflow-hidden shadow-2xl">
            <div className="p-5 border-b border-zinc-200 flex justify-between items-center">
              <h3 className="text-xl font-bold" style={{ fontFamily: "var(--font-headline)" }}>
                {t("Adjust Photo", "تعديل الصورة")}
              </h3>
              <button
                onClick={() => { setCropImage(null); setCrop({ x: 0, y: 0 }); setZoom(1); }}
                className="w-8 h-8 rounded-full hover:bg-zinc-100 flex items-center justify-center"
              >
                <span className="material-symbols-outlined">close</span>
              </button>
            </div>
            <div className="relative w-full" style={{ height: 350 }}>
              <Cropper
                image={cropImage}
                crop={crop}
                zoom={zoom}
                aspect={1}
                cropShape="round"
                showGrid={false}
                onCropChange={setCrop}
                onZoomChange={setZoom}
                onCropComplete={onCropComplete}
              />
            </div>
            <div className="px-6 pt-4 pb-2">
              <div className="flex items-center gap-3">
                <span className="material-symbols-outlined text-zinc-400 text-sm">photo_size_select_small</span>
                <input
                  type="range"
                  min={1}
                  max={3}
                  step={0.05}
                  value={zoom}
                  onChange={(e) => setZoom(Number(e.target.value))}
                  className="flex-1 accent-[#FF385C] h-1"
                />
                <span className="material-symbols-outlined text-zinc-400 text-lg">photo_size_select_large</span>
              </div>
            </div>
            {faceError && (
              <div className="mx-5 mb-2 flex items-center gap-2 rounded-xl bg-red-50 border border-red-200 px-4 py-3 text-sm text-red-700">
                <span className="material-symbols-outlined text-red-500 text-lg">error</span>
                {faceError}
              </div>
            )}
            <div className="p-5 flex gap-3">
              <button
                onClick={() => { setCropImage(null); setCrop({ x: 0, y: 0 }); setZoom(1); setFaceError(""); }}
                className="flex-1 px-6 py-3 rounded-xl font-bold border border-zinc-300 text-zinc-700 hover:bg-zinc-50 transition-colors"
                style={{ fontFamily: "var(--font-headline)" }}
              >
                {t("Cancel", "إلغاء")}
              </button>
              <button
                onClick={handleCropSave}
                disabled={savingAvatar}
                className="flex-1 px-6 py-3 rounded-xl font-bold bg-[#FF385C] hover:bg-[#ba0036] text-white transition-colors disabled:opacity-50"
                style={{ fontFamily: "var(--font-headline)" }}
              >
                {savingAvatar ? t("Saving...", "جاري الحفظ...") : t("Save", "حفظ")}
              </button>
            </div>
          </div>
        </div>
      )}

      <Footer />
    </div>
  );
}
