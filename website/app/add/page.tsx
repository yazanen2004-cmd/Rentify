"use client";

import { useEffect, useState, useRef } from "react";
import { useRouter, usePathname } from "next/navigation";
import Link from "next/link";
import { useAppStore, type UserProperty } from "@/store/useAppStore";
import { useSmartNavigation } from "@/app/hooks/usePreviousPath";
import dynamic from "next/dynamic";
import { ToastProvider, useToast } from "@/components/Toast";
import SuccessModal from "@/components/SuccessModal";

const LocationPicker = dynamic(() => import("@/components/LocationPicker"), { ssr: false });

const STEPS_EN = ["Type", "Location", "Details", "Photos", "Pricing", "Amenities", "Schedule", "Publish"];
const STEPS_AR = ["النوع", "الموقع", "التفاصيل", "الصور", "السعر", "المرافق", "الجدول", "النشر"];

const AMENITIES = [
  { id: "wifi", icon: "wifi", label: "Wi-Fi", labelAr: "واي فاي" },
  { id: "ac", icon: "ac_unit", label: "Air conditioning", labelAr: "تكييف هواء" },
  { id: "kitchen", icon: "kitchen", label: "Kitchen", labelAr: "مطبخ" },
  { id: "parking", icon: "local_parking", label: "Free parking", labelAr: "موقف مجاني" },
  { id: "pool", icon: "pool", label: "Pool", labelAr: "مسبح" },
  { id: "tv", icon: "tv", label: "TV", labelAr: "تلفاز" },
  { id: "washer", icon: "local_laundry_service", label: "Washer", labelAr: "غسالة" },
  { id: "dryer", icon: "dry_cleaning", label: "Dryer", labelAr: "مجفف" },
  { id: "heating", icon: "thermostat", label: "Heating", labelAr: "تدفئة" },
  { id: "elevator", icon: "elevator", label: "Elevator", labelAr: "مصعد" },
  { id: "gym", icon: "fitness_center", label: "Gym", labelAr: "صالة رياضية" },
  { id: "security", icon: "security", label: "Security", labelAr: "حراسة" },
  { id: "balcony", icon: "balcony", label: "Balcony", labelAr: "شرفة" },
  { id: "garden", icon: "yard", label: "Garden", labelAr: "حديقة" },
  { id: "bbq", icon: "outdoor_grill", label: "BBQ area", labelAr: "منطقة شواء" },
  { id: "pets", icon: "pets", label: "Pets allowed", labelAr: "حيوانات مسموحة" },
  { id: "smoking", icon: "smoking_rooms", label: "Smoking allowed", labelAr: "تدخين مسموح" },
  { id: "workspace", icon: "desk", label: "Workspace", labelAr: "مساحة عمل" },
  { id: "iron", icon: "iron", label: "Iron", labelAr: "مكواة" },
  { id: "first_aid", icon: "medical_services", label: "First aid kit", labelAr: "حقيبة إسعاف" },
];
const TYPES = [
  { id: "Apartment", icon: "apartment", label: "Apartment", labelAr: "شقة" },
  { id: "House", icon: "home", label: "House", labelAr: "منزل" },
  { id: "Chalet", icon: "cottage", label: "Chalet", labelAr: "شاليه" },
  { id: "Studio", icon: "single_bed", label: "Studio", labelAr: "ستوديو" },
  { id: "Villa", icon: "villa", label: "Villa", labelAr: "فيلا" },
  { id: "Farm", icon: "agriculture", label: "Farm", labelAr: "مزرعة" },
];

export default function AddPage() {
  return (
    <ToastProvider>
      <AddPageInner />
    </ToastProvider>
  );
}

