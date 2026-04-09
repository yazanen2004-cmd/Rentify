"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { useAppStore } from "@/store/useAppStore";

type Panel = "profile" | "security" | "notifications" | "payments" | "danger";

export default function AccountSettingsPage() {
  const router = useRouter();
  const { lang, user, setUser, updateUser, logout } = useAppStore();
  const t = (en: string, ar: string) => (lang === "ar" ? ar : en);

  const [panel, setPanel] = useState<Panel>("profile");
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [dob, setDob] = useState("");
  const [bio, setBio] = useState("");
  const [toast, setToast] = useState("");
  const [curPw, setCurPw] = useState("");
  const [newPw, setNewPw] = useState("");
  const [confirmPw, setConfirmPw] = useState("");
  const [twofa, setTwofa] = useState(false);
  const [deleteModal, setDeleteModal] = useState(false);

  const [notifs, setNotifs] = useState({
    booking_confirmed: true,
    booking_cancelled: true,
    new_message: true,
    promotions: false,
    newsletter: false,
  });

  useEffect(() => {
    if (!user) { router.push("/login"); return; }
    const parts = user.name.split(" ");
    setFirstName(parts[0] || "");
    setLastName(parts.slice(1).join(" ") || "");
    setEmail(user.email);
    setPhone(user.phone || "");
    setBio(user.bio || "");
  }, [user, router]);

  if (!user) return null;

  function showToast(msg: string) {
    setToast(msg);
    setTimeout(() => setToast(""), 2500);
  }

  async function saveProfile() {
    if (!user?.id) return;
    const apiBase = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";
    const token = useAppStore.getState().token;
    try {
      const res = await fetch(`${apiBase}/api/settings/profile`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        body: JSON.stringify({ name: `${firstName} ${lastName}`.trim(), email, phone, bio }),
      });
      if (res.ok) {
        updateUser({ name: `${firstName} ${lastName}`.trim(), email, phone, bio });
        showToast(t("Changes saved!", "تم حفظ التغييرات!"));
      } else {
        showToast(t("Failed to save changes.", "فشل حفظ التغييرات."));
      }
    } catch {
      showToast(t("Server unavailable.", "الخادم غير متاح."));
    }
  }

  function savePassword() {
    if (!curPw || !newPw || !confirmPw) {
      showToast(t("Please fill in all fields.", "يرجى تعبئة جميع الحقول."));
      return;
    }
    if (newPw !== confirmPw) {
      showToast(t("Passwords do not match.", "كلمتا المرور غير متطابقتين."));
      return;
    }
    if (newPw.length < 8) {
      showToast(t("Password must be at least 8 characters.", "يجب أن تكون كلمة المرور 8 أحرف على الأقل."));
      return;
    }
    setCurPw(""); setNewPw(""); setConfirmPw("");
    showToast(t("Password updated!", "تم تحديث كلمة المرور!"));
  }

  const NAV_ITEMS: { id: Panel; icon: string; label: string; labelAr: string }[] = [
    { id: "profile",       icon: "person",         label: "Personal Info",          labelAr: "المعلومات الشخصية" },
    { id: "security",      icon: "lock",            label: "Password & Security",    labelAr: "كلمة المرور والأمان" },
    { id: "notifications", icon: "notifications",   label: "Notifications",          labelAr: "الإشعارات" },
    { id: "payments",      icon: "wallet",          label: "Payment Methods",        labelAr: "طرق الدفع" },
  ];

  return (
    <div className="bg-[#fcf9f8] min-h-screen flex flex-col">
      {/* Header */}
      <header className="bg-white border-b border-zinc-200 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 h-16 flex items-center gap-4">
          {/* Left Group: Back Button + Logo */}
          <div className="flex items-center gap-3">
            {/* Back Arrow Button (Icon Only) */}
            <button
              onClick={() => router.push("/")}
              className="flex items-center justify-center w-10 h-10 text-sm font-semibold border border-zinc-200 hover:border-zinc-800 rounded-full transition"
              title={t("Back to Home", "العودة للرئيسية")}
            >
              <span className="material-symbols-outlined text-base">{lang === "ar" ? "arrow_forward" : "arrow_back"}</span>
            </button>

            {/* Logo */}
            <Link
              href="/"
              className="text-[#FF385C] text-2xl font-bold tracking-tighter flex items-center gap-1"
              style={{ fontFamily: "var(--font-headline)" }}
            >
              <span className="material-symbols-outlined text-3xl" style={{ fontVariationSettings: "'FILL' 1" }}>bedtime</span>
              <span className="hidden sm:inline">Rentify</span>
            </Link>
          </div>

          {/* Spacer */}
          <div className="flex-grow" />

          {/* Right Group: User Email */}
          <div className="flex items-center justify-end">
            <span className="hidden sm:block text-sm text-zinc-500 font-medium">{user.email}</span>
          </div>
        </div>
      </header>

      <main className="flex-1 max-w-7xl mx-auto w-full px-4 py-10">
        <h1 className="text-3xl font-extrabold mb-8" style={{ fontFamily: "var(--font-headline)" }}>
          {t("Account Settings", "إعدادات الحساب")}
        </h1>

        <div className="flex flex-col md:flex-row gap-8">
          {/* Sidebar */}
          <aside className="md:w-60 shrink-0">
            {/* Avatar summary */}
            <div className="bg-white rounded-2xl border border-zinc-200 p-5 mb-4 flex flex-col items-center text-center gap-2">
              <div className="w-20 h-20 rounded-full bg-[#ba0036] flex items-center justify-center text-white text-3xl font-bold select-none">
                {user.name.slice(0, 1).toUpperCase()}
              </div>
              <div>
                <p className="font-bold text-sm" style={{ fontFamily: "var(--font-headline)" }}>{user.name}</p>
                <p className="text-xs text-zinc-500 truncate max-w-[160px]">{user.email}</p>
              </div>
            </div>

            {/* Nav items */}
            <nav className="bg-white rounded-2xl border border-zinc-200 p-2 flex flex-col gap-1">
              {NAV_ITEMS.map((item) => (
                <button
                  key={item.id}
                  onClick={() => setPanel(item.id)}
                  className={`flex items-center gap-3 px-4 py-3 text-sm w-full text-start rounded-xl transition-all ${
                    panel === item.id
                      ? "bg-red-50 text-[#ba0036] font-bold"
                      : "hover:bg-zinc-100 text-zinc-700 font-semibold"
                  }`}
                >
                  <span className="material-symbols-outlined text-xl">{item.icon}</span>
                  {t(item.label, item.labelAr)}
                </button>
              ))}
              <div className="border-t border-zinc-100 my-1" />
              <button
                onClick={() => setPanel("danger")}
                className={`flex items-center gap-3 px-4 py-3 text-sm w-full text-start rounded-xl transition-all ${
                  panel === "danger" ? "bg-red-50 text-red-600 font-bold" : "text-red-500 hover:bg-zinc-100 font-semibold"
                }`}
              >
                <span className="material-symbols-outlined text-xl">delete_forever</span>
                {t("Delete Account", "حذف الحساب")}
              </button>
            </nav>
          </aside>

          {/* Panels */}
          <div className="flex-1 min-w-0">

            {/* Personal Info */}
            {panel === "profile" && (
              <div className="bg-white rounded-2xl border border-zinc-200 p-8">
                <h2 className="text-xl font-bold mb-1" style={{ fontFamily: "var(--font-headline)" }}>
                  {t("Personal Information", "المعلومات الشخصية")}
                </h2>
                <p className="text-zinc-500 text-sm mb-7">{t("Update your name, contact info, and a short bio.", "حدّث اسمك ومعلومات الاتصال ونبذة قصيرة.")}</p>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                  <div>
                    <label className="block text-xs font-semibold text-zinc-500 uppercase tracking-wider mb-1.5">{t("First Name", "الاسم الأول")}</label>
                    <input value={firstName} onChange={(e) => setFirstName(e.target.value)} placeholder={t("First name", "الاسم الأول")}
                      className="w-full border border-zinc-300 rounded-xl px-4 py-3 text-sm outline-none focus:border-[#ba0036] focus:ring-2 focus:ring-[#ba0036]/10 transition-all" />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-zinc-500 uppercase tracking-wider mb-1.5">{t("Last Name", "اسم العائلة")}</label>
                    <input value={lastName} onChange={(e) => setLastName(e.target.value)} placeholder={t("Last name", "اسم العائلة")}
                      className="w-full border border-zinc-300 rounded-xl px-4 py-3 text-sm outline-none focus:border-[#ba0036] focus:ring-2 focus:ring-[#ba0036]/10 transition-all" />
                  </div>
                  <div className="sm:col-span-2">
                    <label className="block text-xs font-semibold text-zinc-500 uppercase tracking-wider mb-1.5">{t("Email Address", "البريد الإلكتروني")}</label>
                    <div className="relative">
                      <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="your@email.com"
                        className="w-full border border-zinc-300 rounded-xl px-4 py-3 text-sm outline-none focus:border-[#ba0036] focus:ring-2 focus:ring-[#ba0036]/10 transition-all pe-10" />
                      <span className="material-symbols-outlined absolute end-3 top-1/2 -translate-y-1/2 text-zinc-400 text-lg">mail</span>
                    </div>
                    <p className="text-xs text-zinc-500 mt-1">{t("Changing your email requires re-verification.", "تغيير بريدك الإلكتروني يتطلب إعادة التحقق.")}</p>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-zinc-500 uppercase tracking-wider mb-1.5">{t("Phone Number", "رقم الهاتف")}</label>
                    <input type="tel" value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="07XXXXXXXX"
                      className="w-full border border-zinc-300 rounded-xl px-4 py-3 text-sm outline-none focus:border-[#ba0036] focus:ring-2 focus:ring-[#ba0036]/10 transition-all" />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-zinc-500 uppercase tracking-wider mb-1.5">{t("Date of Birth", "تاريخ الميلاد")}</label>
                    <input type="date" value={dob} onChange={(e) => setDob(e.target.value)}
                      className="w-full border border-zinc-300 rounded-xl px-4 py-3 text-sm outline-none focus:border-[#ba0036] focus:ring-2 focus:ring-[#ba0036]/10 transition-all" />
                  </div>
                  <div className="sm:col-span-2">
                    <label className="block text-xs font-semibold text-zinc-500 uppercase tracking-wider mb-1.5">{t("Bio", "نبذة عني")}</label>
                    <textarea value={bio} onChange={(e) => setBio(e.target.value.slice(0, 200))} rows={3}
                      placeholder={t("Tell hosts and guests a little about yourself…", "أخبر المضيفين والضيوف قليلاً عنك...")}
                      className="w-full border border-zinc-300 rounded-xl px-4 py-3 text-sm outline-none focus:border-[#ba0036] focus:ring-2 focus:ring-[#ba0036]/10 transition-all resize-none" />
                    <p className="text-xs text-zinc-400 mt-1 text-end">{bio.length} / 200</p>
                  </div>
                </div>

                <div className="flex justify-end gap-3 mt-8 pt-6 border-t border-zinc-100">
                  <button onClick={() => {
                    const parts = user.name.split(" ");
                    setFirstName(parts[0] || ""); setLastName(parts.slice(1).join(" ") || "");
                    setEmail(user.email); setPhone(user.phone || ""); setBio(user.bio || "");
                  }} className="px-5 py-2.5 text-sm font-semibold border border-zinc-300 rounded-xl hover:bg-zinc-50 transition-all">
                    {t("Cancel", "إلغاء")}
                  </button>
                  <button onClick={saveProfile} className="px-6 py-2.5 text-sm font-bold bg-[#ba0036] text-white rounded-xl hover:bg-[#9a002e] transition-all flex items-center gap-2">
                    <span className="material-symbols-outlined text-base">save</span>
                    {t("Save Changes", "حفظ التغييرات")}
                  </button>
                </div>
              </div>
            )}

            {/* Password & Security */}
            {panel === "security" && (
              <div className="flex flex-col gap-5">
                <div className="bg-white rounded-2xl border border-zinc-200 p-8">
                  <h2 className="text-xl font-bold mb-1" style={{ fontFamily: "var(--font-headline)" }}>
                    {t("Change Password", "تغيير كلمة المرور")}
                  </h2>
                  <p className="text-zinc-500 text-sm mb-7">{t("Use at least 8 characters with a mix of letters and numbers.", "استخدم 8 أحرف على الأقل تجمع بين الحروف والأرقام.")}</p>

                  <div className="space-y-5 max-w-md">
                    {[
                      { id: "cur", label: t("Current Password", "كلمة المرور الحالية"), val: curPw, set: setCurPw },
                      { id: "new", label: t("New Password", "كلمة المرور الجديدة"), val: newPw, set: setNewPw },
                      { id: "conf", label: t("Confirm New Password", "تأكيد كلمة المرور الجديدة"), val: confirmPw, set: setConfirmPw },
                    ].map(({ id, label, val, set }) => (
                      <PwField key={id} label={label} value={val} onChange={set} />
                    ))}
                  </div>

                  <div className="flex justify-end gap-3 mt-8 pt-6 border-t border-zinc-100">
                    <button onClick={savePassword} className="px-6 py-2.5 text-sm font-bold bg-[#ba0036] text-white rounded-xl hover:bg-[#9a002e] transition-all flex items-center gap-2">
                      <span className="material-symbols-outlined text-base">lock_reset</span>
                      {t("Update Password", "تحديث كلمة المرور")}
                    </button>
                  </div>
                </div>

                <div className="bg-white rounded-2xl border border-zinc-200 p-8">
                  <h2 className="text-xl font-bold mb-1" style={{ fontFamily: "var(--font-headline)" }}>
                    {t("Two-Factor Authentication", "المصادقة الثنائية")}
                  </h2>
                  <p className="text-zinc-500 text-sm mb-6">{t("Add an extra layer of security to your account.", "أضف طبقة أمان إضافية لحسابك.")}</p>
                  <div className="flex items-center justify-between p-4 bg-zinc-50 rounded-xl">
                    <div className="flex items-center gap-3">
                      <span className="material-symbols-outlined text-[#ba0036] text-2xl">phonelink_lock</span>
                      <div>
                        <p className="font-semibold text-sm">{t("SMS Authentication", "التحقق عبر SMS")}</p>
                        <p className="text-xs text-zinc-500">{t("Receive a code on your phone for every login", "استلم رمزاً على هاتفك عند كل تسجيل دخول")}</p>
                      </div>
                    </div>
                    <label className="relative inline-flex items-center cursor-pointer">
                      <input type="checkbox" checked={twofa} onChange={(e) => setTwofa(e.target.checked)} className="sr-only" />
                      <div className={`w-11 h-6 rounded-full transition-colors ${twofa ? "bg-[#ba0036]" : "bg-zinc-300"}`}>
                        <div className={`absolute top-0.5 start-0.5 w-5 h-5 bg-white rounded-full shadow transition-transform ${twofa ? "ltr:translate-x-5 rtl:-translate-x-5" : "translate-x-0"}`} />
                      </div>
                    </label>
                  </div>
                </div>
              </div>
            )}

            {/* Notifications */}
            {panel === "notifications" && (
              <div className="bg-white rounded-2xl border border-zinc-200 p-8">
                <h2 className="text-xl font-bold mb-1" style={{ fontFamily: "var(--font-headline)" }}>
                  {t("Notification Preferences", "تفضيلات الإشعارات")}
                </h2>
                <p className="text-zinc-500 text-sm mb-7">{t("Choose what Rentify contacts you about and how.", "اختر ما تريد أن تُخطر به من رينتيفاي.")}</p>

                <div className="space-y-3">
                  <p className="text-xs font-bold uppercase tracking-widest text-zinc-400 pt-2">{t("Bookings", "الحجوزات")}</p>
                  {[
                    { key: "booking_confirmed" as keyof typeof notifs, label: t("Booking confirmed", "تأكيد الحجز") },
                    { key: "booking_cancelled" as keyof typeof notifs, label: t("Booking cancelled", "إلغاء الحجز") },
                    { key: "new_message" as keyof typeof notifs, label: t("New message from host/guest", "رسالة جديدة من مضيف/ضيف") },
                  ].map(({ key, label }) => (
                    <NotifRow key={key} label={label} checked={notifs[key]} onChange={(v) => setNotifs({ ...notifs, [key]: v })} />
                  ))}
                  <p className="text-xs font-bold uppercase tracking-widest text-zinc-400 pt-4">{t("Account & Promotions", "الحساب والعروض")}</p>
                  {[
                    { key: "promotions" as keyof typeof notifs, label: t("Special offers and promotions", "العروض والتخفيضات الخاصة") },
                    { key: "newsletter" as keyof typeof notifs, label: t("Rentify newsletter", "نشرة رينتيفاي الإخبارية") },
                  ].map(({ key, label }) => (
                    <NotifRow key={key} label={label} checked={notifs[key]} onChange={(v) => setNotifs({ ...notifs, [key]: v })} />
                  ))}
                </div>

                <div className="flex justify-end mt-8 pt-6 border-t border-zinc-100">
                  <button onClick={() => showToast(t("Preferences saved!", "تم حفظ التفضيلات!"))} className="px-6 py-2.5 text-sm font-bold bg-[#ba0036] text-white rounded-xl hover:bg-[#9a002e] transition-all flex items-center gap-2">
                    <span className="material-symbols-outlined text-base">save</span>
                    {t("Save Preferences", "حفظ التفضيلات")}
                  </button>
                </div>
              </div>
            )}

            {/* Payment Methods */}
            {panel === "payments" && (
              <div className="bg-white rounded-2xl border border-zinc-200 p-8">
                <h2 className="text-xl font-bold mb-1" style={{ fontFamily: "var(--font-headline)" }}>
                  {t("Payment Methods", "طرق الدفع")}
                </h2>
                <p className="text-zinc-500 text-sm mb-7">{t("Your saved payment methods. All data is encrypted.", "طرق الدفع المحفوظة لديك. جميع البيانات مشفّرة.")}</p>

                <div className="flex flex-col items-center justify-center py-12 gap-3 text-center border-2 border-dashed border-zinc-200 rounded-2xl">
                  <span className="material-symbols-outlined text-4xl text-zinc-300">credit_card</span>
                  <p className="text-sm text-zinc-400 font-semibold">{t("No payment methods saved yet.", "لا توجد طرق دفع محفوظة بعد.")}</p>
                  <button className="flex items-center gap-2 text-sm font-bold text-[#ba0036] border border-[#ba0036]/30 bg-red-50 hover:bg-red-100 px-5 py-3 rounded-xl transition-all mt-2">
                    <span className="material-symbols-outlined text-lg">add_card</span>
                    {t("Add Payment Method", "إضافة طريقة دفع")}
                  </button>
                </div>
              </div>
            )}

            {/* Danger Zone */}
            {panel === "danger" && (
              <div className="bg-white rounded-2xl border border-red-200 p-8">
                <div className="flex items-start gap-4 mb-8">
                  <div className="w-12 h-12 bg-red-100 rounded-xl flex items-center justify-center shrink-0 text-red-500">
                    <span className="material-symbols-outlined text-2xl">warning</span>
                  </div>
                  <div>
                    <h2 className="text-xl font-bold text-red-600 mb-1" style={{ fontFamily: "var(--font-headline)" }}>
                      {t("Danger Zone", "منطقة الخطر")}
                    </h2>
                    <p className="text-zinc-500 text-sm">{t("The following actions are permanent and cannot be undone.", "الإجراءات التالية دائمة ولا يمكن التراجع عنها.")}</p>
                  </div>
                </div>

                <div className="space-y-4">
                  <div className="flex items-center justify-between p-5 border border-red-100 rounded-2xl bg-red-50/50">
                    <div>
                      <p className="font-bold text-sm" style={{ fontFamily: "var(--font-headline)" }}>{t("Log out of all devices", "تسجيل الخروج من جميع الأجهزة")}</p>
                      <p className="text-xs text-zinc-500 mt-0.5">{t("Revokes all active sessions across all devices.", "إلغاء جميع الجلسات النشطة على جميع الأجهزة.")}</p>
                    </div>
                    <button onClick={() => { logout(); router.push("/"); }} className="shrink-0 text-sm font-bold border border-red-300 text-red-600 px-4 py-2 rounded-xl hover:bg-red-100 transition-all">
                      {t("Log Out All", "تسجيل خروج الكل")}
                    </button>
                  </div>
                  <div className="flex items-center justify-between p-5 border border-red-200 rounded-2xl bg-red-50">
                    <div>
                      <p className="font-bold text-sm text-red-700" style={{ fontFamily: "var(--font-headline)" }}>{t("Delete account permanently", "حذف الحساب نهائياً")}</p>
                      <p className="text-xs text-zinc-500 mt-0.5">{t("Removes all your data. This cannot be undone.", "يزيل جميع بياناتك. لا يمكن التراجع عن ذلك.")}</p>
                    </div>
                    <button onClick={() => setDeleteModal(true)} className="shrink-0 text-sm font-bold bg-red-600 text-white px-4 py-2 rounded-xl hover:bg-red-700 transition-all">
                      {t("Delete", "حذف")}
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </main>

      {/* Delete Confirm Modal */}
      {deleteModal && (
        <div className="fixed inset-0 z-[200] flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
          <div className="bg-white rounded-2xl shadow-2xl p-8 max-w-sm w-full text-center">
            <div className="w-14 h-14 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <span className="material-symbols-outlined text-3xl text-red-500">delete_forever</span>
            </div>
            <h3 className="text-xl font-bold mb-2" style={{ fontFamily: "var(--font-headline)" }}>
              {t("Delete your account?", "حذف حسابك؟")}
            </h3>
            <p className="text-zinc-500 text-sm mb-6">
              {t("This will permanently delete all your data, bookings, and listings. This cannot be undone.", "سيؤدي هذا إلى حذف جميع بياناتك وحجوزاتك وعقاراتك بشكل دائم.")}
            </p>
            <div className="flex gap-3">
              <button onClick={() => setDeleteModal(false)} className="flex-1 py-3 border border-zinc-300 rounded-xl font-semibold text-sm hover:bg-zinc-50 transition-all">
                {t("Cancel", "إلغاء")}
              </button>
              <button onClick={() => { logout(); router.push("/"); }} className="flex-1 py-3 bg-red-600 text-white rounded-xl font-bold text-sm hover:bg-red-700 transition-all">
                {t("Yes, Delete", "نعم، احذف")}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Toast */}
      {toast && (
        <div className="fixed bottom-8 left-1/2 -translate-x-1/2 bg-zinc-900 text-white text-sm font-semibold px-6 py-3 rounded-full flex items-center gap-2 shadow-xl z-[9999] pointer-events-none">
          <span className="material-symbols-outlined text-emerald-400 text-lg">check_circle</span>
          {toast}
        </div>
      )}
    </div>
  );
}

function PwField({ label, value, onChange }: { label: string; value: string; onChange: (v: string) => void }) {
  const [show, setShow] = useState(false);
  return (
    <div>
      <label className="block text-xs font-semibold text-zinc-500 uppercase tracking-wider mb-1.5">{label}</label>
      <div className="relative">
        <input
          type={show ? "text" : "password"}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder="••••••••"
          className="w-full border border-zinc-300 rounded-xl px-4 py-3 text-sm outline-none focus:border-[#ba0036] focus:ring-2 focus:ring-[#ba0036]/10 transition-all pe-10"
        />
        <button type="button" onClick={() => setShow(!show)} className="absolute end-3 top-1/2 -translate-y-1/2 text-zinc-400 hover:text-zinc-600">
          <span className="material-symbols-outlined text-lg">{show ? "visibility_off" : "visibility"}</span>
        </button>
      </div>
    </div>
  );
}

function NotifRow({ label, checked, onChange }: { label: string; checked: boolean; onChange: (v: boolean) => void }) {
  return (
    <div className="flex items-center justify-between p-4 bg-zinc-50 rounded-xl">
      <span className="text-sm font-semibold text-zinc-700">{label}</span>
      <label className="relative inline-flex items-center cursor-pointer">
        <input type="checkbox" checked={checked} onChange={(e) => onChange(e.target.checked)} className="sr-only" />
        <div className={`w-11 h-6 rounded-full transition-colors relative ${checked ? "bg-[#ba0036]" : "bg-zinc-300"}`}>
          <div className={`absolute top-0.5 start-0.5 w-5 h-5 bg-white rounded-full shadow transition-transform ${checked ? "ltr:translate-x-5 rtl:-translate-x-5" : "translate-x-0"}`} />
        </div>
      </label>
    </div>
  );
}
