"use client";

import { useState } from "react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { useAppStore } from "@/store/useAppStore";

export default function ContactUsPage() {
  const lang = useAppStore((s) => s.lang);
  const t = (en: string, ar: string) => (lang === "ar" ? ar : en);

  const [form, setForm] = useState({ name: "", email: "", subject: "", message: "" });
  const [sent, setSent] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSent(true);
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#fcf9f8]">
      <Navbar searchBar={false} />

      <main className="max-w-2xl mx-auto px-4 py-16 flex-1 w-full">
        <h1 className="text-4xl font-extrabold tracking-tight mb-3" style={{ fontFamily: "var(--font-headline)" }}>
          {t("Contact Us", "تواصل معنا")}
        </h1>
        <p className="text-zinc-500 mb-10">
          {t("Have a question or need help? Our team is happy to assist.", "هل لديك سؤال أو تحتاج مساعدة؟ فريقنا سعيد بمساعدتك.")}
        </p>

        {sent ? (
          <div className="bg-emerald-50 border border-emerald-200 rounded-2xl p-8 text-center">
            <span className="material-symbols-outlined text-5xl text-emerald-500 block mb-3" style={{ fontVariationSettings: "'FILL' 1" }}>
              check_circle
            </span>
            <h2 className="text-xl font-bold text-emerald-800 mb-2" style={{ fontFamily: "var(--font-headline)" }}>
              {t("Message sent!", "تم إرسال رسالتك!")}
            </h2>
            <p className="text-emerald-700 text-sm">
              {t("We'll get back to you within 24 hours.", "سنرد عليك خلال 24 ساعة.")}
            </p>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="bg-white border border-zinc-200 rounded-3xl p-8 shadow-sm flex flex-col gap-5">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              <div>
                <label className="text-xs font-semibold text-zinc-500 mb-1.5 block">{t("Name", "الاسم")}</label>
                <input
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  required
                  className="w-full border border-zinc-300 rounded-xl px-4 py-3 text-sm outline-none focus:border-[#ba0036]"
                />
              </div>
              <div>
                <label className="text-xs font-semibold text-zinc-500 mb-1.5 block">{t("Email", "البريد")}</label>
                <input
                  type="email"
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                  required
                  className="w-full border border-zinc-300 rounded-xl px-4 py-3 text-sm outline-none focus:border-[#ba0036]"
                />
              </div>
            </div>
            <div>
              <label className="text-xs font-semibold text-zinc-500 mb-1.5 block">{t("Subject", "الموضوع")}</label>
              <input
                value={form.subject}
                onChange={(e) => setForm({ ...form, subject: e.target.value })}
                required
                className="w-full border border-zinc-300 rounded-xl px-4 py-3 text-sm outline-none focus:border-[#ba0036]"
              />
            </div>
            <div>
              <label className="text-xs font-semibold text-zinc-500 mb-1.5 block">{t("Message", "الرسالة")}</label>
              <textarea
                value={form.message}
                onChange={(e) => setForm({ ...form, message: e.target.value })}
                required
                rows={5}
                className="w-full border border-zinc-300 rounded-xl px-4 py-3 text-sm outline-none focus:border-[#ba0036] resize-none"
              />
            </div>
            <button
              type="submit"
              className="bg-[#ba0036] text-white font-bold py-3.5 rounded-xl hover:bg-[#920029] active:scale-[0.98] transition-all shadow-lg shadow-red-100"
              style={{ fontFamily: "var(--font-headline)" }}
            >
              {t("Send Message", "إرسال الرسالة")}
            </button>
          </form>
        )}

        {/* Direct contact info */}
        <div className="mt-10 grid grid-cols-1 sm:grid-cols-3 gap-4">
          {[
            { icon: "email", label: t("Email", "البريد"), value: "support@rentify.jo" },
            { icon: "phone", label: t("Phone", "الهاتف"), value: "+962 6 xxx xxxx" },
            { icon: "location_on", label: t("Office", "المكتب"), value: t("Amman, Jordan", "عمان، الأردن") },
          ].map((item) => (
            <div key={item.icon} className="bg-white border border-zinc-200 rounded-2xl p-5 text-center">
              <span className="material-symbols-outlined text-2xl text-[#ba0036] block mb-2" style={{ fontVariationSettings: "'FILL' 1" }}>
                {item.icon}
              </span>
              <p className="text-xs text-zinc-400 mb-1">{item.label}</p>
              <p className="font-semibold text-sm">{item.value}</p>
            </div>
          ))}
        </div>
      </main>

      <Footer />
    </div>
  );
}