function AddPageInner() {
  const router = useRouter();
  const pathname = usePathname();
  const { lang, user, addUserProperty } = useAppStore();
  const { previousPath, goBack, storePreviousPath } = useSmartNavigation();
  const toast = useToast();
  const t = (en: string, ar: string) => (lang === "ar" ? ar : en);
  const [showSuccessModal, setShowSuccessModal] = useState(false);

  const [mounted, setMounted] = useState(false);
  const [started, setStarted] = useState(false);
  const [step, setStep] = useState(0);
  const [isDragOver, setIsDragOver] = useState(false);
  const [publishing, setPublishing] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const mediaFilesRef = useRef<File[]>([]);
  const [form, setForm] = useState({
    title: "",
    type: "",
    location: "",
    city: "",
    beds: 1,
    baths: 1,
    livingRooms: 1,
    kitchens: 1,
    balconies: 0,
    floor: "",
    totalFloors: "",
    area: "",
    furnished: "" as "" | "furnished" | "semi" | "unfurnished",
    description: "",
    descriptionAr: "",
    price: "",
    period: "/ month",
    images: [] as string[],
    amenities: [] as string[],
    availableFrom: "",
    availableTo: "",
    instantBooking: true,
    lat: null as number | null,
    lng: null as number | null,
  });

  useEffect(() => { setMounted(true); }, []);

  useEffect(() => {
    if (mounted && !user) router.push("/login");
  }, [mounted, user, router]);

  /**
   * Handle exit button click
   * Cleans up form state and navigates back to previous page
   */
  const handleExit = () => {
    // Reset form state before exiting
    setStarted(false);
    setStep(0);
    setForm({
      title: "",
      type: "",
      location: "",
      city: "",
      beds: 1,
      baths: 1,
      livingRooms: 1,
      kitchens: 1,
      balconies: 0,
      floor: "",
      totalFloors: "",
      area: "",
      furnished: "" as "" | "furnished" | "semi" | "unfurnished",
      description: "",
      descriptionAr: "",
      price: "",
      period: "/ month",
      images: [] as string[],
      amenities: [] as string[],
      availableFrom: "",
      availableTo: "",
      instantBooking: true,
      lat: null as number | null,
      lng: null as number | null,
    });

    // Navigate back intelligently
    goBack();
  };

  if (!mounted || !user) return null;

  const STEPS = lang === "ar" ? STEPS_AR : STEPS_EN;

  const update = (k: string, v: unknown) => setForm((f) => ({ ...f, [k]: v }));

  const next = () => setStep((s) => Math.min(s + 1, STEPS.length - 1));
  const prev = () => setStep((s) => Math.max(s - 1, 0));

  /**
   * Handle file selection - supports images and videos
   * Creates object URLs for preview and stores File objects for upload
   */
  const handleFileSelection = async (files: FileList | null) => {
    if (!files) return;

    if (form.images.length >= 10) {
      toast.showWarning(t("Maximum 10 files per property.", "الحد الأقصى 10 ملفات لكل عقار."));
      return;
    }

    for (let i = 0; i < files.length; i++) {
      const file = files[i];

      const isImage = file.type.startsWith("image/");
      const isVideo = file.type.startsWith("video/");

      if (!isImage && !isVideo) {
        toast.showWarning(t("Please select image or video files.", "يرجى اختيار ملفات صور أو فيديو."));
        continue;
      }

      // 5MB for images, 50MB for videos
      const maxSize = isVideo ? 50 * 1024 * 1024 : 5 * 1024 * 1024;
      if (file.size > maxSize) {
        toast.showWarning(t(
          isVideo ? "Video must be less than 50MB." : "Image must be less than 5MB.",
          isVideo ? "يجب أن يكون الفيديو أقل من 50 ميجابايت." : "يجب أن تكون الصورة أقل من 5 ميجابايت."
        ));
        continue;
      }

      if (form.images.length >= 10) {
        toast.showWarning(t("Maximum 10 files per property.", "الحد الأقصى 10 ملفات لكل عقار."));
        break;
      }

      // Store the File object for later upload
      mediaFilesRef.current = [...mediaFilesRef.current, file];

      // Create a preview URL
      const previewUrl = URL.createObjectURL(file);
      setForm((prevForm) => ({
        ...prevForm,
        images: [...prevForm.images, previewUrl],
      }));
    }
  };

  /**
   * Handle file input change event
   */
  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    handleFileSelection(e.target.files);
    // Reset input value so same file can be selected again
    e.target.value = "";
  };

  /**
   * Handle drag over dropzone
   */
  const handleDragOver = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragOver(true);
  };

  /**
   * Handle drag leave dropzone
   */
  const handleDragLeave = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragOver(false);
  };

  /**
   * Handle drop event on dropzone
   */
  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragOver(false);

    const files = e.dataTransfer?.files;
    handleFileSelection(files || null);
  };

  /**
   * Remove image from selected list
   */
  const removeImage = (index: number) => {
    // Revoke object URL to free memory
    URL.revokeObjectURL(form.images[index]);
    mediaFilesRef.current = mediaFilesRef.current.filter((_, i) => i !== index);
    setForm((prevForm) => ({
      ...prevForm,
      images: prevForm.images.filter((_, i) => i !== index),
    }));
  };

  /**
   * Trigger file input click
   */
  const triggerFileInput = () => {
    fileInputRef.current?.click();
  };

  const publish = async () => {
    // Validate form - all required fields
    if (!form.type) {
      toast.showError(t("Please select property type.", "يرجى اختيار نوع العقار."));
      return;
    }
    if (!form.title || form.title.trim().length < 5) {
      toast.showError(t("Please enter a listing title (at least 5 characters).", "يرجى إدخال عنوان الإعلان (5 أحرف على الأقل)."));
      return;
    }
    if (!form.location) {
      toast.showError(t("Please enter location.", "يرجى إدخال الموقع."));
      return;
    }
    if (!form.description) {
      toast.showError(t("Please enter description.", "يرجى إدخال الوصف."));
      return;
    }
    if (!form.price) {
      toast.showError(t("Please enter price.", "يرجى إدخال السعر."));
      return;
    }
    if (mediaFilesRef.current.length === 0) {
      toast.showError(t("Please upload at least one image or video.", "يرجى تحميل صورة أو فيديو واحد على الأقل."));
      return;
    }

    setPublishing(true);

    try {
      const API_BASE = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";
      const token = useAppStore.getState().token || localStorage.getItem("rentify_token");

      // Map period to rent_type
      const rentTypeMap: Record<string, string> = {
        "/ month": "monthly",
        "/ day": "daily",
        "/ night": "daily",
      };

      // 1) Create the property
      const res = await fetch(`${API_BASE}/api/properties`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        body: JSON.stringify({
          title: form.title,
          type: form.type,
          price: parseInt(form.price) || 0,
          location: form.city || form.location,
          description: form.description,
          bedrooms: form.beds,
          bathrooms: form.baths,
          area: parseInt(form.area) || null,
          rent_type: rentTypeMap[form.period] || "monthly",
          amenities: form.amenities.map(id => AMENITIES.find(a => a.id === id)?.label || id),
          available_from: form.availableFrom || null,
          available_to: form.availableTo || null,
          instant_booking: form.instantBooking,
          latitude: form.lat,
          longitude: form.lng,
          living_rooms: form.livingRooms,
          kitchens: form.kitchens,
          balconies: form.balconies,
          floor_number: parseInt(form.floor) || null,
          total_floors: parseInt(form.totalFloors) || null,
          furnished: form.furnished || null,
        }),
      });

      const json = await res.json();
      if (!json.success) {
        toast.showError(json.error || t("Failed to create listing.", "فشل إنشاء العقار."));
        setPublishing(false);
        return;
      }

      const propertyId = json.data.id;

      // 2) Upload media files (images + videos)
      const formData = new FormData();
      for (const file of mediaFilesRef.current) {
        formData.append("images", file, file.name);
      }

      const uploadRes = await fetch(`${API_BASE}/api/upload/property/${propertyId}`, {
        method: "POST",
        headers: {
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        body: formData,
      });

      const uploadJson = await uploadRes.json();
      if (!uploadJson.success) {
        if (uploadJson.moderation) {
          await fetch(`${API_BASE}/api/properties/${propertyId}`, {
            method: "DELETE",
            headers: token ? { Authorization: `Bearer ${token}` } : {},
          });
        }
        toast.showError(uploadJson.error || t("Upload failed.", "فشل التحميل."));
        setPublishing(false);
        return;
      }

      // Show success celebration modal
      setShowSuccessModal(true);
    } catch (err) {
      console.error("Publish error:", err);
      toast.showError(t("Something went wrong. Please try again.", "حدث خطأ ما. يرجى المحاولة مرة أخرى."));
    } finally {
      setPublishing(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#fcf9f8]">
      {/* ── Shared header ─────────────────────────────────────── */}
      <header className="bg-white border-b border-zinc-200 sticky top-0 z-50 h-[72px] flex items-center">
        <div className="max-w-5xl mx-auto w-full px-6 flex items-center justify-between">
          <Link href="/" className="text-[#FF385C] text-xl font-bold tracking-tighter flex items-center gap-1" style={{ fontFamily: "var(--font-headline)" }}>
            <span className="material-symbols-outlined text-2xl" style={{ fontVariationSettings: "'FILL' 1" }}>bedtime</span>
            <span>Rentify</span>
          </Link>
          {started
            ? <span className="text-sm font-semibold text-zinc-500" style={{ fontFamily: "var(--font-headline)" }}>{t("Step", "الخطوة")} {step + 1} / {STEPS.length}</span>
            : <span />
          }
          <button
            onClick={handleExit}
            className="flex items-center gap-1.5 text-sm font-semibold border border-zinc-200 hover:border-zinc-800 py-2 px-4 rounded-full transition-colors cursor-pointer"
            title={t("Exit listing creation", "الخروج من إنشاء العقار")}
          >
            <span className="material-symbols-outlined text-base">close</span>
            <span className="hidden sm:inline">{t("Exit", "خروج")}</span>
          </button>
        </div>
      </header>

      {/* ── Intro screen ──────────────────────────────────────── */}
      {!started && (
        <div key="intro" className="flex-1 flex flex-col md:flex-row overflow-hidden" style={{ animation: "addFadeIn .3s ease both" }}>
          {/* Left – intro text */}
          <div className="w-full md:w-[46%] flex items-center justify-center px-8 md:px-14 py-14 order-2 md:order-1">
            <div className="max-w-sm w-full">
              <div style={{ animation: "hFadeUp .5s cubic-bezier(.22,1,.36,1) .05s both" }}>
                <h1 className="text-4xl md:text-[2.7rem] font-extrabold leading-tight mb-3" style={{ fontFamily: "var(--font-headline)" }}>
                  {t("It's easy to get\nstarted on Rentify", "البداية سهلة\nعلى رنتيفاي")}
                </h1>
                <p className="text-zinc-500 text-base mb-8">{t("List your property in minutes and start earning.", "أضف عقارك في دقائق وابدأ بالكسب.")}</p>
              </div>
              <div style={{ animation: "hFadeUp .5s cubic-bezier(.22,1,.36,1) .18s both" }}>
                {[
                  { n: 1, title: t("Tell us about your place", "أخبرنا عن مكانك"),       sub: t("Share basic info — location, type, and capacity.", "شارك المعلومات الأساسية — الموقع والنوع والسعة.") },
                  { n: 2, title: t("Make it stand out", "اجعله مميزاً"),                 sub: t("Add photos, a catchy title, and description.", "أضف صوراً وعنواناً جذاباً ووصفاً.") },
                  { n: 3, title: t("Finish up and publish", "أنهِ وانشر"),               sub: t("Set your price and publish whenever you're ready.", "حدد سعرك وانشر متى كنت جاهزاً.") },
                ].map(({ n, title, sub }) => (
                  <div key={n} className="flex items-start gap-5 py-5 border-b border-zinc-100 last:border-0">
                    <div className="w-9 h-9 rounded-full bg-zinc-900 text-white font-black text-base flex items-center justify-center flex-shrink-0">{n}</div>
                    <div>
                      <p className="font-bold text-base" style={{ fontFamily: "var(--font-headline)" }}>{title}</p>
                      <p className="text-zinc-500 text-sm mt-0.5">{sub}</p>
                    </div>
                  </div>
                ))}
              </div>
              <div style={{ animation: "hFadeUp .5s cubic-bezier(.22,1,.36,1) .32s both" }} className="mt-10">
                <button
                  onClick={() => setStarted(true)}
                  className="w-full bg-zinc-900 text-white font-bold py-4 rounded-2xl text-base hover:bg-zinc-700 active:scale-[.98] transition-all shadow-md"
                  style={{ fontFamily: "var(--font-headline)" }}
                >
                  {t("Get started", "ابدأ الآن")}
                </button>
              </div>
            </div>
          </div>

          {/* Right – animated house */}
          <div
            className="w-full md:w-[54%] flex items-center justify-center p-6 md:p-10 order-1 md:order-2 min-h-[300px]"
            style={{ background: "linear-gradient(160deg,#fff7ed 0%,#fef3c7 55%,#fde68a 100%)" }}
          >
            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 480 400"
              style={{ width: "100%", maxWidth: 520, maxHeight: 440, overflow: "visible" }}>
              <defs>
                <radialGradient id="wg1" cx="50%" cy="50%" r="65%">
                  <stop offset="0%"   stopColor="#fef9c3"/>
                  <stop offset="100%" stopColor="#fde68a"/>
                </radialGradient>
                <radialGradient id="wg2" cx="50%" cy="50%" r="65%">
                  <stop offset="0%"   stopColor="#fef9c3"/>
                  <stop offset="100%" stopColor="#fde68a"/>
                </radialGradient>
                <filter id="glow" x="-30%" y="-30%" width="160%" height="160%">
                  <feGaussianBlur in="SourceGraphic" stdDeviation="5" result="b"/>
                  <feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge>
                </filter>
                <filter id="houseShadow" x="-6%" y="-4%" width="112%" height="116%">
                  <feDropShadow dx="0" dy="5" stdDeviation="8" floodColor="#1b1c1c" floodOpacity=".08"/>
                </filter>
              </defs>

              {/* Sun */}
              <circle className="h-sun" cx="62" cy="62" r="38" fill="#fef08a" opacity=".9"/>
              <circle cx="62" cy="62" r="28" fill="#fde047"/>

              {/* Ground */}
              <rect className="h-ground" x="0" y="308" width="480" height="92" fill="#bbf7d0"/>
              <rect className="h-ground" x="0" y="308" width="480" height="7"  fill="#86efac"/>

              {/* Garden path */}
              <rect className="h-gpath" x="204" y="312" width="72" height="88" fill="#e2e8f0" rx="2"/>
              <rect className="h-gpath" x="209" y="318" width="28" height="32" rx="3" fill="#cbd5e1"/>
              <rect className="h-gpath" x="243" y="318" width="28" height="32" rx="3" fill="#cbd5e1"/>
              <rect className="h-gpath" x="209" y="356" width="28" height="32" rx="3" fill="#cbd5e1"/>
              <rect className="h-gpath" x="243" y="356" width="28" height="32" rx="3" fill="#cbd5e1"/>

              {/* Left tree */}
              <rect className="h-trunk-l" x="62"  y="240" width="16" height="68" rx="5" fill="#92400e"/>
              <circle className="h-crown-l" cx="70"  cy="218" r="42" fill="#34d399"/>
              <circle className="h-crown-l" cx="50"  cy="234" r="26" fill="#2dd4bf"/>
              <circle className="h-crown-l" cx="90"  cy="230" r="28" fill="#10b981"/>

              {/* Right bush */}
              <rect className="h-trunk-r" x="395" y="255" width="12" height="53" rx="4" fill="#92400e"/>
              <ellipse className="h-bush-r" cx="390" cy="278" rx="36" ry="30" fill="#4ade80"/>
              <ellipse className="h-bush-r" cx="368" cy="290" rx="22" ry="20" fill="#34d399"/>
              <ellipse className="h-bush-r" cx="412" cy="286" rx="24" ry="22" fill="#6ee7b7"/>

              {/* Mailbox */}
              <rect className="h-post" x="354" y="274" width="8"  height="34" rx="3" fill="#9ca3af"/>
              <rect className="h-box"  x="340" y="260" width="34" height="20" rx="7" fill="#FF385C"/>
              <rect className="h-box"  x="353" y="255" width="8"  height="7"  rx="1" fill="#fecaca"/>

              {/* House shadow */}
              <rect className="h-shadow" x="90" y="178" width="300" height="132" rx="8" fill="#1b1c1c" opacity=".07"/>

              {/* House body */}
              <rect className="h-body" x="88" y="175" width="304" height="133" rx="8" fill="white" filter="url(#houseShadow)"/>
              <rect className="h-body" x="88" y="175" width="304" height="6"   rx="0" fill="#f8fafc"/>

              {/* Chimney */}
              <rect className="h-chimney" x="278" y="82"  width="38" height="58" rx="6" fill="#1e293b"/>
              <rect className="h-chimney" x="273" y="76"  width="48" height="12" rx="4" fill="#334155"/>

              {/* Roof */}
              <polygon className="h-roof" points="62,180 240,65 418,180"  fill="#1e293b"/>
              <polygon className="h-roof" points="68,180 240,72 412,180"  fill="#334155"/>
              <line className="h-roof" x1="154" y1="149" x2="195" y2="180" stroke="#1e293b" strokeWidth="1.2" opacity=".45"/>
              <line className="h-roof" x1="112" y1="166" x2="128" y2="180" stroke="#1e293b" strokeWidth="1.2" opacity=".45"/>
              <line className="h-roof" x1="326" y1="149" x2="285" y2="180" stroke="#1e293b" strokeWidth="1.2" opacity=".45"/>
              <line className="h-roof" x1="368" y1="166" x2="352" y2="180" stroke="#1e293b" strokeWidth="1.2" opacity=".45"/>
              <line className="h-roof" x1="240" y1="65"  x2="240" y2="74"  stroke="#475569" strokeWidth="3" strokeLinecap="round"/>

              {/* Left window */}
              <rect className="h-win-l" x="108" y="196" width="82" height="58" rx="8" fill="#e2e8f0"/>
              <rect className="h-win-glow" x="113" y="201" width="72" height="48" rx="6" fill="url(#wg1)" filter="url(#glow)"/>
              <line className="h-win-l" x1="149" y1="201" x2="149" y2="249" stroke="#cbd5e1" strokeWidth="2.5"/>
              <line className="h-win-l" x1="113" y1="225" x2="185" y2="225" stroke="#cbd5e1" strokeWidth="2.5"/>
              <rect className="h-win-l" x="113" y="201" width="16" height="48" rx="2" fill="#fde68a" opacity=".35"/>
              <rect className="h-win-l" x="169" y="201" width="16" height="48" rx="2" fill="#fde68a" opacity=".35"/>

              {/* Right window */}
              <rect className="h-win-r" x="290" y="196" width="82" height="58" rx="8" fill="#e2e8f0"/>
              <rect className="h-win-glow2" x="295" y="201" width="72" height="48" rx="6" fill="url(#wg2)" filter="url(#glow)"/>
              <line className="h-win-r" x1="331" y1="201" x2="331" y2="249" stroke="#cbd5e1" strokeWidth="2.5"/>
              <line className="h-win-r" x1="295" y1="225" x2="367" y2="225" stroke="#cbd5e1" strokeWidth="2.5"/>
              <rect className="h-win-r" x="295" y="201" width="16" height="48" rx="2" fill="#fde68a" opacity=".35"/>
              <rect className="h-win-r" x="351" y="201" width="16" height="48" rx="2" fill="#fde68a" opacity=".35"/>

              {/* Door */}
              <rect className="h-door" x="196" y="224" width="88" height="84" rx="7" fill="#d1d5db"/>
              <path className="h-door" d="M201,308 L201,248 Q201,232 214,232 Q217,228 240,228 Q263,228 266,232 Q279,232 279,248 L279,308 Z" fill="#b45309"/>
              <rect className="h-door" x="209" y="236" width="62" height="28" rx="4" fill="#92400e" opacity=".45"/>
              <rect className="h-door" x="209" y="271" width="62" height="28" rx="4" fill="#92400e" opacity=".45"/>
              <circle className="h-handle" cx="268" cy="272" r="5.5" fill="#fbbf24" filter="url(#glow)"/>
              <rect className="h-step" x="190" y="306" width="100" height="9" rx="4" fill="#fde68a"/>
              <rect className="h-step" x="196" y="306" width="88" height="9" rx="4" fill="none" stroke="#fbbf24" strokeWidth="1.5"/>

              {/* Flowers left */}
              <circle className="h-flowers" cx="44"  cy="307" r="6" fill="#f9a8d4"/>
              <circle className="h-flowers" cx="56"  cy="301" r="5" fill="#fde68a"/>
              <circle className="h-flowers" cx="35"  cy="299" r="4" fill="#86efac"/>
              <rect   className="h-flowers" x="41"   y="307" width="4" height="10" rx="2" fill="#4ade80"/>
              <rect   className="h-flowers" x="53"   y="301" width="4" height="14" rx="2" fill="#4ade80"/>

              {/* Flowers right */}
              <circle className="h-flowers" cx="434" cy="302" r="6" fill="#c084fc"/>
              <circle className="h-flowers" cx="446" cy="308" r="5" fill="#f9a8d4"/>
              <circle className="h-flowers" cx="425" cy="305" r="4" fill="#fde68a"/>
              <rect   className="h-flowers" x="431"  y="302" width="4" height="12" rx="2" fill="#4ade80"/>

              {/* Chimney smoke */}
              <circle className="h-smoke h-smoke-1" cx="297" cy="72" r="11" fill="white" opacity="0"/>
              <circle className="h-smoke h-smoke-2" cx="289" cy="55" r="13" fill="white" opacity="0"/>
              <circle className="h-smoke h-smoke-3" cx="303" cy="40" r="9"  fill="white" opacity="0"/>

              {/* Sparkles */}
              <g className="h-sp1" style={{ transformOrigin: "30px 55px" }}>
                <path d="M30,46 L32.2,52.8 L39,55 L32.2,57.2 L30,64 L27.8,57.2 L21,55 L27.8,52.8 Z" fill="#fbbf24"/>
              </g>
              <g className="h-sp2" style={{ transformOrigin: "438px 88px" }}>
                <path d="M438,80 L439.8,85.8 L445,88 L439.8,90.2 L438,96 L436.2,90.2 L431,88 L436.2,85.8 Z" fill="#f9a8d4"/>
              </g>
              <g className="h-sp3" style={{ transformOrigin: "420px 36px" }}>
                <path d="M420,29 L421.5,33.5 L426,36 L421.5,38.5 L420,43 L418.5,38.5 L414,36 L418.5,33.5 Z" fill="#c084fc"/>
              </g>
              <g className="h-sp4" style={{ transformOrigin: "46px 148px" }}>
                <path d="M46,141 L47.5,145.5 L52,148 L47.5,150.5 L46,155 L44.5,150.5 L40,148 L44.5,145.5 Z" fill="#34d399"/>
              </g>

              {/* Bird */}
              <g className="h-bird" style={{ transformOrigin: "130px 95px" }}>
                <path d="M122,98 Q126,90 130,95 Q134,90 138,98" stroke="#94a3b8" strokeWidth="2" fill="none" strokeLinecap="round"/>
              </g>
            </svg>
          </div>

        <style>{`
          @keyframes hFadeUp    { from{opacity:0;transform:translateY(24px)} to{opacity:1;transform:translateY(0)} }
          @keyframes h-fadeIn   { to { opacity:1; } }
          @keyframes h-growUp   { from{opacity:0;transform:scaleY(0)} to{opacity:1;transform:scaleY(1)} }
          @keyframes h-slideDown{ from{opacity:0;transform:translateY(-28px)} to{opacity:1;transform:translateY(0)} }
          @keyframes h-popScale { from{opacity:0;transform:scale(0.2)} to{opacity:1;transform:scale(1)} }
          @keyframes h-floatSmoke { 0%{opacity:0;transform:translateY(0) scale(.5)} 25%{opacity:.55} 100%{opacity:0;transform:translateY(-36px) scale(1.6)} }
          @keyframes h-twinkle  { 0%,100%{opacity:1;transform:scale(1) rotate(0deg)} 50%{opacity:.3;transform:scale(.65) rotate(25deg)} }
          @keyframes h-sparkIn  { from{opacity:0;transform:scale(0) rotate(-45deg)} to{opacity:1;transform:scale(1) rotate(0deg)} }
          @keyframes h-glowPulse{ 0%,100%{opacity:.85} 50%{opacity:1} }
          @keyframes h-birdFly  { from{transform:translateX(0)} to{transform:translateX(60px)} }
          @keyframes h-sunRise  { from{opacity:0;transform:translateY(18px)} to{opacity:1;transform:translateY(0)} }

          .h-sky,.h-ground,.h-gpath,.h-body,.h-shadow,
          .h-chimney,.h-roof,.h-win-l,.h-win-r,
          .h-door,.h-handle,.h-step,
          .h-trunk-l,.h-crown-l,.h-trunk-r,.h-bush-r,
          .h-post,.h-box,.h-flowers,
          .h-spark,.h-smoke { opacity:0; }

          .h-ground  { animation: h-fadeIn  .5s ease .15s both; }
          .h-gpath   { animation: h-fadeIn  .4s ease .35s both; }
          .h-shadow  { animation: h-growUp .5s cubic-bezier(.34,1.2,.64,1) .55s both; transform-origin: 50% 100%; }
          .h-body    { animation: h-growUp .55s cubic-bezier(.34,1.2,.64,1) .6s both;  transform-origin: 50% 100%; }
          .h-chimney { animation: h-growUp .38s cubic-bezier(.34,1.2,.64,1) .52s both; transform-origin: 50% 100%; }
          .h-roof    { animation: h-slideDown .5s cubic-bezier(.34,1.2,.64,1) 1.0s both; }
          .h-win-l   { animation: h-popScale .42s cubic-bezier(.34,1.56,.64,1) 1.3s both;  transform-origin: 50% 50%; }
          .h-win-r   { animation: h-popScale .42s cubic-bezier(.34,1.56,.64,1) 1.48s both; transform-origin: 50% 50%; }
          .h-win-glow  { animation: h-popScale .42s cubic-bezier(.34,1.56,.64,1) 1.3s both,  h-glowPulse 2.5s ease 2s infinite;   transform-origin: 50% 50%; }
          .h-win-glow2 { animation: h-popScale .42s cubic-bezier(.34,1.56,.64,1) 1.48s both, h-glowPulse 2.5s ease 2.2s infinite; transform-origin: 50% 50%; }
          .h-door    { animation: h-growUp .45s cubic-bezier(.34,1.56,.64,1) 1.62s both; transform-origin: 50% 100%; }
          .h-handle  { animation: h-popScale .3s cubic-bezier(.34,1.56,.64,1) 1.88s both; transform-origin: 50% 50%; }
          .h-step    { animation: h-popScale .3s ease 1.72s both; transform-origin: 50% 50%; }
          .h-trunk-l { animation: h-growUp .38s ease 1.85s both; transform-origin: 50% 100%; }
          .h-crown-l { animation: h-popScale .5s cubic-bezier(.34,1.56,.64,1) 1.95s both; transform-origin: 50% 100%; }
          .h-trunk-r { animation: h-growUp .38s ease 2.0s  both; transform-origin: 50% 100%; }
          .h-bush-r  { animation: h-popScale .5s cubic-bezier(.34,1.56,.64,1) 2.05s both; transform-origin: 50% 100%; }
          .h-post    { animation: h-growUp .3s ease 2.1s both; transform-origin: 50% 100%; }
          .h-box     { animation: h-popScale .4s cubic-bezier(.34,1.56,.64,1) 2.15s both; transform-origin: 50% 50%; }
          .h-flowers { animation: h-popScale .35s cubic-bezier(.34,1.56,.64,1) 2.22s both; transform-origin: 50% 100%; }
          .h-sun     { animation: h-sunRise .6s cubic-bezier(.34,1.56,.64,1) .1s both; }
          .h-smoke-1 { animation: h-floatSmoke 2.8s ease-in 2.6s infinite; }
          .h-smoke-2 { animation: h-floatSmoke 2.8s ease-in 3.1s infinite; }
          .h-smoke-3 { animation: h-floatSmoke 2.8s ease-in 3.6s infinite; }
          .h-sp1 { animation: h-sparkIn .5s cubic-bezier(.34,1.56,.64,1) 2.4s both, h-twinkle 2.2s ease 2.9s infinite; }
          .h-sp2 { animation: h-sparkIn .5s cubic-bezier(.34,1.56,.64,1) 2.6s both, h-twinkle 2.6s ease 3.1s infinite; }
          .h-sp3 { animation: h-sparkIn .5s cubic-bezier(.34,1.56,.64,1) 2.8s both, h-twinkle 2.0s ease 3.3s infinite; }
          .h-sp4 { animation: h-sparkIn .5s cubic-bezier(.34,1.56,.64,1) 2.5s both, h-twinkle 1.8s ease 3.0s infinite; }
          .h-bird { animation: h-fadeIn .4s ease 2.8s both, h-birdFly 4s ease-in-out 3.2s infinite alternate; }
          @keyframes addFadeIn { from{opacity:0;transform:translateY(12px)} to{opacity:1;transform:translateY(0)} }
        `}</style>
        </div>
      )}

      {/* ── Form steps ────────────────────────────────────────── */}
      {started && (
        <div key="form" className="flex flex-col flex-1" style={{ animation: "addFadeIn .3s ease both" }}>

      {/* Progress bar */}
      <div className="h-[3px] bg-zinc-100 sticky top-[72px] z-40">
        <div className="h-full bg-zinc-900 rounded-full transition-all duration-500" style={{ width: `${(step / (STEPS.length - 1)) * 100}%` }} />
      </div>

      <main className="max-w-2xl mx-auto px-4 py-12 flex-1 w-full">
        {/* Step dots */}
        <div className="flex items-center gap-2 mb-10">
          {STEPS.map((s, i) => (
            <div key={s} className="flex items-center gap-2">
              <div
                className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold transition-all ${
                  i < step
                    ? "bg-[#ba0036] text-white"
                    : i === step
                    ? "bg-zinc-900 text-white"
                    : "bg-zinc-200 text-zinc-500"
                }`}
              >
                {i < step ? (
                  <span className="material-symbols-outlined text-sm">check</span>
                ) : (
                  i + 1
                )}
              </div>
              {i < STEPS.length - 1 && (
                <div className={`h-0.5 w-6 ${i < step ? "bg-[#ba0036]" : "bg-zinc-200"}`} />
              )}
            </div>
          ))}
        </div>

        <div className="bg-white border border-zinc-200 rounded-3xl p-8 shadow-sm min-h-80">
          {/* Step 0: Type */}
          {step === 0 && (
            <div>
              <h2 className="text-2xl font-extrabold mb-2" style={{ fontFamily: "var(--font-headline)" }}>
                {t("What type of property is it?", "ما نوع عقارك؟")}
              </h2>
              <p className="text-zinc-500 text-sm mb-6">{t("Choose the best match for your place.", "اختر ما يناسب مكانك.")}</p>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                {TYPES.map((tp) => (
                  <button
                    key={tp.id}
                    onClick={() => update("type", tp.id)}
                    className={`relative flex flex-col items-start gap-3 border-2 rounded-2xl p-5 transition-all text-start hover:border-zinc-900 hover:shadow-md hover:-translate-y-0.5 ${
                      form.type === tp.id
                        ? "border-zinc-900 shadow-[0_0_0_2px_#1b1c1c]"
                        : "border-zinc-200"
                    }`}
                  >
                    {form.type === tp.id && (
                      <div className="absolute top-2.5 end-2.5 w-5 h-5 rounded-full bg-zinc-900 flex items-center justify-center">
                        <span className="material-symbols-outlined text-white text-sm" style={{ fontSize: "14px" }}>check</span>
                      </div>
                    )}
                    <span className="material-symbols-outlined text-2xl">{tp.icon}</span>
                    <span className="text-sm font-semibold" style={{ fontFamily: "var(--font-headline)" }}>
                      {t(tp.label, tp.labelAr)}
                    </span>
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Step 1: Location */}
          {step === 1 && (
            <div className="flex flex-col gap-5">
              <h2 className="text-2xl font-extrabold" style={{ fontFamily: "var(--font-headline)" }}>
                {t("Where is your place located?", "أين يقع عقارك؟")}
              </h2>
              <div>
                <label className="text-xs font-semibold text-zinc-500 mb-1.5 block">{t("City", "المدينة")}</label>
                <select
                  value={form.city}
                  onChange={(e) => update("city", e.target.value)}
                  className="w-full border border-zinc-300 rounded-xl px-4 py-3 text-sm outline-none focus:border-[#ba0036]"
                >
                  <option value="">{t("Select city", "اختر المدينة")}</option>
                  {[
                    { en: "Amman, Jordan", ar: "عمّان، الأردن" },
                    { en: "Irbid, Jordan", ar: "إربد، الأردن" },
                    { en: "Zarqa, Jordan", ar: "الزرقاء، الأردن" },
                    { en: "Aqaba, Jordan", ar: "العقبة، الأردن" },
                    { en: "Madaba, Jordan", ar: "مادبا، الأردن" },
                    { en: "Salt, Jordan", ar: "السلط، الأردن" },
                    { en: "Jerash, Jordan", ar: "جرش، الأردن" },
                    { en: "Ajloun, Jordan", ar: "عجلون، الأردن" },
                    { en: "Karak, Jordan", ar: "الكرك، الأردن" },
                    { en: "Tafilah, Jordan", ar: "الطفيلة، الأردن" },
                    { en: "Ma'an, Jordan", ar: "معان، الأردن" },
                    { en: "Mafraq, Jordan", ar: "المفرق، الأردن" },
                    { en: "Petra, Jordan", ar: "البتراء، الأردن" },
                    { en: "Dead Sea, Jordan", ar: "البحر الميت، الأردن" },
                    { en: "Wadi Rum, Jordan", ar: "وادي رم، الأردن" },
                  ].map((c) => (
                    <option key={c.en} value={c.en}>{t(c.en, c.ar)}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="text-xs font-semibold text-zinc-500 mb-1.5 block">{t("Neighborhood / Street", "الحي / الشارع")}</label>
                <input
                  type="text"
                  value={form.location}
                  onChange={(e) => update("location", e.target.value)}
                  placeholder={t("e.g. Abdoun, 2nd circle...", "مثال: عبدون، الدوار الثاني...")}
                  className="w-full border border-zinc-300 rounded-xl px-4 py-3 text-sm outline-none focus:border-[#ba0036]"
                />
              </div>
              <div>
                <label className="text-xs font-semibold text-zinc-500 mb-1.5 block">{t("Pin location on map", "حدد الموقع على الخريطة")}</label>
                <LocationPicker
                  lat={form.lat}
                  lng={form.lng}
                  city={form.city}
                  lang={lang}
                  onLocationSelect={(lat, lng) => {
                    update("lat", lat);
                    update("lng", lng);
                  }}
                  onAddressResolved={(city, street) => {
                    if (city) update("city", city);
                    if (street) update("location", street);
                  }}
                />
              </div>
            </div>
          )}

          {/* Step 2: Details */}
          {step === 2 && (
            <div className="flex flex-col gap-6">
              <h2 className="text-2xl font-extrabold" style={{ fontFamily: "var(--font-headline)" }}>
                {t("Property details", "تفاصيل العقار")}
              </h2>

              {/* Title */}
              <div>
                <label className="text-xs font-semibold text-zinc-500 mb-1.5 block">{t("Listing title", "عنوان الإعلان")}</label>
                <input
                  type="text"
                  value={form.title}
                  onChange={(e) => update("title", e.target.value)}
                  placeholder={t("e.g. Cozy 2BR apartment near downtown", "مثال: شقة مريحة غرفتين قرب وسط المدينة")}
                  className="w-full border border-zinc-300 rounded-xl px-4 py-3 text-sm outline-none focus:border-[#ba0036]"
                  maxLength={100}
                />
                <p className="text-xs text-zinc-400 mt-1">{t("A short, descriptive title for your listing", "عنوان قصير ووصفي لإعلانك")}</p>
              </div>

              {/* Rooms Section */}
              <div className="bg-zinc-50 rounded-2xl p-5">
                <h3 className="text-sm font-bold text-zinc-700 mb-4 flex items-center gap-2">
                  <span className="material-symbols-outlined text-lg text-[#ba0036]">meeting_room</span>
                  {t("Rooms", "الغرف")}
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {[
                    { label: t("Bedrooms", "غرف النوم"), key: "beds", icon: "bed", min: 1 },
                    { label: t("Bathrooms", "الحمامات"), key: "baths", icon: "bathtub", min: 1 },
                    { label: t("Living rooms", "غرف المعيشة"), key: "livingRooms", icon: "weekend", min: 0 },
                    { label: t("Kitchens", "المطابخ"), key: "kitchens", icon: "kitchen", min: 0 },
                    { label: t("Balconies", "الشرفات"), key: "balconies", icon: "balcony", min: 0 },
                  ].map(({ label, key, icon, min }) => (
                    <div key={key} className="flex items-center justify-between bg-white rounded-xl px-4 py-3 border border-zinc-200">
                      <div className="flex items-center gap-2">
                        <span className="material-symbols-outlined text-zinc-400 text-lg">{icon}</span>
                        <span className="font-medium text-sm text-zinc-700">{label}</span>
                      </div>
                      <div className="flex items-center gap-2.5">
                        <button
                          onClick={() => update(key, Math.max(min, (form as any)[key] - 1))}
                          className="w-7 h-7 rounded-full border border-zinc-300 flex items-center justify-center hover:border-[#ba0036] hover:text-[#ba0036] text-sm transition-colors"
                        >
                          -
                        </button>
                        <span className="font-bold text-sm w-5 text-center">{(form as any)[key]}</span>
                        <button
                          onClick={() => update(key, (form as any)[key] + 1)}
                          className="w-7 h-7 rounded-full border border-zinc-300 flex items-center justify-center hover:border-[#ba0036] hover:text-[#ba0036] text-sm transition-colors"
                        >
                          +
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Property Info Section */}
              <div className="bg-zinc-50 rounded-2xl p-5">
                <h3 className="text-sm font-bold text-zinc-700 mb-4 flex items-center gap-2">
                  <span className="material-symbols-outlined text-lg text-[#ba0036]">info</span>
                  {t("Property info", "معلومات العقار")}
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="text-xs font-semibold text-zinc-500 mb-1.5 block">{t("Area (m²)", "المساحة (م²)")}</label>
                    <input
                      type="number"
                      value={form.area}
                      onChange={(e) => update("area", e.target.value)}
                      placeholder="120"
                      className="w-full border border-zinc-200 bg-white rounded-xl px-4 py-3 text-sm outline-none focus:border-[#ba0036]"
                    />
                  </div>
                  <div>
                    <label className="text-xs font-semibold text-zinc-500 mb-1.5 block">{t("Furnished", "التأثيث")}</label>
                    <select
                      value={form.furnished}
                      onChange={(e) => update("furnished", e.target.value)}
                      className="w-full border border-zinc-200 bg-white rounded-xl px-4 py-3 text-sm outline-none focus:border-[#ba0036]"
                    >
                      <option value="">{t("Select", "اختر")}</option>
                      <option value="furnished">{t("Fully furnished", "مفروشة بالكامل")}</option>
                      <option value="semi">{t("Semi-furnished", "نصف مفروشة")}</option>
                      <option value="unfurnished">{t("Unfurnished", "غير مفروشة")}</option>
                    </select>
                  </div>
                  <div>
                    <label className="text-xs font-semibold text-zinc-500 mb-1.5 block">{t("Floor number", "رقم الطابق")}</label>
                    <input
                      type="number"
                      value={form.floor}
                      onChange={(e) => update("floor", e.target.value)}
                      placeholder={t("e.g. 3", "مثال: 3")}
                      className="w-full border border-zinc-200 bg-white rounded-xl px-4 py-3 text-sm outline-none focus:border-[#ba0036]"
                    />
                  </div>
                  <div>
                    <label className="text-xs font-semibold text-zinc-500 mb-1.5 block">{t("Total floors", "مجموع الطوابق")}</label>
                    <input
                      type="number"
                      value={form.totalFloors}
                      onChange={(e) => update("totalFloors", e.target.value)}
                      placeholder={t("e.g. 5", "مثال: 5")}
                      className="w-full border border-zinc-200 bg-white rounded-xl px-4 py-3 text-sm outline-none focus:border-[#ba0036]"
                    />
                  </div>
                </div>
              </div>

              {/* Description */}
              <div>
                <label className="text-xs font-semibold text-zinc-500 mb-1.5 block">{t("Description", "الوصف")}</label>
                <textarea
                  value={form.description}
                  onChange={(e) => update("description", e.target.value)}
                  rows={5}
                  placeholder={t("Share what makes your place special — features, nearby places, views, condition...", "شارك ما يجعل مكانك مميزاً — المميزات، الأماكن القريبة، الإطلالة، الحالة...")}
                  className="w-full border border-zinc-300 rounded-xl px-4 py-3 text-sm outline-none focus:border-[#ba0036] resize-none"
                />
                <p className="text-xs text-zinc-400 mt-1">{form.description.length}/500 {t("characters", "حرف")}</p>
              </div>
            </div>
          )}

          {/* Step 3: Photos */}
          {step === 3 && (
            <div>
              <h2 className="text-2xl font-extrabold mb-2" style={{ fontFamily: "var(--font-headline)" }}>
                {t("Add some photos of your house", "أضف بعض الصور لمنزلك")}
              </h2>
              <p className="text-zinc-500 text-sm mb-6">
                {t("Choose at least 1 photo.", "اختر صورة واحدة على الأقل.")}
                {form.images.length > 0 && <span className="text-[#ba0036] font-semibold ms-1">({form.images.length} {t("selected", "مختارة")})</span>}
              </p>

              {/* Dropzone */}
              <div
                onDragOver={handleDragOver}
                onDragLeave={handleDragLeave}
                onDrop={handleDrop}
                onClick={triggerFileInput}
                className={`flex flex-col items-center justify-center w-full h-52 border-2 border-dashed rounded-2xl cursor-pointer transition-all ${
                  isDragOver
                    ? "border-[#ba0036] bg-red-50 scale-[1.02]"
                    : "border-zinc-300 bg-zinc-50 hover:border-[#ba0036]"
                }`}
              >
                <span className="material-symbols-outlined text-4xl mb-2" style={{ color: isDragOver ? "#ba0036" : "#d4d4d8" }}>
                  add_photo_alternate
                </span>
                <span className="text-sm font-semibold" style={{ color: isDragOver ? "#ba0036" : "#a1a1aa" }}>
                  {isDragOver ? t("Drop your files here!", "أفلت ملفاتك هنا!") : t("Drag photos or videos here", "اسحب الصور أو الفيديو هنا")}
                </span>
                <span className="text-xs mt-1" style={{ color: isDragOver ? "#ba0036" : "#d4d4d8" }}>
                  {t("or click to browse", "أو انقر للتصفح")}
                </span>

                {/* Hidden file input */}
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*,video/mp4,video/webm,video/quicktime"
                  multiple
                  onChange={handleInputChange}
                  className="hidden"
                  aria-label={t("Upload images and videos", "تحميل الصور والفيديو")}
                />
              </div>

              {/* Image Previews */}
              {form.images.length > 0 && (
                <div className="mt-6">
                  <p className="text-sm font-semibold text-zinc-700 mb-3">{t("Selected media", "الوسائط المختارة")}:</p>
                  <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
                    {form.images.map((url, index) => (
                      <div key={index} className="relative group">
                        {/* Thumbnail */}
                        {mediaFilesRef.current[index]?.type.startsWith("video/") ? (
                          <div className="relative w-full h-28 rounded-lg border border-zinc-200 shadow-sm overflow-hidden bg-zinc-900">
                            <video src={url} className="w-full h-full object-cover" muted />
                            <div className="absolute inset-0 flex items-center justify-center">
                              <span className="material-symbols-outlined text-white text-3xl drop-shadow-lg" style={{ fontVariationSettings: "'FILL' 1" }}>play_circle</span>
                            </div>
                          </div>
                        ) : (
                          <img
                            src={url}
                            alt={`Preview ${index + 1}`}
                            className="w-full h-28 object-cover rounded-lg border border-zinc-200 shadow-sm"
                          />
                        )}

                        {/* Remove Button */}
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            removeImage(index);
                          }}
                          className="absolute top-1 right-1 bg-red-500 text-white rounded-full w-7 h-7 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity shadow-md hover:bg-red-600"
                          title={t("Remove image", "حذف الصورة")}
                        >
                          <span className="material-symbols-outlined text-sm">close</span>
                        </button>

                        {/* Primary Image Badge */}
                        {index === 0 && (
                          <div className="absolute bottom-1 left-1 bg-[#ba0036] text-white text-[10px] font-bold px-2 py-1 rounded-full">
                            {t("Primary", "الرئيسية")}
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Step 4: Pricing */}
          {step === 4 && (
            <div className="flex flex-col gap-5">
              <h2 className="text-2xl font-extrabold" style={{ fontFamily: "var(--font-headline)" }}>
                {t("Set your price", "حدد سعرك")}
              </h2>
              <div>
                <label className="text-xs font-semibold text-zinc-500 mb-1.5 block">{t("Price (JOD)", "السعر (د.أ)")}</label>
                <div className="flex items-center border border-zinc-300 rounded-xl px-4 py-3 focus-within:border-[#ba0036] transition-colors">
                  <span className="text-zinc-500 me-2 text-sm">JOD</span>
                  <input
                    type="number"
                    value={form.price}
                    onChange={(e) => update("price", e.target.value)}
                    placeholder="0"
                    className="flex-1 outline-none text-sm bg-transparent"
                  />
                </div>
              </div>
              <div>
                <label className="text-xs font-semibold text-zinc-500 mb-1.5 block">{t("Period", "الفترة")}</label>
                <select
                  value={form.period}
                  onChange={(e) => update("period", e.target.value)}
                  className="w-full border border-zinc-300 rounded-xl px-4 py-3 text-sm outline-none focus:border-[#ba0036]"
                >
                  <option value="/ month">{t("Per month", "شهرياً")}</option>
                  <option value="/ day">{t("Per day", "يومياً")}</option>
                  <option value="/ night">{t("Per night", "ليلياً")}</option>
                </select>
              </div>
            </div>
          )}

          {/* Step 5: Amenities */}
          {step === 5 && (
            <div>
              <h2 className="text-2xl font-extrabold mb-2" style={{ fontFamily: "var(--font-headline)" }}>
                {t("What does your place offer?", "ماذا يوفر مكانك؟")}
              </h2>
              <p className="text-zinc-500 text-sm mb-6">
                {t("Select all amenities available at your property.", "حدد جميع المرافق المتوفرة في عقارك.")}
                {form.amenities.length > 0 && <span className="text-[#ba0036] font-semibold ms-1">({form.amenities.length} {t("selected", "مختارة")})</span>}
              </p>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                {AMENITIES.map((am) => {
                  const selected = form.amenities.includes(am.id);
                  return (
                    <button
                      key={am.id}
                      onClick={() => {
                        setForm((f) => ({
                          ...f,
                          amenities: selected
                            ? f.amenities.filter((a) => a !== am.id)
                            : [...f.amenities, am.id],
                        }));
                      }}
                      className={`relative flex items-center gap-3 border-2 rounded-2xl p-4 transition-all text-start hover:border-zinc-900 hover:shadow-sm ${
                        selected
                          ? "border-zinc-900 bg-zinc-50 shadow-[0_0_0_1px_#1b1c1c]"
                          : "border-zinc-200"
                      }`}
                    >
                      {selected && (
                        <div className="absolute top-2 end-2 w-4 h-4 rounded-full bg-zinc-900 flex items-center justify-center">
                          <span className="material-symbols-outlined text-white" style={{ fontSize: "12px" }}>check</span>
                        </div>
                      )}
                      <span
                        className={`material-symbols-outlined text-xl ${selected ? "text-zinc-900" : "text-zinc-400"}`}
                        style={{ fontVariationSettings: selected ? "'FILL' 1" : "'FILL' 0" }}
                      >
                        {am.icon}
                      </span>
                      <span className={`text-sm font-medium ${selected ? "text-zinc-900" : "text-zinc-600"}`}>
                        {t(am.label, am.labelAr)}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Step 6: Schedule */}
          {step === 6 && (
            <div className="flex flex-col gap-6">
              <div>
                <h2 className="text-2xl font-extrabold mb-2" style={{ fontFamily: "var(--font-headline)" }}>
                  {t("Set your availability", "حدد فترة الإتاحة")}
                </h2>
                <p className="text-zinc-500 text-sm">
                  {t("Choose when your listing should be visible and bookable.", "اختر متى يجب أن يظهر عقارك ويكون قابلاً للحجز.")}
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="text-xs font-semibold text-zinc-500 mb-1.5 block">{t("Available from", "متاح من")}</label>
                  <input
                    type="date"
                    value={form.availableFrom}
                    min={new Date().toISOString().split("T")[0]}
                    onChange={(e) => update("availableFrom", e.target.value)}
                    className="w-full border border-zinc-300 rounded-xl px-4 py-3 text-sm outline-none focus:border-[#ba0036]"
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold text-zinc-500 mb-1.5 block">{t("Available until", "متاح حتى")}</label>
                  <input
                    type="date"
                    value={form.availableTo}
                    min={form.availableFrom || new Date().toISOString().split("T")[0]}
                    onChange={(e) => update("availableTo", e.target.value)}
                    className="w-full border border-zinc-300 rounded-xl px-4 py-3 text-sm outline-none focus:border-[#ba0036]"
                  />
                </div>
              </div>

              <p className="text-xs text-zinc-400">
                {t("Leave empty for always available.", "اتركها فارغة ليكون متاحاً دائماً.")}
              </p>

              {/* Instant booking toggle */}
              <div className="flex items-center justify-between border border-zinc-200 rounded-2xl p-5">
                <div className="flex items-center gap-3">
                  <span className="material-symbols-outlined text-2xl text-[#ba0036]" style={{ fontVariationSettings: "'FILL' 1" }}>bolt</span>
                  <div>
                    <p className="font-semibold text-sm" style={{ fontFamily: "var(--font-headline)" }}>{t("Instant booking", "حجز فوري")}</p>
                    <p className="text-xs text-zinc-500">{t("Guests can book immediately without approval.", "يمكن للضيوف الحجز فوراً بدون موافقة.")}</p>
                  </div>
                </div>
                <button
                  onClick={() => update("instantBooking", !form.instantBooking)}
                  className={`w-12 h-7 rounded-full transition-all relative ${form.instantBooking ? "bg-[#ba0036]" : "bg-zinc-300"}`}
                >
                  <div className={`w-5 h-5 rounded-full bg-white shadow-md absolute top-1 transition-all ${form.instantBooking ? "end-1" : "start-1"}`} />
                </button>
              </div>

              {/* Preview summary */}
              {(form.availableFrom || form.availableTo) && (
                <div className="bg-zinc-50 rounded-2xl p-4 flex items-start gap-3">
                  <span className="material-symbols-outlined text-xl text-zinc-500">event</span>
                  <div className="text-sm">
                    <p className="font-semibold text-zinc-700">{t("Listing will be visible:", "سيظهر العقار:")}</p>
                    <p className="text-zinc-500 mt-0.5">
                      {form.availableFrom
                        ? `${t("From", "من")} ${new Date(form.availableFrom).toLocaleDateString(lang === "ar" ? "ar-JO" : "en-US", { month: "long", day: "numeric", year: "numeric" })}`
                        : t("From today", "من اليوم")}
                      {form.availableTo
                        ? ` ${t("until", "حتى")} ${new Date(form.availableTo).toLocaleDateString(lang === "ar" ? "ar-JO" : "en-US", { month: "long", day: "numeric", year: "numeric" })}`
                        : ` — ${t("no end date", "بدون تاريخ انتهاء")}`}
                    </p>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Step 7: Publish */}
          {step === 7 && (
            <div className="flex flex-col items-center text-center py-6 gap-4">
              <span className="material-symbols-outlined text-6xl text-[#ba0036]" style={{ fontVariationSettings: "'FILL' 1" }}>
                celebration
              </span>
              <h2 className="text-2xl font-extrabold" style={{ fontFamily: "var(--font-headline)" }}>
                {t("Ready to publish!", "جاهز للنشر!")}
              </h2>
              <p className="text-zinc-500 text-sm max-w-xs">
                {t(
                  "Review your listing and publish it to start receiving guests.",
                  "راجع عقارك وانشره لتبدأ باستقبال الضيوف."
                )}
              </p>
              <div className="bg-zinc-50 rounded-2xl p-4 w-full text-start space-y-2 text-sm mt-2">
                <div className="flex justify-between"><span className="text-zinc-500">{t("Title", "العنوان")}</span><span className="font-semibold truncate max-w-[200px]">{form.title}</span></div>
                <div className="flex justify-between"><span className="text-zinc-500">{t("Type", "النوع")}</span><span className="font-semibold">{TYPES.find(tp => tp.id === form.type) ? t(form.type, TYPES.find(tp => tp.id === form.type)!.labelAr) : form.type}</span></div>
                <div className="flex justify-between"><span className="text-zinc-500">{t("City", "المدينة")}</span><span className="font-semibold">{form.city}</span></div>
                <div className="flex justify-between"><span className="text-zinc-500">{t("Bedrooms", "غرف النوم")}</span><span className="font-semibold">{form.beds}</span></div>
                <div className="flex justify-between"><span className="text-zinc-500">{t("Price", "السعر")}</span><span className="font-semibold">{form.price} JOD {t(form.period, form.period === "/ month" ? "/ شهر" : form.period === "/ day" ? "/ يوم" : "/ ليلة")}</span></div>
                {form.amenities.length > 0 && (
                  <div className="flex justify-between"><span className="text-zinc-500">{t("Amenities", "المرافق")}</span><span className="font-semibold">{form.amenities.length} {t("selected", "مختارة")}</span></div>
                )}
                {form.availableFrom && (
                  <div className="flex justify-between"><span className="text-zinc-500">{t("Available from", "متاح من")}</span><span className="font-semibold">{form.availableFrom}</span></div>
                )}
                {form.availableTo && (
                  <div className="flex justify-between"><span className="text-zinc-500">{t("Until", "حتى")}</span><span className="font-semibold">{form.availableTo}</span></div>
                )}
                <div className="flex justify-between"><span className="text-zinc-500">{t("Instant booking", "حجز فوري")}</span><span className="font-semibold">{form.instantBooking ? t("Yes", "نعم") : t("No", "لا")}</span></div>
              </div>
            </div>
          )}
        </div>

        {/* Navigation buttons */}
        <div className="flex justify-between mt-6 gap-4">
          {step > 0 ? (
            <button
              onClick={prev}
              className="flex items-center gap-2 border border-zinc-300 rounded-xl px-6 py-3 font-semibold text-sm hover:bg-zinc-50 transition-colors"
              style={{ fontFamily: "var(--font-headline)" }}
            >
              <span className="material-symbols-outlined text-base">{lang === "ar" ? "arrow_forward" : "arrow_back"}</span>
              {t("Back", "رجوع")}
            </button>
          ) : (
            <div />
          )}
          {step < STEPS.length - 1 ? (
            <button
              onClick={next}
              className="flex items-center gap-2 bg-zinc-900 text-white rounded-xl px-6 py-3 font-semibold text-sm hover:bg-zinc-700 transition-colors ms-auto"
              style={{ fontFamily: "var(--font-headline)" }}
            >
              {t("Next", "التالي")}
              <span className="material-symbols-outlined text-base">{lang === "ar" ? "arrow_back" : "arrow_forward"}</span>
            </button>
          ) : (
            <button
              onClick={publish}
              disabled={publishing}
              className="flex items-center gap-2 bg-[#ba0036] text-white rounded-xl px-8 py-3 font-bold text-sm hover:bg-[#920029] transition-colors shadow-lg shadow-red-100 ms-auto disabled:opacity-60 disabled:cursor-not-allowed"
              style={{ fontFamily: "var(--font-headline)" }}
            >
              {publishing ? (
                <>
                  <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  {t("Publishing…", "جارٍ النشر…")}
                </>
              ) : (
                <>
                  <span className="material-symbols-outlined text-base">publish</span>
                  {t("Publish Listing", "نشر العقار")}
                </>
              )}
            </button>
          )}
        </div>
      </main>
        </div>
      )}

      {/* Success celebration modal */}
      <SuccessModal
        open={showSuccessModal}
        onClose={() => {
          setShowSuccessModal(false);
          router.push("/");
        }}
        title={t("Listing Published!", "تم نشر العقار!")}
        subtitle={t(
          "Your property is now live and visible to potential tenants. You can manage it from your profile.",
          "عقارك الآن مباشر ومرئي للمستأجرين المحتملين. يمكنك إدارته من ملفك الشخصي."
        )}
        buttonText={t("View Homepage", "عرض الصفحة الرئيسية")}
      />
    </div>
  );
}
