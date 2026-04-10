"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, useRef, useEffect } from "react";
import { useAppStore } from "@/store/useAppStore";
import BackButton from "@/components/BackButton";

const TYPEWRITER_WORDS_EN = ["Anywhere","Amman, Abdoun","Dead Sea","Irbid","Petra","Aqaba"];
const TYPEWRITER_WORDS_AR = ["في أي مكان","عمان، عبدون","البحر الميت","إربد","البتراء","العقبة"];

export default function Navbar({ searchBar = true }: { searchBar?: boolean }) {
  const router = useRouter();
  const { user, lang, setLang, darkMode, toggleDarkMode, logout } = useAppStore();
  const [menuOpen, setMenuOpen] = useState(false);
  const [langOpen, setLangOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [notifications, setNotifications] = useState<Array<{
    id: number; type: string; title: string; title_ar: string;
    message: string; message_ar: string; is_read: boolean;
    link: string; created_at: string;
  }>>([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const menuRef = useRef<HTMLDivElement>(null);
  const langRef = useRef<HTMLDivElement>(null);
  const notifRef = useRef<HTMLDivElement>(null);
  const twRef = useRef<HTMLButtonElement>(null);

  const t = (en: string, ar: string) => (lang === "ar" ? ar : en);

  /* ── Close dropdowns on outside click ──────────────────────── */
  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node))
        setMenuOpen(false);
      if (langRef.current && !langRef.current.contains(e.target as Node))
        setLangOpen(false);
      if (notifRef.current && !notifRef.current.contains(e.target as Node))
        setNotifOpen(false);
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  /* ── Fetch notifications ─────────────────────────────────── */
  const fetchNotifications = async () => {
    const token = useAppStore.getState().token;
    if (!token) return;
    try {
      const apiBase = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";
      const res = await fetch(`${apiBase}/api/settings/notifications`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.ok) {
        const json = await res.json();
        if (json.success) {
          setNotifications(json.data.notifications);
          setUnreadCount(json.data.unread_count);
        }
      }
    } catch {}
  };

  useEffect(() => {
    if (user) fetchNotifications();
  }, [user]);

  // Poll for new notifications every 30 seconds
  useEffect(() => {
    if (!user) return;
    const interval = setInterval(fetchNotifications, 30000);
    return () => clearInterval(interval);
  }, [user]);

  const markAllRead = async () => {
    const token = useAppStore.getState().token;
    if (!token) return;
    try {
      const apiBase = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";
      await fetch(`${apiBase}/api/settings/notifications/read`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
        body: JSON.stringify({ ids: "all" }),
      });
      setNotifications((prev) => prev.map((n) => ({ ...n, is_read: true })));
      setUnreadCount(0);
    } catch {}
  };

  const NOTIF_ICONS: Record<string, { icon: string; color: string; darkColor: string }> = {
    message:  { icon: "chat_bubble",     color: "#3b82f6", darkColor: "#60a5fa" },
    review:   { icon: "star",            color: "#f59e0b", darkColor: "#fbbf24" },
    booking:  { icon: "calendar_month",  color: "#10b981", darkColor: "#34d399" },
    system:   { icon: "verified",        color: "#8b5cf6", darkColor: "#a78bfa" },
    favorite: { icon: "favorite",        color: "#ef4444", darkColor: "#fbbf24" },
  };

  const timeAgo = (dateStr: string) => {
    const diff = Date.now() - new Date(dateStr).getTime();
    const mins = Math.floor(diff / 60000);
    if (mins < 1) return t("Just now", "الآن");
    if (mins < 60) return `${mins}${t("m ago", "د")}`;
    const hrs = Math.floor(mins / 60);
    if (hrs < 24) return `${hrs}${t("h ago", "س")}`;
    const days = Math.floor(hrs / 24);
    return `${days}${t("d ago", "ي")}`;
  };

  /* ── Typewriter effect on search bar ───────────────────────── */
  useEffect(() => {
    if (!searchBar || !twRef.current) return;
    const el = twRef.current;
    const WORDS = lang === "ar" ? TYPEWRITER_WORDS_AR : TYPEWRITER_WORDS_EN;
    let wi = 0, ci = 0, deleting = false;
    let timer: ReturnType<typeof setTimeout>;

    function tick() {
      const word = WORDS[wi];
      el.textContent = word.slice(0, ci);
      if (!deleting && ci < word.length) {
        ci++; timer = setTimeout(tick, 60 + Math.random() * 45);
      } else if (!deleting && ci === word.length) {
        deleting = true; timer = setTimeout(tick, 1800);
      } else if (deleting && ci > 0) {
        ci--; timer = setTimeout(tick, 32);
      } else {
        deleting = false;
        wi = (wi + 1) % WORDS.length;
        timer = setTimeout(tick, 380);
      }
    }
    timer = setTimeout(tick, 800);
    return () => clearTimeout(timer);
  }, [searchBar, lang]);

  return (
    <header
      className="sticky top-0 z-50 w-full backdrop-blur-xl border-b"
      style={{
        background: "linear-gradient(110deg, rgba(255,237,236,0.82) 0%, rgba(242,240,240,0.78) 50%, rgba(229,226,225,0.80) 100%)",
        borderBottomColor: "rgba(229,226,225,0.6)",
        boxShadow: "0 2px 24px rgba(186,0,54,0.04), 0 1px 0 rgba(229,226,225,0.8)",
      }}
    >
      <div className="w-full px-4 md:px-8 lg:px-12 relative flex justify-between items-center h-20">

        {/* ── Back + Logo ──────────────────────────────────────── */}
        <div className="flex items-center gap-2 shrink-0">
          <BackButton />
          <Link
            href="/"
            className={`rf-logo-link text-2xl font-bold tracking-tighter flex items-center gap-1 transition-all duration-400 ${
              darkMode
                ? "rf-logo-gold hover:[filter:drop-shadow(0_0_12px_rgba(251,191,36,0.6))]"
                : "text-[#FF385C] hover:[filter:drop-shadow(0_0_8px_rgba(255,56,92,0.65))]"
            }`}
            style={{ fontFamily: "var(--font-headline)" }}
          >
            <span className="relative">
              <span
                className="material-symbols-outlined text-3xl rf-li-home"
                style={{ fontVariationSettings: "'FILL' 1" }}
              >
                bedtime
              </span>
              {darkMode && (
                <>
                  <span className="rf-logo-star" style={{ top: -2, right: -4 }} />
                  <span className="rf-logo-star" style={{ top: 6, right: -8, animationDelay: "0.4s", width: 3, height: 3 }} />
                  <span className="rf-logo-star" style={{ top: -4, right: 8, animationDelay: "0.8s", width: 2, height: 2 }} />
                </>
              )}
            </span>
            <span className="hidden lg:inline">Rentify</span>
          </Link>
        </div>

        {/* ── Search bar ────────────────────────────────────────── */}
        {searchBar && (
          <div className="hidden md:flex absolute left-[45%] -translate-x-1/2 items-center gap-3 pointer-events-auto">
            <div
              className="flex items-center rounded-full py-1.5 ps-4 pe-1.5 shadow-sm hover:shadow-md transition-shadow cursor-pointer"
              style={{ background: "rgba(255,255,255,0.7)", border: "1px solid rgba(229,226,225,0.9)" }}
              onClick={() => router.push("/search")}
            >
              <button
                ref={twRef}
                className="font-semibold text-xs px-3 border-e border-zinc-200 min-w-[70px] text-start"
                style={{ fontFamily: "var(--font-headline)" }}
              >
                {t("Anywhere", "في أي مكان")}
              </button>
              <button
                className="font-semibold text-xs px-3 border-e border-zinc-200"
                style={{ fontFamily: "var(--font-headline)" }}
              >
                {t("Any week", "أي أسبوع")}
              </button>
              <button
                className="font-normal text-xs px-3 text-zinc-500"
                style={{ fontFamily: "var(--font-headline)" }}
              >
                {t("Add guests", "إضافة ضيوف")}
              </button>
              <div className={`${darkMode ? "bg-amber-500" : "bg-[#ba0036]"} p-2 rounded-full flex items-center justify-center ms-1.5 transition-colors duration-400`}>
                <span className="material-symbols-outlined text-white text-base">search</span>
              </div>
            </div>
          </div>
        )}

        {/* ── Right actions ─────────────────────────────────────── */}
        <div className="flex items-center gap-1 md:gap-1.5 shrink-0">

          {/* Rentify your home — desktop only */}
          <Link
            href="/rentify-your-home"
            className="hidden lg:flex items-center gap-1.5 whitespace-nowrap rounded-full py-2 px-4 transition-all group/host rf-host-btn"
            style={{ fontFamily: "var(--font-headline)" }}
          >
            <span
              className="material-symbols-outlined text-base transition-transform duration-300 group-hover/host:rotate-12 group-hover/host:scale-110"
              style={{ fontVariationSettings: "'FILL' 1", color: darkMode ? "#fbbf24" : "#ba0036" }}
            >
              add_home
            </span>
            <span className={`text-sm font-bold ${darkMode ? "rf-host-text-dark" : "rf-host-text-light"}`}>
              {t("Rentify your home", "أجّر منزلك")}
            </span>
          </Link>

          {/* Divider — desktop only */}
          <div className={`hidden lg:block w-px h-5 mx-0.5 ${darkMode ? "bg-zinc-700/50" : "bg-zinc-300/50"}`} />

          {/* Dark mode toggle */}
          <button
            onClick={toggleDarkMode}
            className={`dark-toggle ${darkMode ? "dark" : "light"}`}
            aria-label={darkMode ? "Switch to light mode" : "Switch to dark mode"}
            title={darkMode ? "Light mode" : "Dark mode"}
          >
            <div className="toggle-stars">
              <div className="toggle-star" />
              <div className="toggle-star" />
              <div className="toggle-star" />
              <div className="toggle-star" />
            </div>
            <div className="toggle-thumb" />
          </button>

          {/* Notifications */}
          <div className="relative" ref={notifRef}>
            <button
              onClick={() => { setNotifOpen(!notifOpen); if (!notifOpen) fetchNotifications(); }}
              className={`relative rounded-full p-2 transition-all ${darkMode ? "hover:bg-white/10" : "hover:bg-zinc-100"}`}
              aria-label={t("Notifications", "الإشعارات")}
              title={t("Notifications", "الإشعارات")}
            >
              <span
                className="material-symbols-outlined text-xl"
                style={{ fontVariationSettings: notifOpen ? "'FILL' 1" : "'FILL' 0" }}
              >
                notifications
              </span>
              {unreadCount > 0 && (
                <span
                  className={`absolute -top-1 -end-1 min-w-[20px] h-[20px] flex items-center justify-center rounded-full text-[10px] font-bold text-white px-1 ${darkMode ? "ring-2 ring-[#0f0f10]" : "ring-2 ring-white"}`}
                  style={{ background: darkMode ? "#d97706" : "#ba0036" }}
                >
                  {unreadCount > 99 ? "99+" : unreadCount}
                </span>
              )}
            </button>

            {notifOpen && (
              <div
                className={`absolute top-full mt-2 end-0 w-80 sm:w-96 rounded-2xl shadow-[0_12px_48px_rgba(0,0,0,0.15)] overflow-hidden z-50 ${
                  darkMode ? "bg-[#1a1a1d] ring-1 ring-white/10" : "bg-white ring-1 ring-black/5"
                }`}
                style={{ maxHeight: "70vh" }}
              >
                {/* Header */}
                <div className={`flex items-center justify-between px-4 py-3 border-b ${darkMode ? "border-zinc-800" : "border-zinc-100"}`}>
                  <h3 className="font-bold text-sm" style={{ fontFamily: "var(--font-headline)" }}>
                    {t("Notifications", "الإشعارات")}
                    {unreadCount > 0 && (
                      <span className={`ms-2 text-xs font-normal ${darkMode ? "text-zinc-500" : "text-zinc-400"}`}>
                        {unreadCount} {t("new", "جديد")}
                      </span>
                    )}
                  </h3>
                  {unreadCount > 0 && (
                    <button
                      onClick={markAllRead}
                      className={`text-xs font-semibold transition-colors ${
                        darkMode ? "text-amber-400 hover:text-amber-300" : "text-[#ba0036] hover:text-[#920029]"
                      }`}
                    >
                      {t("Mark all read", "تحديد الكل كمقروء")}
                    </button>
                  )}
                </div>

                {/* Notification list */}
                <div className="overflow-y-auto" style={{ maxHeight: "calc(70vh - 100px)" }}>
                  {notifications.length === 0 ? (
                    <div className="flex flex-col items-center justify-center py-12 px-4">
                      <span className="material-symbols-outlined text-4xl mb-2" style={{ color: darkMode ? "#3f3f46" : "#d4d4d8" }}>
                        notifications_off
                      </span>
                      <p className={`text-sm ${darkMode ? "text-zinc-500" : "text-zinc-400"}`}>
                        {t("No notifications yet", "لا توجد إشعارات بعد")}
                      </p>
                    </div>
                  ) : (
                    notifications.map((n) => {
                      const cfg = NOTIF_ICONS[n.type] || NOTIF_ICONS.system;
                      return (
                        <button
                          key={n.id}
                          onClick={() => {
                            // Mark as read if unread
                            if (!n.is_read) {
                              const token = useAppStore.getState().token;
                              if (token) {
                                const apiBase = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";
                                fetch(`${apiBase}/api/settings/notifications/read`, {
                                  method: "PATCH",
                                  headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
                                  body: JSON.stringify({ ids: [n.id] }),
                                }).catch(() => {});
                              }
                              setNotifications(prev => prev.map(x => x.id === n.id ? { ...x, is_read: true } : x));
                              setUnreadCount(prev => Math.max(0, prev - 1));
                            }
                            setNotifOpen(false);
                            if (n.link) router.push(n.link);
                          }}
                          className={`w-full flex items-start gap-3 px-4 py-3 text-start transition-colors ${
                            !n.is_read
                              ? (darkMode ? "bg-amber-950/10" : "bg-red-50/50")
                              : ""
                          } ${darkMode ? "hover:bg-white/5" : "hover:bg-zinc-50"}`}
                        >
                          {/* Icon */}
                          <div
                            className="w-9 h-9 rounded-full flex items-center justify-center shrink-0 mt-0.5"
                            style={{
                              background: darkMode
                                ? `${cfg.darkColor}15`
                                : `${cfg.color}12`,
                            }}
                          >
                            <span
                              className="material-symbols-outlined text-lg"
                              style={{
                                color: darkMode ? cfg.darkColor : cfg.color,
                                fontVariationSettings: "'FILL' 1",
                              }}
                            >
                              {cfg.icon}
                            </span>
                          </div>

                          {/* Content */}
                          <div className="flex-1 min-w-0">
                            <p className={`text-sm font-semibold leading-tight ${!n.is_read ? "" : (darkMode ? "text-zinc-400" : "text-zinc-500")}`}
                              style={{ fontFamily: "var(--font-headline)" }}
                            >
                              {lang === "ar" ? n.title_ar : n.title}
                            </p>
                            <p className={`text-xs mt-0.5 leading-relaxed line-clamp-2 ${darkMode ? "text-zinc-500" : "text-zinc-400"}`}>
                              {lang === "ar" ? n.message_ar : n.message}
                            </p>
                            <p className={`text-[10px] mt-1 font-medium ${darkMode ? "text-zinc-600" : "text-zinc-300"}`}>
                              {timeAgo(n.created_at)}
                            </p>
                          </div>

                          {/* Unread dot */}
                          {!n.is_read && (
                            <div
                              className="w-2 h-2 rounded-full shrink-0 mt-2"
                              style={{ background: darkMode ? "#fbbf24" : "#ba0036" }}
                            />
                          )}
                        </button>
                      );
                    })
                  )}
                </div>

                {/* Footer */}
                {notifications.length > 0 && (
                  <div className={`border-t px-4 py-2.5 ${darkMode ? "border-zinc-800" : "border-zinc-100"}`}>
                    <button
                      onClick={() => { setNotifOpen(false); router.push("/notifications"); }}
                      className={`w-full text-center text-xs font-semibold py-1.5 rounded-lg transition-colors ${
                        darkMode ? "text-amber-400 hover:bg-white/5" : "text-[#ba0036] hover:bg-zinc-50"
                      }`}
                    >
                      {t("View all notifications", "عرض جميع الإشعارات")}
                    </button>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Language switcher — desktop only */}
          <div className="relative hidden md:block" ref={langRef}>
            <button
              onClick={() => setLangOpen(!langOpen)}
              className={`rounded-full p-2 transition-all ${darkMode ? "hover:bg-white/10" : "hover:bg-zinc-100"}`}
              aria-label={t("Language", "اللغة")}
              title={t("Language", "اللغة")}
            >
              <span className="material-symbols-outlined text-xl">language</span>
            </button>
            {langOpen && (
              <div
                className={`absolute top-full mt-2 end-0 w-44 rounded-xl shadow-[0_8px_28px_rgba(0,0,0,0.15)] ring-1 z-50 overflow-hidden ${
                  darkMode ? "bg-[#1a1a1d] ring-white/10" : "bg-white ring-black/5"
                }`}
              >
                <button
                  onClick={() => { setLang("en"); setLangOpen(false); }}
                  className={`block w-full text-start px-4 py-3 text-sm font-semibold transition-colors ${
                    lang === "en"
                      ? (darkMode ? "text-amber-400" : "text-[#ba0036]")
                      : (darkMode ? "text-zinc-300" : "text-zinc-700")
                  } ${darkMode ? "hover:bg-white/5" : "hover:bg-zinc-50"}`}
                >
                  English (US)
                </button>
                <button
                  onClick={() => { setLang("ar"); setLangOpen(false); }}
                  className={`block w-full text-start px-4 py-3 text-sm font-semibold transition-colors ${
                    lang === "ar"
                      ? (darkMode ? "text-amber-400" : "text-[#ba0036]")
                      : (darkMode ? "text-zinc-300" : "text-zinc-700")
                  } ${darkMode ? "hover:bg-white/5" : "hover:bg-zinc-50"}`}
                >
                  العربية (Arabic)
                </button>
              </div>
            )}
          </div>

          {/* Profile menu */}
          <div className="relative" ref={menuRef}>
            <div
              className="flex items-center gap-2 rounded-full p-1.5 hover:shadow-md transition-shadow cursor-pointer ms-1"
              style={{
                background: darkMode ? "rgba(30,30,34,0.8)" : "rgba(255,255,255,0.7)",
                border: `1px solid ${darkMode ? "rgba(60,60,66,0.6)" : "rgba(229,226,225,0.9)"}`,
              }}
              onClick={() => setMenuOpen(!menuOpen)}
            >
              <span className="material-symbols-outlined ms-1 text-lg">menu</span>
              <div className="w-7 h-7 rounded-full bg-zinc-500 overflow-hidden flex items-center justify-center font-bold text-white shadow-inner">
                {user?.avatar ? (
                  <img src={user.avatar} alt="" className="w-full h-full object-cover" />
                ) : user ? (
                  <span className="text-xs">{user.name.slice(0,1).toUpperCase()}</span>
                ) : (
                  <span className="material-symbols-outlined text-sm">person</span>
                )}
              </div>
            </div>

            {menuOpen && (
              <div className="absolute end-0 top-14 w-72 bg-white border border-zinc-200 rounded-2xl shadow-[0_12px_36px_rgba(0,0,0,0.12)] overflow-hidden z-50">
                {!user ? (
                  <>
                    {/* Auth section */}
                    <div className="px-4 pt-3 pb-1">
                      <p className="text-[10px] font-bold uppercase tracking-widest text-zinc-400 px-1 mb-1">
                        {t("Account", "الحساب")}
                      </p>
                      <Link href="/login" className="flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-bold text-zinc-800 hover:bg-zinc-50 transition-colors" onClick={() => setMenuOpen(false)}>
                        <span className="material-symbols-outlined text-[18px] text-[#ba0036]" style={{ fontVariationSettings: "'FILL' 1" }}>login</span>
                        {t("Log in", "تسجيل الدخول")}
                      </Link>
                      <Link href="/login?tab=register" className="flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-semibold text-zinc-600 hover:bg-zinc-50 transition-colors" onClick={() => setMenuOpen(false)}>
                        <span className="material-symbols-outlined text-[18px] text-zinc-400" style={{ fontVariationSettings: "'FILL' 1" }}>person_add</span>
                        {t("Sign up", "إنشاء حساب")}
                      </Link>
                    </div>

                    <div className="h-px bg-zinc-100 mx-4 my-1" />

                    {/* Discover section */}
                    <div className="px-4 pt-1 pb-3">
                      <p className="text-[10px] font-bold uppercase tracking-widest text-zinc-400 px-1 mb-1">
                        {t("Discover", "اكتشف")}
                      </p>
                      <Link href="/inbox" className="flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-semibold text-zinc-600 hover:bg-zinc-50 transition-colors" onClick={() => setMenuOpen(false)}>
                        <span className="material-symbols-outlined text-[18px] text-zinc-400" style={{ fontVariationSettings: "'FILL' 1" }}>chat</span>
                        {t("Messages", "الرسائل")}
                      </Link>
                      <Link href="/help" className="flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-semibold text-zinc-600 hover:bg-zinc-50 transition-colors" onClick={() => setMenuOpen(false)}>
                        <span className="material-symbols-outlined text-[18px] text-zinc-400">help</span>
                        {t("Help Center", "مركز المساعدة")}
                      </Link>
                    </div>
                  </>
                ) : (
                  <>
                    {/* User profile header */}
                    <div className="flex items-center gap-3 px-5 py-4" style={{ background: "linear-gradient(110deg, #fff5f7, #fff8f9)" }}>
                      <div
                        className="w-10 h-10 rounded-full flex items-center justify-center text-white font-bold text-sm shadow-md shrink-0 overflow-hidden"
                        style={{ background: darkMode ? "linear-gradient(135deg, #b45309, #d97706)" : "linear-gradient(135deg, #ba0036, #FF385C)" }}
                      >
                        {user.avatar ? (
                          <img src={user.avatar} alt="" className="w-full h-full object-cover" />
                        ) : (
                          user.name.slice(0, 1).toUpperCase()
                        )}
                      </div>
                      <div className="min-w-0">
                        <p className="font-extrabold text-sm text-zinc-900 truncate" style={{ fontFamily: "var(--font-headline)" }}>
                          {user.name}
                        </p>
                        <p className="text-xs text-zinc-400 truncate">{user.email}</p>
                      </div>
                    </div>

                    <div className="h-px bg-zinc-100" />

                    {/* My space */}
                    <div className="px-4 pt-3 pb-1">
                      <p className="text-[10px] font-bold uppercase tracking-widest text-zinc-400 px-1 mb-1">
                        {t("My Space", "مساحتي")}
                      </p>
                      <Link href="/myown" className="flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-semibold text-zinc-700 hover:bg-zinc-50 transition-colors" onClick={() => setMenuOpen(false)}>
                        <span className="material-symbols-outlined text-[18px] text-zinc-400" style={{ fontVariationSettings: "'FILL' 1" }}>person</span>
                        {t("My Account", "حسابي")}
                      </Link>
                      <Link href="/account-settings" className="flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-semibold text-zinc-700 hover:bg-zinc-50 transition-colors" onClick={() => setMenuOpen(false)}>
                        <span className="material-symbols-outlined text-[18px] text-zinc-400">manage_accounts</span>
                        {t("Account Settings", "إعدادات الحساب")}
                      </Link>
                    </div>

                    <div className="h-px bg-zinc-100 mx-4 my-1" />

                    {/* Activity */}
                    <div className="px-4 py-1">
                      <p className="text-[10px] font-bold uppercase tracking-widest text-zinc-400 px-1 mb-1">
                        {t("Activity", "النشاط")}
                      </p>
                      <Link href="/favourite" className="flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-semibold text-zinc-700 hover:bg-zinc-50 transition-colors" onClick={() => setMenuOpen(false)}>
                        <span className="material-symbols-outlined text-[18px] text-zinc-400" style={{ fontVariationSettings: "'FILL' 1" }}>favorite</span>
                        {t("Favorites", "المفضلة")}
                      </Link>
                      <Link href="/inbox" className="flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-semibold text-zinc-700 hover:bg-zinc-50 transition-colors" onClick={() => setMenuOpen(false)}>
                        <span className="material-symbols-outlined text-[18px] text-zinc-400" style={{ fontVariationSettings: "'FILL' 1" }}>chat</span>
                        {t("Messages", "الرسائل")}
                      </Link>
                      <Link href="/trips" className="flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-semibold text-zinc-700 hover:bg-zinc-50 transition-colors" onClick={() => setMenuOpen(false)}>
                        <span className="material-symbols-outlined text-[18px] text-zinc-400">event_note</span>
                        {t("My Rentals", "إيجاراتي")}
                      </Link>
                    </div>

                    <div className="h-px bg-zinc-100 mx-4 my-1" />

                    <div className="h-px bg-zinc-100 mx-4 my-1" />

                    {/* Support + logout */}
                    <div className="px-4 pt-1 pb-3">
                      <Link href="/help" className="flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-semibold text-zinc-600 hover:bg-zinc-50 transition-colors" onClick={() => setMenuOpen(false)}>
                        <span className="material-symbols-outlined text-[18px] text-zinc-400">help</span>
                        {t("Help Center", "مركز المساعدة")}
                      </Link>
                      <button
                        onClick={() => { logout(); setMenuOpen(false); router.push("/"); }}
                        className={`flex items-center gap-3 w-full text-start px-3 py-2.5 rounded-xl text-sm font-semibold transition-colors ${darkMode ? "text-amber-400 hover:bg-amber-950/30" : "text-[#ba0036] hover:bg-red-50"}`}
                      >
                        <span className="material-symbols-outlined text-[18px] text-[#ba0036]">logout</span>
                        {t("Log out", "تسجيل الخروج")}
                      </button>
                    </div>
                  </>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </header>
  );
}
