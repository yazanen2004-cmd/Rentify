"use client";

import Link from "next/link";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { useAppStore } from "@/store/useAppStore";

export default function HostingEssentialsPage() {
  const lang = useAppStore((s) => s.lang);
  const t = (en: string, ar: string) => (lang === "ar" ? ar : en);

  const cards = [
    {
      icon: "login",
      color: "text-amber-600",
      bg: "bg-amber-100",
      heading: t("Check-in Process", "عملية تسجيل الوصول"),
      body: t(
        "Communicate your check-in instructions clearly before arrival. Consider a lockbox or smart lock for self check-in. Always confirm the guest's arrival time in advance.",
        "أرسل تعليمات تسجيل الوصول بوضوح قبل الوصول. فكر في استخدام صندوق مفاتيح أو قفل ذكي لتسجيل الوصول الذاتي. تأكد دائمًا من وقت وصول الضيف مسبقًا."
      ),
      list: null,
    },
    {
      icon: "logout",
      color: "text-amber-600",
      bg: "bg-amber-100",
      heading: t("Check-out Process", "عملية تسجيل المغادرة"),
      body: t(
        "Send check-out reminders 24 hours before. Clearly state expectations such as leaving keys, taking out trash, and checkout time. Leave a message thanking the guest.",
        "أرسل تذكيرات تسجيل المغادرة قبل 24 ساعة. حدد التوقعات بوضوح مثل ترك المفاتيح وإخراج القمامة ووقت المغادرة. اترك رسالة شكر للضيف."
      ),
      list: null,
    },
    {
      icon: "wifi",
      color: "text-amber-600",
      bg: "bg-amber-100",
      heading: t("Must-Have Amenities", "المرافق الأساسية"),
      body: null,
      list: [
        t("Fast Wi-Fi with password visible", "واي فاي سريع مع كلمة المرور ظاهرة"),
        t("Clean towels and bed linens", "مناشف نظيفة وبياضات أسرة"),
        t("Soap, shampoo, and toilet paper", "صابون وشامبو وورق حمام"),
        t("Kitchen basics (kettle, cups, plates)", "أساسيات المطبخ (غلاية، أكواب، أطباق)"),
      ],
    },
    {
      icon: "forum",
      color: "text-amber-600",
      bg: "bg-amber-100",
      heading: t("Guest Communication", "التواصل مع الضيوف"),
      body: t(
        "Respond to messages within 1 hour for a better response rate. Keep all communication inside the Rentify platform. Be professional, warm, and clear.",
        "رد على الرسائل خلال ساعة واحدة للحصول على معدل استجابة أفضل. احتفظ بجميع الاتصالات داخل منصة رينتيفاي. كن محترفًا ودافئًا وواضحًا."
      ),
      list: null,
    },
    {
      icon: "star",
      color: "text-amber-600",
      bg: "bg-amber-100",
      heading: t("Getting Great Reviews", "الحصول على تقييمات رائعة"),
      body: t(
        "Exceed expectations with small touches: a welcome note, local snacks, or a city guide. After check-out, politely ask guests to leave a review. Always review your guests too.",
        "تجاوز التوقعات بلمسات صغيرة: رسالة ترحيب، وجبات خفيفة محلية، أو دليل المدينة. بعد تسجيل المغادرة، اطلب من الضيوف بأدب ترك تقييم. قيّم ضيوفك أيضًا دائمًا."
      ),
      list: null,
    },
    {
      icon: "event_busy",
      color: "text-amber-600",
      bg: "bg-amber-100",
      heading: t("Managing Cancellations", "إدارة الإلغاءات"),
      body: t(
        "Choose a cancellation policy that fits your comfort level (Flexible, Moderate, or Strict). Avoid cancelling confirmed bookings — it negatively impacts your hosting score.",
        "اختر سياسة إلغاء تناسب مستوى راحتك (مرنة أو معتدلة أو صارمة). تجنب إلغاء الحجوزات المؤكدة — فذلك يؤثر سلبًا على تقييم الاستضافة الخاص بك."
      ),
      list: null,
    },
  ];

  return (
    <div className="min-h-screen flex flex-col bg-[#fcf9f8]">
      <Navbar searchBar={false} />

      <main className="max-w-3xl mx-auto px-4 py-16 flex-1 w-full">
        <div className="mb-12">
          <span className="text-xs font-semibold uppercase tracking-widest text-[#ba0036] mb-3 block">
            {t("Hosting", "الاستضافة")}
          </span>
          <h1
            className="text-4xl md:text-5xl font-extrabold tracking-tight mb-5"
            style={{ fontFamily: "var(--font-headline)" }}
          >
            {t("Hosting Essentials", "أساسيات الاستضافة")}
          </h1>
          <p className="text-xl text-zinc-500 leading-relaxed">
            {t(
              "Everything you need to deliver a 5-star experience for your guests, from check-in to check-out and beyond.",
              "كل ما تحتاجه لتقديم تجربة 5 نجوم لضيوفك، من تسجيل الوصول إلى المغادرة وما بعدها."
            )}
          </p>
        </div>

        {/* 2-column grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5 mb-10">
          {cards.map((c, i) => (
            <div key={i} className="bg-white rounded-2xl border border-zinc-100 shadow-sm p-6">
              <div className={`w-11 h-11 ${c.bg} rounded-xl flex items-center justify-center ${c.color} mb-4`}>
                <span className="material-symbols-outlined text-2xl" style={{ fontVariationSettings: "'FILL' 0" }}>
                  {c.icon}
                </span>
              </div>
              <h2 className="font-bold text-lg mb-2" style={{ fontFamily: "var(--font-headline)" }}>
                {c.heading}
              </h2>
              {c.body && <p className="text-zinc-500 text-sm leading-relaxed">{c.body}</p>}
              {c.list && (
                <ul className="space-y-1">
                  {c.list.map((item, j) => (
                    <li key={j} className="flex items-center gap-2 text-zinc-500 text-sm">
                      <span className="material-symbols-outlined text-base text-amber-600" style={{ fontVariationSettings: "'FILL' 0" }}>
                        check
                      </span>
                      {item}
                    </li>
                  ))}
                </ul>
              )}
            </div>
          ))}
        </div>

        {/* Host Dashboard callout */}
        <div className="p-8 bg-zinc-900 rounded-2xl text-white mb-10">
          <h3 className="font-bold text-xl mb-3" style={{ fontFamily: "var(--font-headline)" }}>
            {t("Your Host Dashboard", "لوحة تحكم المضيف")}
          </h3>
          <p className="text-zinc-400 text-sm leading-relaxed mb-4">
            {t(
              "Access all your bookings, messages, calendar, earnings, and listing performance from one central place.",
              "اطلع على جميع حجوزاتك ورسائلك وتقويمك وأرباحك وأداء إعلاناتك من مكان مركزي واحد."
            )}
          </p>
          <Link
            href="/"
            className="inline-flex items-center bg-white text-zinc-900 font-bold px-6 py-3 rounded-xl hover:bg-zinc-100 transition-colors text-sm"
            style={{ fontFamily: "var(--font-headline)" }}
          >
            {t("Go to Dashboard", "انتقل إلى لوحة التحكم")}
          </Link>
        </div>

        <div>
          <Link
            href="/contactus"
            className="inline-flex items-center gap-2 px-8 py-4 rounded-xl font-bold bg-[#ba0036] text-white hover:bg-[#920029] shadow-lg shadow-red-100 transition-all"
            style={{ fontFamily: "var(--font-headline)" }}
          >
            {t("Contact Support", "تواصل مع الدعم")}
          </Link>
        </div>
      </main>

      <Footer />
    </div>
  );
}
