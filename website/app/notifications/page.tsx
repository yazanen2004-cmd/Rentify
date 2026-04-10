"use client";

import { useState, useEffect, useCallback } from "react";
import { useRouter } from "next/navigation";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { useAppStore } from "@/store/useAppStore";

const API_BASE = typeof window !== "undefined"
  ? (process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000")
  : "http://localhost:5000";

interface Notification {
  id: number;
  type: string;
  title: string;
  title_ar: string;
  message: string;
  message_ar: string;
  is_read: boolean;
  link: string;
  created_at: string;
}

const TYPE_CONFIG: Record<string, { icon: string; color: string; darkColor: string; bg: string; darkBg: string }> = {
  message:  { icon: "chat_bubble",    color: "#3b82f6", darkColor: "#60a5fa", bg: "rgba(59,130,246,0.08)",  darkBg: "rgba(96,165,250,0.1)" },
  review:   { icon: "star",           color: "#f59e0b", darkColor: "#fbbf24", bg: "rgba(245,158,11,0.08)",  darkBg: "rgba(251,191,36,0.1)" },
  booking:  { icon: "calendar_month", color: "#10b981", darkColor: "#34d399", bg: "rgba(16,185,129,0.08)",  darkBg: "rgba(52,211,153,0.1)" },
  system:   { icon: "verified",       color: "#8b5cf6", darkColor: "#a78bfa", bg: "rgba(139,92,246,0.08)",  darkBg: "rgba(167,139,250,0.1)" },
  favorite: { icon: "favorite",       color: "#ef4444", darkColor: "#fbbf24", bg: "rgba(239,68,68,0.08)",   darkBg: "rgba(251,191,36,0.1)" },
};

function timeAgo(dateStr: string, lang: string) {
  const diff = Date.now() - new Date(dateStr).getTime();
  const mins = Math.floor(diff / 60000);
  const t = (en: string, ar: string) => lang === "ar" ? ar : en;
  if (mins < 1) return t("Just now", "الآن");
  if (mins < 60) return `${mins} ${t("min ago", "دقيقة")}`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs} ${t("hours ago", "ساعة")}`;
  const days = Math.floor(hrs / 24);
  if (days < 7) return `${days} ${t("days ago", "يوم")}`;
  return new Date(dateStr).toLocaleDateString(lang === "ar" ? "ar-JO" : "en-US", { month: "long", day: "numeric" });
}

export default function NotificationsPage() {
  const { lang, darkMode, user } = useAppStore();
  const router = useRouter();
  const t = (en: string, ar: string) => (lang === "ar" ? ar : en);
  const dm = darkMode;

  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<string>("all");

  const headers = useCallback(() => {
    const token = useAppStore.getState().token || localStorage.getItem("rentify_token");
    return { "Content-Type": "application/json", ...(token ? { Authorization: `Bearer ${token}` } : {}) };
  }, []);

  const fetchNotifications = useCallback(async () => {
    try {
      const res = await fetch(`${API_BASE}/api/settings/notifications?limit=200`, { headers: headers() });
      if (res.ok) {
        const json = await res.json();
        if (json.success) setNotifications(json.data.notifications);
      }
    } catch {} finally { setLoading(false); }
  }, [headers]);

  // Mark a single notification as read
  const markOneRead = async (id: number) => {
    try {
      await fetch(`${API_BASE}/api/settings/notifications/read`, {
        method: "PATCH", headers: headers(),
        body: JSON.stringify({ ids: [id] }),
      });
      setNotifications(prev => prev.map(n => n.id === id ? { ...n, is_read: true } : n));
    } catch {}
  };

  const markAllRead = async () => {
    try {
      await fetch(`${API_BASE}/api/settings/notifications/read`, {
        method: "PATCH", headers: headers(),
        body: JSON.stringify({ ids: "all" }),
      });
      setNotifications(prev => prev.map(n => ({ ...n, is_read: true })));
    } catch {}
  };

  // Delete a notification
  const deleteNotification = async (id: number) => {
    try {
      await fetch(`${API_BASE}/api/settings/notifications/${id}`, {
        method: "DELETE", headers: headers(),
      });
      setNotifications(prev => prev.filter(n => n.id !== id));
    } catch {}
  };

  // Handle clicking a notification: mark as read, then navigate
  const handleNotificationClick = (n: Notification) => {
    if (!n.is_read) markOneRead(n.id);
    if (n.link) router.push(n.link);
  };

  useEffect(() => {
    const token = useAppStore.getState().token || localStorage.getItem("rentify_token");
    if (!token) { router.push("/login"); return; }
    fetchNotifications();
  }, [fetchNotifications, router]);

  const filtered = filter === "all"
    ? notifications
    : filter === "unread"
      ? notifications.filter(n => !n.is_read)
      : notifications.filter(n => n.type === filter);

  const unreadCount = notifications.filter(n => !n.is_read).length;

  const FILTERS = [
    { id: "all", label: t("All", "الكل"), icon: "notifications" },
    { id: "unread", label: t("Unread", "غير مقروءة"), icon: "mark_email_unread" },
    { id: "message", label: t("Messages", "رسائل"), icon: "chat_bubble" },
    { id: "review", label: t("Reviews", "تقييمات"), icon: "star" },
    { id: "booking", label: t("Bookings", "حجوزات"), icon: "calendar_month" },
    { id: "system", label: t("System", "النظام"), icon: "verified" },
    { id: "favorite", label: t("Favorites", "مفضلة"), icon: "favorite" },
  ];

  return (
    <div className={`min-h-screen flex flex-col ${dm ? "bg-[#0f0f10]" : "bg-[#fcf9f8]"}`}>
      <Navbar searchBar={false} />

      <main className="flex-1 max-w-3xl mx-auto w-full px-4 md:px-6 py-8 pb-24 md:pb-8">
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-2xl font-extrabold" style={{ fontFamily: "var(--font-headline)" }}>
              {t("Notifications", "الإشعارات")}
            </h1>
            {unreadCount > 0 && (
              <p className={`text-sm mt-0.5 ${dm ? "text-zinc-500" : "text-zinc-400"}`}>
                {unreadCount} {t("unread", "غير مقروءة")}
              </p>
            )}
          </div>
          {unreadCount > 0 && (
            <button
              onClick={markAllRead}
              className={`text-sm font-semibold px-4 py-2 rounded-xl transition-colors ${
                dm ? "text-amber-400 hover:bg-amber-950/20" : "text-[#ba0036] hover:bg-red-50"
              }`}
            >
              {t("Mark all read", "تحديد الكل كمقروء")}
            </button>
          )}
        </div>

        {/* Filter tabs */}
        <div className="flex items-center gap-2 overflow-x-auto hide-scrollbar pb-4 mb-4">
          {FILTERS.map(f => (
            <button
              key={f.id}
              onClick={() => setFilter(f.id)}
              className={`flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold whitespace-nowrap transition-all ${
                filter === f.id
                  ? (dm ? "bg-amber-900/20 text-amber-400 ring-1 ring-amber-800/30" : "bg-zinc-900 text-white")
                  : (dm ? "bg-zinc-800/50 text-zinc-400 hover:bg-zinc-800" : "bg-white border border-zinc-200 text-zinc-600 hover:border-zinc-400")
              }`}
            >
              <span className="material-symbols-outlined" style={{ fontSize: 14 }}>{f.icon}</span>
              {f.label}
              {f.id === "unread" && unreadCount > 0 && (
                <span className={`min-w-[18px] h-[18px] flex items-center justify-center rounded-full text-[10px] font-bold px-1 ${
                  dm ? "bg-amber-600 text-white" : "bg-[#ba0036] text-white"
                }`}>{unreadCount}</span>
              )}
            </button>
          ))}
        </div>

        {/* List */}
        {loading ? (
          <div className="flex justify-center py-20">
            <div className={`w-7 h-7 border-3 border-t-transparent rounded-full animate-spin ${dm ? "border-zinc-600" : "border-zinc-300"}`} />
          </div>
        ) : filtered.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-20">
            <span className="material-symbols-outlined text-5xl mb-3" style={{ color: dm ? "#27272a" : "#d4d4d8" }}>
              {filter === "unread" ? "drafts" : "notifications_off"}
            </span>
            <p className={`font-semibold ${dm ? "text-zinc-500" : "text-zinc-400"}`}>
              {filter === "unread"
                ? t("All caught up!", "لقد قرأت كل شيء!")
                : t("No notifications", "لا توجد إشعارات")}
            </p>
          </div>
        ) : (
          <div className="space-y-2">
            {filtered.map(n => {
              const cfg = TYPE_CONFIG[n.type] || TYPE_CONFIG.system;
              return (
                <div
                  key={n.id}
                  className={`group flex items-start gap-3.5 p-4 rounded-2xl text-start transition-all ${
                    !n.is_read
                      ? (dm ? "bg-zinc-800/60 hover:bg-zinc-800" : "bg-white shadow-sm hover:shadow-md border border-zinc-200")
                      : (dm ? "hover:bg-zinc-800/30" : "hover:bg-white/80")
                  }`}
                >
                  {/* Clickable content area */}
                  <button
                    onClick={() => handleNotificationClick(n)}
                    className="flex items-start gap-3.5 flex-1 min-w-0 text-start"
                  >
                    {/* Icon */}
                    <div
                      className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0 mt-0.5"
                      style={{ background: dm ? cfg.darkBg : cfg.bg }}
                    >
                      <span
                        className="material-symbols-outlined text-lg"
                        style={{ color: dm ? cfg.darkColor : cfg.color, fontVariationSettings: "'FILL' 1" }}
                      >
                        {cfg.icon}
                      </span>
                    </div>

                    {/* Content */}
                    <div className="flex-1 min-w-0">
                      <p className={`text-sm font-semibold leading-tight ${
                        !n.is_read ? "" : (dm ? "text-zinc-400" : "text-zinc-500")
                      }`} style={{ fontFamily: "var(--font-headline)" }}>
                        {lang === "ar" ? n.title_ar : n.title}
                      </p>
                      <p className={`text-xs mt-1 leading-relaxed ${dm ? "text-zinc-500" : "text-zinc-400"}`}>
                        {lang === "ar" ? n.message_ar : n.message}
                      </p>
                      <p className={`text-[11px] mt-1.5 font-medium ${dm ? "text-zinc-600" : "text-zinc-300"}`}>
                        {timeAgo(n.created_at, lang)}
                      </p>
                    </div>
                  </button>

                  {/* Right side: unread dot OR delete button */}
                  <div className="flex items-center shrink-0 mt-1">
                    {!n.is_read ? (
                      <div
                        className="w-2.5 h-2.5 rounded-full"
                        style={{ background: dm ? "#fbbf24" : "#ba0036" }}
                      />
                    ) : (
                      <button
                        onClick={() => deleteNotification(n.id)}
                        className={`p-1.5 rounded-lg opacity-0 group-hover:opacity-100 transition-all ${
                          dm ? "hover:bg-red-950/30 text-zinc-600 hover:text-red-400" : "hover:bg-red-50 text-zinc-300 hover:text-red-500"
                        }`}
                        title={t("Delete", "حذف")}
                      >
                        <span className="material-symbols-outlined text-lg">delete</span>
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </main>

      <Footer />
    </div>
  );
}
