"use client";

import { useState, useRef, useEffect, useCallback } from "react";
import { useRouter } from "next/navigation";
import Navbar from "@/components/Navbar";
import { useAppStore } from "@/store/useAppStore";
import { useAuthGuard } from "@/hooks/useAuthGuard";

const API_BASE = typeof window !== "undefined"
  ? (process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000")
  : "http://localhost:5000";

interface Conversation {
  partner_id: number;
  partner_name: string;
  partner_email: string;
  partner_role: string;
  last_message: string;
  last_message_at: string;
  last_sender_id: number;
  unread_count: number;
}

interface Message {
  id: number;
  sender_id: number;
  receiver_id: number;
  content: string;
  sender_name: string;
  is_read: boolean;
  created_at: string;
}

function timeAgo(dateStr: string, lang: string) {
  const diff = Date.now() - new Date(dateStr).getTime();
  const mins = Math.floor(diff / 60000);
  const t = (en: string, ar: string) => lang === "ar" ? ar : en;
  if (mins < 1) return t("Just now", "الآن");
  if (mins < 60) return `${mins}${t("m", "د")}`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}${t("h", "س")}`;
  const days = Math.floor(hrs / 24);
  if (days < 7) return `${days}${t("d", "ي")}`;
  return new Date(dateStr).toLocaleDateString(lang === "ar" ? "ar-JO" : "en-US", { month: "short", day: "numeric" });
}

const AVATAR_COLORS = ["#3b82f6", "#10b981", "#f59e0b", "#8b5cf6", "#ef4444", "#06b6d4", "#ec4899", "#14b8a6"];
const REPORT_REASONS = [
  { id: "spam", icon: "block", en: "Spam", ar: "رسالة مزعجة" },
  { id: "harassment", icon: "warning", en: "Harassment", ar: "تحرش" },
  { id: "scam", icon: "gpp_bad", en: "Scam / Fraud", ar: "احتيال" },
  { id: "inappropriate", icon: "visibility_off", en: "Inappropriate content", ar: "محتوى غير لائق" },
  { id: "other", icon: "flag", en: "Other", ar: "أخرى" },
];

export default function InboxPage() {
  const { ready, user } = useAuthGuard();
  const { lang, darkMode } = useAppStore();
  const router = useRouter();
  const t = (en: string, ar: string) => (lang === "ar" ? ar : en);
  const dm = darkMode;

  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [activePartnerId, setActivePartnerId] = useState<number | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [newMsg, setNewMsg] = useState("");
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const [mobileShowThread, setMobileShowThread] = useState(false);
  const [search, setSearch] = useState("");

  // Delete conversation state
  const [confirmDeleteId, setConfirmDeleteId] = useState<number | null>(null);
  const [deleting, setDeleting] = useState(false);

  // Report state
  const [reportMsgId, setReportMsgId] = useState<number | null>(null);
  const [reportReason, setReportReason] = useState("");
  const [reportDetails, setReportDetails] = useState("");
  const [reportSending, setReportSending] = useState(false);
  const [reportDone, setReportDone] = useState(false);
  const [contextMenuMsg, setContextMenuMsg] = useState<number | null>(null);

  const messagesEndRef = useRef<HTMLDivElement>(null);
  const contextRef = useRef<HTMLDivElement>(null);

  const headers = useCallback(() => {
    const token = useAppStore.getState().token;
    return { "Content-Type": "application/json", ...(token ? { Authorization: `Bearer ${token}` } : {}) };
  }, []);

  const loadConversations = useCallback(async () => {
    try {
      const res = await fetch(`${API_BASE}/api/messages`, { headers: headers() });
      if (res.ok) { const json = await res.json(); if (json.success) setConversations(json.data); }
    } catch {} finally { setLoading(false); }
  }, [headers]);

  const loadThread = useCallback(async (partnerId: number) => {
    try {
      const res = await fetch(`${API_BASE}/api/messages/${partnerId}`, { headers: headers() });
      if (res.ok) {
        const json = await res.json();
        if (json.success) {
          setMessages(json.data);
          setConversations(prev => prev.map(c => c.partner_id === partnerId ? { ...c, unread_count: 0 } : c));
        }
      }
    } catch {}
  }, [headers]);

  const sendMessage = async () => {
    if (!newMsg.trim() || !activePartnerId || sending) return;
    setSending(true);
    try {
      const res = await fetch(`${API_BASE}/api/messages`, {
        method: "POST", headers: headers(),
        body: JSON.stringify({ receiverId: activePartnerId, content: newMsg.trim() }),
      });
      if (res.ok) {
        const json = await res.json();
        if (json.success) {
          setMessages(prev => [...prev, json.data]);
          setNewMsg("");
          setConversations(prev => prev.map(c =>
            c.partner_id === activePartnerId
              ? { ...c, last_message: newMsg.trim(), last_message_at: new Date().toISOString(), last_sender_id: Number(user?.id) }
              : c
          ));
        }
      }
    } catch {} finally { setSending(false); }
  };

  const submitReport = async () => {
    if (!reportMsgId || !reportReason) return;
    setReportSending(true);
    try {
      const res = await fetch(`${API_BASE}/api/messages/report`, {
        method: "POST", headers: headers(),
        body: JSON.stringify({ messageId: reportMsgId, reason: reportReason, details: reportDetails }),
      });
      if (res.ok) { setReportDone(true); setTimeout(() => { setReportMsgId(null); setReportDone(false); setReportReason(""); setReportDetails(""); }, 1500); }
    } catch {} finally { setReportSending(false); }
  };

  const deleteConversation = async (partnerId: number) => {
    setDeleting(true);
    try {
      await fetch(`${API_BASE}/api/messages/${partnerId}`, { method: "DELETE", headers: headers() });
      setConversations(prev => prev.filter(c => c.partner_id !== partnerId));
      if (activePartnerId === partnerId) {
        setActivePartnerId(null);
        setMessages([]);
        setMobileShowThread(false);
      }
    } catch {} finally {
      setDeleting(false);
      setConfirmDeleteId(null);
    }
  };

  useEffect(() => { if (ready) loadConversations(); }, [ready, loadConversations]);
  useEffect(() => { if (activePartnerId) loadThread(activePartnerId); }, [activePartnerId, loadThread]);
  useEffect(() => { messagesEndRef.current?.scrollIntoView({ behavior: "smooth" }); }, [messages]);
  useEffect(() => {
    if (!ready) return;
    const i = setInterval(() => { loadConversations(); if (activePartnerId) loadThread(activePartnerId); }, 10000);
    return () => clearInterval(i);
  }, [ready, activePartnerId, loadConversations, loadThread]);

  // Close context menu on outside click
  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (contextRef.current && !contextRef.current.contains(e.target as Node)) setContextMenuMsg(null);
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  if (!ready) return null;

  const activeConv = conversations.find(c => c.partner_id === activePartnerId);
  const userId = Number(user?.id);
  const filteredConvs = search
    ? conversations.filter(c => c.partner_name.toLowerCase().includes(search.toLowerCase()))
    : conversations;
  const totalUnread = conversations.reduce((s, c) => s + c.unread_count, 0);

  return (
    <div className={`min-h-screen flex flex-col ${dm ? "bg-[#0f0f10]" : "bg-[#fcf9f8]"}`}>
      <Navbar searchBar={false} />

      <div className="flex-1 flex w-full overflow-hidden" style={{ height: "calc(100vh - 80px - env(safe-area-inset-bottom, 0px))" }}>

        {/* ── Sidebar ─────────────────────────────────────────── */}
        <div className={`${mobileShowThread ? "hidden md:flex" : "flex"} flex-col w-full md:w-80 lg:w-[360px] shrink-0 pb-20 md:pb-0 ${
          dm ? "bg-[#111113]" : "bg-white"
        } md:border-e ${dm ? "border-zinc-800" : "border-zinc-200"}`}>

          {/* Sidebar header */}
          <div className="px-4 md:px-5 pt-4 md:pt-5 pb-3">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h1 className="text-xl font-extrabold" style={{ fontFamily: "var(--font-headline)" }}>
                  {t("Messages", "الرسائل")}
                </h1>
                {totalUnread > 0 && (
                  <p className={`text-xs mt-0.5 ${dm ? "text-zinc-500" : "text-zinc-400"}`}>
                    {totalUnread} {t("unread", "غير مقروءة")}
                  </p>
                )}
              </div>
            </div>

            {/* Search */}
            <div className={`flex items-center gap-2 rounded-xl px-3 py-2 ${dm ? "bg-zinc-800/60" : "bg-zinc-100"}`}>
              <span className={`material-symbols-outlined text-lg ${dm ? "text-zinc-500" : "text-zinc-400"}`}>search</span>
              <input
                type="text"
                value={search}
                onChange={e => setSearch(e.target.value)}
                placeholder={t("Search conversations...", "ابحث في المحادثات...")}
                className={`flex-1 bg-transparent outline-none text-sm ${dm ? "text-zinc-200 placeholder:text-zinc-600" : "text-zinc-800 placeholder:text-zinc-400"}`}
              />
            </div>
          </div>

          {/* Conversation list */}
          <div className="flex-1 overflow-y-auto">
            {loading ? (
              <div className="flex items-center justify-center h-32">
                <div className={`w-6 h-6 border-2 border-t-transparent rounded-full animate-spin ${dm ? "border-zinc-600" : "border-zinc-300"}`} />
              </div>
            ) : filteredConvs.length === 0 ? (
              <div className="flex flex-col items-center justify-center h-64 px-6 text-center">
                <div className={`w-16 h-16 rounded-full flex items-center justify-center mb-4 ${dm ? "bg-zinc-800" : "bg-zinc-100"}`}>
                  <span className="material-symbols-outlined text-3xl" style={{ color: dm ? "#3f3f46" : "#d4d4d8" }}>forum</span>
                </div>
                <p className={`text-sm font-semibold ${dm ? "text-zinc-400" : "text-zinc-500"}`}>
                  {search ? t("No conversations found", "لم يتم العثور على محادثات") : t("No messages yet", "لا توجد رسائل بعد")}
                </p>
                <p className={`text-xs mt-1 max-w-[200px] ${dm ? "text-zinc-600" : "text-zinc-400"}`}>
                  {t("When you contact a host or receive a message, it will appear here.", "عند التواصل مع مضيف أو استلام رسالة، ستظهر هنا.")}
                </p>
              </div>
            ) : (
              filteredConvs.map(conv => {
                const isActive = conv.partner_id === activePartnerId;
                const color = AVATAR_COLORS[conv.partner_id % AVATAR_COLORS.length];
                return (
                  <div
                    key={conv.partner_id}
                    className={`group w-full flex items-center gap-3 px-4 md:px-5 py-3.5 md:py-4 text-start transition-all relative cursor-pointer ${
                      isActive
                        ? (dm ? "bg-white/[0.06]" : "bg-zinc-50")
                        : (dm ? "hover:bg-white/[0.03]" : "hover:bg-zinc-50/60")
                    }`}
                    onClick={() => { setActivePartnerId(conv.partner_id); setMobileShowThread(true); }}
                  >
                    {/* Active indicator */}
                    {isActive && (
                      <div className="absolute start-0 top-3 bottom-3 w-[3px] rounded-full" style={{ background: dm ? "#fbbf24" : "#ba0036" }} />
                    )}

                    {/* Avatar */}
                    <div className="relative shrink-0">
                      <div className="w-12 h-12 rounded-full flex items-center justify-center text-white font-bold text-base shadow-sm" style={{ background: color }}>
                        {conv.partner_name.charAt(0).toUpperCase()}
                      </div>
                      {conv.unread_count > 0 && (
                        <div className={`absolute -top-0.5 -end-0.5 w-3 h-3 rounded-full ${dm ? "ring-2 ring-[#111113]" : "ring-2 ring-white"}`}
                          style={{ background: dm ? "#fbbf24" : "#ba0036" }} />
                      )}
                    </div>

                    {/* Info */}
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between gap-2">
                        <span className={`text-sm font-bold truncate ${
                          conv.unread_count > 0 ? "" : (dm ? "text-zinc-300" : "text-zinc-600")
                        }`} style={{ fontFamily: "var(--font-headline)" }}>
                          {conv.partner_name}
                        </span>
                        <span className={`text-[10px] shrink-0 ${dm ? "text-zinc-600" : "text-zinc-400"}`}>
                          {timeAgo(conv.last_message_at, lang)}
                        </span>
                      </div>
                      <p className={`text-xs truncate mt-0.5 leading-relaxed ${
                        conv.unread_count > 0
                          ? (dm ? "text-zinc-200 font-semibold" : "text-zinc-700 font-semibold")
                          : (dm ? "text-zinc-500" : "text-zinc-400")
                      }`}>
                        {conv.last_sender_id === userId ? `${t("You", "أنت")}: ` : ""}{conv.last_message}
                      </p>
                    </div>

                    {/* Unread badge or delete button */}
                    {conv.unread_count > 0 ? (
                      <div className="w-5 h-5 rounded-full flex items-center justify-center text-[10px] font-bold text-white shrink-0"
                        style={{ background: dm ? "#d97706" : "#ba0036" }}>
                        {conv.unread_count}
                      </div>
                    ) : (
                      <button
                        onClick={(e) => { e.stopPropagation(); setConfirmDeleteId(conv.partner_id); }}
                        className={`p-1.5 rounded-lg opacity-0 group-hover:opacity-100 transition-all shrink-0 ${
                          dm ? "hover:bg-red-950/30 text-zinc-600 hover:text-red-400" : "hover:bg-red-50 text-zinc-300 hover:text-red-500"
                        }`}
                        title={t("Delete chat", "حذف المحادثة")}
                      >
                        <span className="material-symbols-outlined text-lg">delete</span>
                      </button>
                    )}
                  </div>
                );
              })
            )}
          </div>
        </div>

        {/* ── Thread area ─────────────────────────────────────── */}
        <div className={`${!mobileShowThread ? "hidden md:flex" : "flex"} flex-col flex-1 min-w-0 pb-20 md:pb-0`}>
          {!activePartnerId ? (
            <div className="flex-1 flex flex-col items-center justify-center px-6 pb-20 md:pb-0">
              <div className={`w-20 h-20 rounded-full flex items-center justify-center mb-5 ${dm ? "bg-zinc-800/50" : "bg-zinc-100"}`}>
                <span className="material-symbols-outlined text-4xl" style={{ color: dm ? "#27272a" : "#d4d4d8" }}>sms</span>
              </div>
              <p className={`text-lg font-bold ${dm ? "text-zinc-500" : "text-zinc-400"}`} style={{ fontFamily: "var(--font-headline)" }}>
                {t("Your messages", "رسائلك")}
              </p>
              <p className={`text-sm mt-1 text-center max-w-xs ${dm ? "text-zinc-600" : "text-zinc-400"}`}>
                {t("Select a conversation from the sidebar to start chatting", "اختر محادثة من القائمة لبدء المحادثة")}
              </p>
            </div>
          ) : (
            <>
              {/* Thread header */}
              <div className={`flex items-center justify-between px-5 py-3.5 border-b shrink-0 ${
                dm ? "border-zinc-800 bg-[#111113]" : "border-zinc-100 bg-white"
              }`}>
                <div className="flex items-center gap-3">
                  <button onClick={() => setMobileShowThread(false)} className={`md:hidden rounded-full p-1.5 ${dm ? "hover:bg-white/10" : "hover:bg-zinc-100"}`}>
                    <span className="material-symbols-outlined text-xl">{lang === "ar" ? "arrow_forward" : "arrow_back"}</span>
                  </button>
                  <div className="w-10 h-10 rounded-full flex items-center justify-center text-white font-bold shadow-sm"
                    style={{ background: AVATAR_COLORS[(activeConv?.partner_id ?? 0) % AVATAR_COLORS.length] }}>
                    {activeConv?.partner_name.charAt(0).toUpperCase()}
                  </div>
                  <div>
                    <p className="text-sm font-bold" style={{ fontFamily: "var(--font-headline)" }}>{activeConv?.partner_name}</p>
                    <p className={`text-[11px] ${dm ? "text-zinc-500" : "text-zinc-400"}`}>
                      {activeConv?.partner_role === "admin" ? t("Admin", "مدير") : t("Member", "عضو")} · {activeConv?.partner_email}
                    </p>
                  </div>
                </div>
              </div>

              {/* Messages */}
              <div className={`flex-1 overflow-y-auto px-3 md:px-5 py-4 md:py-6 space-y-1 ${dm ? "bg-[#0c0c0d]" : "bg-[#fafaf9]"}`}>
                {/* Date separator for first message */}
                {messages.length > 0 && (
                  <div className="flex items-center gap-3 py-3">
                    <div className={`flex-1 h-px ${dm ? "bg-zinc-800" : "bg-zinc-200"}`} />
                    <span className={`text-[10px] font-semibold uppercase tracking-wider ${dm ? "text-zinc-600" : "text-zinc-400"}`}>
                      {new Date(messages[0].created_at).toLocaleDateString(lang === "ar" ? "ar-JO" : "en-US", { weekday: "long", month: "short", day: "numeric" })}
                    </span>
                    <div className={`flex-1 h-px ${dm ? "bg-zinc-800" : "bg-zinc-200"}`} />
                  </div>
                )}

                {messages.map((msg, i) => {
                  const isMe = msg.sender_id === userId;
                  const showTime = i === 0 || (new Date(msg.created_at).getTime() - new Date(messages[i-1].created_at).getTime() > 300000);
                  return (
                    <div key={msg.id}>
                      {showTime && i > 0 && (
                        <p className={`text-center text-[10px] py-2 ${dm ? "text-zinc-600" : "text-zinc-400"}`}>
                          {new Date(msg.created_at).toLocaleTimeString(lang === "ar" ? "ar-JO" : "en-US", { hour: "numeric", minute: "2-digit" })}
                        </p>
                      )}
                      <div className={`flex ${isMe ? "justify-end" : "justify-start"} group`}>
                        <div className={`relative max-w-[85%] md:max-w-[70%] rounded-2xl px-3.5 md:px-4 py-2.5 shadow-sm ${
                          isMe
                            ? (dm ? "bg-gradient-to-br from-amber-900/40 to-amber-800/30 text-amber-50 rounded-br-md" : "bg-gradient-to-br from-[#ba0036] to-[#d4214f] text-white rounded-br-md")
                            : (dm ? "bg-zinc-800 text-zinc-200 rounded-bl-md" : "bg-white border border-zinc-200/80 text-zinc-800 rounded-bl-md")
                        }`}>
                          <p className="text-[13px] leading-relaxed">{msg.content}</p>
                          <div className="flex items-center justify-end gap-1 mt-1">
                            <span className={`text-[10px] ${isMe ? (dm ? "text-amber-400/40" : "text-white/50") : (dm ? "text-zinc-600" : "text-zinc-400")}`}>
                              {new Date(msg.created_at).toLocaleTimeString(lang === "ar" ? "ar-JO" : "en-US", { hour: "numeric", minute: "2-digit" })}
                            </span>
                            {isMe && (
                              <span className="material-symbols-outlined" style={{ fontSize: 12, color: msg.is_read ? (dm ? "#fbbf24" : "#60a5fa") : (dm ? "rgba(251,191,36,0.3)" : "rgba(255,255,255,0.4)"), fontVariationSettings: "'FILL' 1" }}>
                                {msg.is_read ? "done_all" : "done"}
                              </span>
                            )}
                          </div>
                        </div>

                        {/* Report button — only on received messages */}
                        {!isMe && (
                          <div className="relative self-center ms-1">
                            <button
                              onClick={() => setContextMenuMsg(contextMenuMsg === msg.id ? null : msg.id)}
                              className={`opacity-0 group-hover:opacity-100 rounded-full p-1 transition-all ${dm ? "hover:bg-white/10" : "hover:bg-zinc-100"}`}
                              title={t("More options", "خيارات")}
                            >
                              <span className="material-symbols-outlined text-sm" style={{ color: dm ? "#555" : "#bbb" }}>more_vert</span>
                            </button>

                            {contextMenuMsg === msg.id && (
                              <div ref={contextRef} className={`absolute end-0 md:start-0 top-full mt-1 w-48 rounded-xl shadow-lg z-50 overflow-hidden ${dm ? "bg-[#1a1a1d] ring-1 ring-white/10" : "bg-white ring-1 ring-black/5"}`}>
                                <button
                                  onClick={() => { setContextMenuMsg(null); setReportMsgId(msg.id); }}
                                  className={`w-full flex items-center gap-2.5 px-4 py-2.5 text-sm text-start transition-colors ${dm ? "text-red-400 hover:bg-white/5" : "text-red-600 hover:bg-red-50"}`}
                                >
                                  <span className="material-symbols-outlined text-base">flag</span>
                                  {t("Report message", "الإبلاغ عن الرسالة")}
                                </button>
                              </div>
                            )}
                          </div>
                        )}
                      </div>
                    </div>
                  );
                })}
                <div ref={messagesEndRef} />
              </div>

              {/* Input */}
              <div className={`px-4 md:px-5 py-3 md:py-3.5 border-t shrink-0 mb-16 md:mb-0 ${dm ? "border-zinc-800 bg-[#111113]" : "border-zinc-100 bg-white"}`}>
                <div className={`flex items-center gap-3 rounded-2xl px-4 py-2.5 transition-colors ${
                  dm ? "bg-zinc-800/40 focus-within:bg-zinc-800/70 focus-within:ring-1 focus-within:ring-zinc-700" : "bg-zinc-100/80 focus-within:bg-zinc-100 focus-within:ring-1 focus-within:ring-zinc-300"
                }`}>
                  <input
                    type="text"
                    value={newMsg}
                    onChange={e => setNewMsg(e.target.value)}
                    onKeyDown={e => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); sendMessage(); } }}
                    placeholder={t("Type a message...", "اكتب رسالة...")}
                    className={`flex-1 bg-transparent outline-none text-sm ${dm ? "text-zinc-200 placeholder:text-zinc-600" : "text-zinc-800 placeholder:text-zinc-400"}`}
                  />
                  <button
                    onClick={sendMessage}
                    disabled={!newMsg.trim() || sending}
                    className={`w-9 h-9 rounded-xl flex items-center justify-center transition-all shrink-0 ${
                      newMsg.trim()
                        ? (dm ? "bg-amber-600 hover:bg-amber-500 text-white shadow-md shadow-amber-900/30" : "bg-[#ba0036] hover:bg-[#920029] text-white shadow-md shadow-red-200")
                        : (dm ? "bg-zinc-800 text-zinc-600" : "bg-zinc-200 text-zinc-400")
                    }`}
                  >
                    <span className="material-symbols-outlined text-lg" style={{ fontVariationSettings: "'FILL' 1" }}>
                      {sending ? "hourglass_top" : "send"}
                    </span>
                  </button>
                </div>
              </div>
            </>
          )}
        </div>
      </div>

      {/* ── Delete Conversation Modal ────────────────────────── */}
      {confirmDeleteId && (
        <div className="fixed inset-0 bg-black/50 z-[100] flex items-end md:items-center justify-center md:p-4" onClick={() => { if (!deleting) setConfirmDeleteId(null); }}>
          <div
            className={`w-full md:max-w-sm rounded-t-2xl md:rounded-2xl overflow-hidden shadow-2xl ${dm ? "bg-[#1a1a1d]" : "bg-white"}`}
            onClick={e => e.stopPropagation()}
          >
            <div className="flex flex-col items-center py-8 px-6 text-center">
              <div className={`w-14 h-14 rounded-full flex items-center justify-center mb-4 ${dm ? "bg-red-950/30" : "bg-red-50"}`}>
                <span className="material-symbols-outlined text-3xl text-red-500">delete_forever</span>
              </div>
              <h3 className="text-lg font-bold mb-1" style={{ fontFamily: "var(--font-headline)" }}>
                {t("Delete conversation?", "حذف المحادثة؟")}
              </h3>
              <p className={`text-sm max-w-xs ${dm ? "text-zinc-500" : "text-zinc-400"}`}>
                {t(
                  "This will permanently delete all messages in this conversation. This action cannot be undone.",
                  "سيؤدي هذا إلى حذف جميع الرسائل في هذه المحادثة نهائياً. لا يمكن التراجع عن هذا الإجراء."
                )}
              </p>
            </div>
            <div className={`flex gap-3 px-6 pb-6 ${lang === "ar" ? "flex-row-reverse" : ""}`}>
              <button
                onClick={() => setConfirmDeleteId(null)}
                disabled={deleting}
                className={`flex-1 py-3 rounded-xl text-sm font-bold transition-colors ${
                  dm ? "bg-zinc-800 text-zinc-300 hover:bg-zinc-700" : "bg-zinc-100 text-zinc-700 hover:bg-zinc-200"
                }`}
              >
                {t("Cancel", "إلغاء")}
              </button>
              <button
                onClick={() => deleteConversation(confirmDeleteId)}
                disabled={deleting}
                className="flex-1 py-3 rounded-xl text-sm font-bold text-white bg-red-600 hover:bg-red-500 transition-colors disabled:opacity-50"
              >
                {deleting ? t("Deleting...", "جارِ الحذف...") : t("Delete", "حذف")}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ── Report Modal ──────────────────────────────────────── */}
      {reportMsgId && (
        <div className="fixed inset-0 bg-black/50 z-[100] flex items-end md:items-center justify-center md:p-4" onClick={() => { if (!reportSending) { setReportMsgId(null); setReportReason(""); setReportDetails(""); } }}>
          <div
            className={`w-full md:max-w-md rounded-t-2xl md:rounded-2xl overflow-hidden shadow-2xl max-h-[85vh] overflow-y-auto ${dm ? "bg-[#1a1a1d]" : "bg-white"}`}
            onClick={e => e.stopPropagation()}
          >
            {reportDone ? (
              <div className="flex flex-col items-center justify-center py-12 px-6">
                <div className="w-14 h-14 rounded-full bg-green-500/10 flex items-center justify-center mb-3">
                  <span className="material-symbols-outlined text-3xl text-green-500" style={{ fontVariationSettings: "'FILL' 1" }}>check_circle</span>
                </div>
                <p className="text-base font-bold" style={{ fontFamily: "var(--font-headline)" }}>{t("Report submitted", "تم إرسال البلاغ")}</p>
                <p className={`text-sm mt-1 ${dm ? "text-zinc-500" : "text-zinc-400"}`}>{t("Our team will review it shortly.", "سيقوم فريقنا بمراجعته قريباً.")}</p>
              </div>
            ) : (
              <>
                {/* Header */}
                <div className={`flex items-center justify-between px-5 py-4 border-b ${dm ? "border-zinc-800" : "border-zinc-100"}`}>
                  <div className="flex items-center gap-2">
                    <span className="material-symbols-outlined text-xl text-red-500">flag</span>
                    <h3 className="text-base font-bold" style={{ fontFamily: "var(--font-headline)" }}>{t("Report message", "الإبلاغ عن رسالة")}</h3>
                  </div>
                  <button onClick={() => { setReportMsgId(null); setReportReason(""); setReportDetails(""); }}
                    className={`rounded-full p-1.5 ${dm ? "hover:bg-white/10" : "hover:bg-zinc-100"}`}>
                    <span className="material-symbols-outlined text-lg">close</span>
                  </button>
                </div>

                <div className="px-5 py-4 space-y-4">
                  <p className={`text-sm ${dm ? "text-zinc-400" : "text-zinc-500"}`}>
                    {t("Why are you reporting this message?", "لماذا تبلغ عن هذه الرسالة؟")}
                  </p>

                  {/* Reason selection */}
                  <div className="space-y-2">
                    {REPORT_REASONS.map(r => (
                      <button
                        key={r.id}
                        onClick={() => setReportReason(r.id)}
                        className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-start transition-all border-2 ${
                          reportReason === r.id
                            ? (dm ? "border-amber-500/50 bg-amber-950/20" : "border-[#ba0036]/30 bg-red-50/50")
                            : (dm ? "border-zinc-800 hover:border-zinc-700" : "border-zinc-200 hover:border-zinc-300")
                        }`}
                      >
                        <span className={`material-symbols-outlined text-lg ${reportReason === r.id ? (dm ? "text-amber-400" : "text-[#ba0036]") : (dm ? "text-zinc-500" : "text-zinc-400")}`}>
                          {r.icon}
                        </span>
                        <span className={`text-sm font-semibold ${reportReason === r.id ? "" : (dm ? "text-zinc-300" : "text-zinc-600")}`}>
                          {t(r.en, r.ar)}
                        </span>
                        {reportReason === r.id && (
                          <span className="material-symbols-outlined ms-auto text-lg" style={{ color: dm ? "#fbbf24" : "#ba0036", fontVariationSettings: "'FILL' 1" }}>
                            check_circle
                          </span>
                        )}
                      </button>
                    ))}
                  </div>

                  {/* Details */}
                  <textarea
                    value={reportDetails}
                    onChange={e => setReportDetails(e.target.value)}
                    placeholder={t("Additional details (optional)...", "تفاصيل إضافية (اختياري)...")}
                    rows={3}
                    className={`w-full rounded-xl px-4 py-3 text-sm outline-none resize-none transition-colors ${
                      dm ? "bg-zinc-800/60 text-zinc-200 placeholder:text-zinc-600 focus:bg-zinc-800" : "bg-zinc-50 text-zinc-800 placeholder:text-zinc-400 focus:bg-zinc-100 border border-zinc-200"
                    }`}
                  />
                </div>

                {/* Footer */}
                <div className={`flex items-center justify-end gap-3 px-5 py-4 border-t ${dm ? "border-zinc-800" : "border-zinc-100"}`}>
                  <button
                    onClick={() => { setReportMsgId(null); setReportReason(""); setReportDetails(""); }}
                    className={`px-4 py-2 rounded-xl text-sm font-semibold transition-colors ${dm ? "hover:bg-white/5 text-zinc-400" : "hover:bg-zinc-100 text-zinc-600"}`}
                  >
                    {t("Cancel", "إلغاء")}
                  </button>
                  <button
                    onClick={submitReport}
                    disabled={!reportReason || reportSending}
                    className={`px-5 py-2 rounded-xl text-sm font-bold text-white transition-all ${
                      reportReason
                        ? (dm ? "bg-red-600 hover:bg-red-500 shadow-md" : "bg-red-600 hover:bg-red-500 shadow-md shadow-red-200")
                        : (dm ? "bg-zinc-700 text-zinc-500" : "bg-zinc-200 text-zinc-400")
                    }`}
                  >
                    {reportSending ? t("Sending...", "جارِ الإرسال...") : t("Submit Report", "إرسال البلاغ")}
                  </button>
                </div>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
