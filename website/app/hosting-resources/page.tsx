"use client";

import { useState } from "react";
import Link from "next/link";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { useAppStore } from "@/store/useAppStore";

const TIPS = [
  { icon: "trending_up", color: "text-violet-600", bg: "bg-violet-50", title: "Use Dynamic Pricing", titleAr: "استخدم التسعير الديناميكي", body: "Adjust your nightly rate based on demand, season, and local events. Hosts using smart pricing tools earn 10–40% more than those on fixed rates.", bodyAr: "اضبط سعرك الليلي بناءً على الطلب والموسم والأحداث المحلية. يكسب المضيفون الذين يستخدمون أدوات التسعير الذكية 10-40% أكثر من أولئك الذين يعتمدون على الأسعار الثابتة." },
  { icon: "photo_camera", color: "text-sky-600", bg: "bg-sky-50", title: "Invest in Pro Photography", titleAr: "استثمر في التصوير الاحترافي", body: "Listings with professional photos earn up to 40% more per night. Shoot in daylight, stage every room, and highlight what makes your space unique.", bodyAr: "الإعلانات ذات الصور الاحترافية تكسب ما يصل إلى 40% أكثر لكل ليلة. صوّر في ضوء النهار، ورتّب كل غرفة، وأبرز ما يجعل مساحتك فريدة." },
  { icon: "schedule_send", color: "text-emerald-600", bg: "bg-emerald-50", title: "Automate Guest Messages", titleAr: "أتمتة رسائل الضيوف", body: "Set up a welcome message after booking, check-in details 2 days before arrival, and checkout instructions the morning of departure.", bodyAr: "أعد رسالة ترحيب بعد الحجز وتفاصيل تسجيل الوصول قبل يومين من الوصول وتعليمات المغادرة في صباح يوم المغادرة." },
  { icon: "bolt", color: "text-amber-600", bg: "bg-amber-50", title: "Reply Within 1 Hour", titleAr: "رد خلال ساعة واحدة", body: "Fast responses win bookings and boost your ranking. Use saved message templates for common questions so you can answer in seconds.", bodyAr: "الردود السريعة تكسب الحجوزات وتعزز ترتيبك. استخدم قوالب رسائل محفوظة للأسئلة الشائعة حتى تتمكن من الإجابة في ثوانٍ." },
  { icon: "cleaning_services", color: "text-rose-600", bg: "bg-rose-50", title: "Make Cleanliness Non-Negotiable", titleAr: "اجعل النظافة أمرًا لا تفاوض عليه", body: "Cleanliness is the #1 reason for low reviews. Use a detailed turnover checklist, a professional cleaner, and always do a walkthrough before every stay.", bodyAr: "النظافة هي السبب الأول للتقييمات المنخفضة. استخدم قائمة تفصيلية للتسليم ومنظفًا محترفًا، وقم دائمًا بجولة تفتيشية قبل كل إقامة." },
  { icon: "wifi", color: "text-blue-600", bg: "bg-blue-50", title: "Stock the Right Amenities", titleAr: "وفّر المرافق المناسبة", body: "Fast Wi-Fi, a stocked kitchen, quality linens, and blackout curtains are baseline expectations. A bedside charger or local snack can make your listing memorable.", bodyAr: "الواي فاي السريع ومطبخ مجهز وبياضات أسرة عالية الجودة وستائر معتمة هي توقعات أساسية. شاحن جانب السرير أو وجبة خفيفة محلية يمكن أن يجعل إعلانك لا يُنسى." },
  { icon: "description", color: "text-indigo-600", bg: "bg-indigo-50", title: "Write Honest Descriptions", titleAr: "اكتب أوصافًا صادقة", body: "Set the right expectations upfront. Guests who know exactly what to expect arrive happy — and happy guests leave 5-star reviews.", bodyAr: "ضع التوقعات الصحيحة مسبقًا. الضيوف الذين يعرفون بالضبط ما يتوقعون يصلون سعداء — والضيوف السعداء يتركون تقييمات 5 نجوم." },
  { icon: "redeem", color: "text-pink-600", bg: "bg-pink-50", title: "Add a Personal Welcome Touch", titleAr: "أضف لمسة ترحيب شخصية", body: "A welcome basket with water, a local snack, and a handwritten note costs very little but leaves a lasting impression that guests mention in reviews.", bodyAr: "سلة ترحيب تحتوي على مياه ووجبة خفيفة محلية وملاحظة مكتوبة بخط اليد تكلف القليل جدًا لكنها تترك انطباعًا دائمًا يذكره الضيوف في التقييمات." },
  { icon: "star", color: "text-yellow-500", bg: "bg-yellow-50", title: "Ask for Reviews at the Right Time", titleAr: "اطلب التقييمات في الوقت المناسب", body: "Send a warm follow-up within 24 hours of checkout while the stay is still fresh. Keep it genuine — don't beg, just make it easy.", bodyAr: "أرسل متابعة دافئة خلال 24 ساعة من تسجيل المغادرة بينما لا تزال الإقامة حاضرة في الذاكرة. كن صادقًا — لا تتوسل، فقط اجعلها سهلة." },
  { icon: "forum", color: "text-teal-600", bg: "bg-teal-50", title: "Respond to Every Review", titleAr: "رد على كل تقييم", body: "Replying to reviews — good and bad — shows future guests you're attentive. For critical reviews, stay calm, acknowledge the issue, and explain your fix.", bodyAr: "الرد على التقييمات — الجيدة والسيئة — يُظهر للضيوف المستقبليين أنك منتبه. للتقييمات النقدية، ابق هادئًا واعترف بالمشكلة واشرح حلك." },
];

export default function HostingResourcesPage() {
  const lang = useAppStore((s) => s.lang);
  const t = (en: string, ar: string) => (lang === "ar" ? ar : en);
  const [tipsOpen, setTipsOpen] = useState(false);
  const [checked, setChecked] = useState<Set<number>>(new Set());

  function toggleTip(i: number) {
    setChecked((prev) => {
      const next = new Set(prev);
      next.has(i) ? next.delete(i) : next.add(i);
      return next;
    });
  }

  return (
    <div className="min-h-screen flex flex-col bg-[#fcf9f8]">
      <Navbar searchBar={false} />

      <main className="max-w-3xl mx-auto px-4 py-16 flex-1 w-full">
        <div className="mb-16">
          <h1
            className="text-4xl md:text-5xl font-extrabold tracking-tight mb-6"
            style={{ fontFamily: "var(--font-headline)" }}
          >
            {t("Hosting Resources", "موارد الاستضافة")}
          </h1>
          <p className="text-xl text-zinc-500 leading-relaxed">
            {t(
              "Solutions to help you succeed as a host. Whether you are just starting or have been hosting for years, we have the tools and advice you need.",
              "حلول لمساعدتك على النجاح كمضيف. سواء كنت في بدايتك أو كنت تستضيف منذ سنوات، لدينا الأدوات والنصائح التي تحتاجها."
            )}
          </p>
        </div>

        <div className="space-y-16">
          {/* Getting Started */}
          <section>
            <h2
              className="text-2xl font-bold mb-6 flex items-center gap-3"
              style={{ fontFamily: "var(--font-headline)" }}
            >
              <span className="material-symbols-outlined text-[#ba0036]" style={{ fontVariationSettings: "'FILL' 1" }}>
                rocket_launch
              </span>
              {t("Getting Started", "البدء")}
            </h2>
            <div className="bg-white p-8 rounded-3xl border border-zinc-100 shadow-sm">
              <p className="text-zinc-500 mb-6 leading-relaxed">
                {t(
                  "Discover how easy it is to set up your listing, take great photos, and welcome your first guests to Rentify.",
                  "اكتشف مدى سهولة إعداد إعلانك والتقاط صور رائعة والترحيب بضيوفك الأوائل في رينتيفاي."
                )}
              </p>
              <Link
                href="/add"
                className="inline-flex items-center gap-2 bg-[#ba0036] text-white px-8 py-3 rounded-xl font-bold hover:bg-[#920029] transition-all"
                style={{ fontFamily: "var(--font-headline)" }}
              >
                {t("Launch Your Listing", "أطلق إعلانك")}
              </Link>
            </div>
          </section>

          {/* Hosting Tips */}
          <section>
            <h2
              className="text-2xl font-bold mb-6 flex items-center gap-3"
              style={{ fontFamily: "var(--font-headline)" }}
            >
              <span className="material-symbols-outlined text-emerald-600" style={{ fontVariationSettings: "'FILL' 1" }}>
                lightbulb
              </span>
              {t("Hosting Tips", "نصائح الاستضافة")}
            </h2>
            <div className="bg-white rounded-3xl border border-zinc-100 shadow-sm overflow-hidden">
              <div className="p-8 pb-6">
                <p className="text-zinc-500 leading-relaxed">
                  {t(
                    "Learn the best practices for pricing, cleanliness, and communication to earn top reviews from your guests.",
                    "تعلم أفضل الممارسات للتسعير والنظافة والتواصل للحصول على أفضل التقييمات من ضيوفك."
                  )}
                </p>
              </div>

              {tipsOpen && (
                <div className="px-8 pb-2">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-6">
                    {TIPS.map((tip, i) => {
                      const isChecked = checked.has(i);
                      return (
                        <div
                          key={i}
                          onClick={() => toggleTip(i)}
                          className={`flex items-start gap-3 p-4 rounded-2xl border cursor-pointer select-none transition-all hover:shadow-md ${
                            isChecked ? "bg-emerald-50 border-emerald-300" : "bg-white border-zinc-200 hover:border-zinc-300"
                          }`}
                        >
                          <div className={`w-9 h-9 ${tip.bg} rounded-xl flex items-center justify-center shrink-0 ${tip.color}`}>
                            <span className="material-symbols-outlined text-lg" style={{ fontVariationSettings: "'FILL' 1" }}>
                              {tip.icon}
                            </span>
                          </div>
                          <div className="flex-1 min-w-0">
                            <p className="font-bold text-sm leading-snug mb-1" style={{ fontFamily: "var(--font-headline)" }}>
                              {t(tip.title, tip.titleAr)}
                            </p>
                            <p className="text-zinc-500 text-xs leading-relaxed">{t(tip.body, tip.bodyAr)}</p>
                          </div>
                          <span
                            className={`material-symbols-outlined text-xl shrink-0 mt-0.5 transition-colors ${
                              isChecked ? "text-emerald-500" : "text-zinc-200"
                            }`}
                            style={{ fontVariationSettings: "'FILL' 1" }}
                          >
                            check_circle
                          </span>
                        </div>
                      );
                    })}
                  </div>
                  {/* Progress bar */}
                  <div className="flex items-center gap-3 mb-6">
                    <div className="flex-1 bg-zinc-100 rounded-full h-1.5">
                      <div
                        className="bg-emerald-500 h-1.5 rounded-full transition-all duration-500"
                        style={{ width: `${(checked.size / TIPS.length) * 100}%` }}
                      />
                    </div>
                    <span className="text-xs font-semibold text-zinc-400 whitespace-nowrap">
                      {checked.size} / {TIPS.length}
                    </span>
                  </div>
                </div>
              )}

              <div className="px-8 pb-8 flex flex-wrap gap-3 items-center">
                <button
                  onClick={() => setTipsOpen((v) => !v)}
                  className="group flex items-center gap-2 bg-zinc-900 text-white px-7 py-3 rounded-xl font-bold hover:bg-zinc-700 active:scale-95 transition-all"
                  style={{ fontFamily: "var(--font-headline)" }}
                >
                  <span
                    className="material-symbols-outlined text-emerald-400 text-xl transition-transform group-hover:rotate-12"
                    style={{ fontVariationSettings: "'FILL' 1" }}
                  >
                    lightbulb
                  </span>
                  {tipsOpen ? t("Hide Tips", "إخفاء النصائح") : t("Read the Tips", "اقرأ النصائح")}
                  <span className="material-symbols-outlined text-base transition-transform" style={{ transform: tipsOpen ? "rotate(180deg)" : "none" }}>
                    expand_more
                  </span>
                </button>
                {!tipsOpen && (
                  <span className="text-xs font-bold text-emerald-700 bg-emerald-100 px-3 py-1.5 rounded-full">
                    {t("10 expert tips inside", "10 نصائح خبراء بالداخل")}
                  </span>
                )}
              </div>
            </div>
          </section>

          {/* Safety & Trust */}
          <section>
            <h2
              className="text-2xl font-bold mb-6 flex items-center gap-3"
              style={{ fontFamily: "var(--font-headline)" }}
            >
              <span className="material-symbols-outlined text-amber-600" style={{ fontVariationSettings: "'FILL' 1" }}>
                shield
              </span>
              {t("Safety & Trust", "الأمان والثقة")}
            </h2>
            <div className="bg-white p-8 rounded-3xl border border-zinc-100 shadow-sm">
              <p className="text-zinc-500 mb-6 leading-relaxed">
                {t(
                  "Explore our comprehensive protection programs, community standards, and safety resources designed for your peace of mind.",
                  "استكشف برامج الحماية الشاملة لدينا ومعايير المجتمع وموارد الأمان المصممة لراحة بالك."
                )}
              </p>
              <Link
                href="/help"
                className="inline-flex items-center gap-2 bg-zinc-100 text-zinc-900 px-8 py-3 rounded-xl font-bold hover:bg-zinc-200 transition-all"
                style={{ fontFamily: "var(--font-headline)" }}
              >
                {t("Explore Protection", "استكشف الحماية")}
              </Link>
            </div>
          </section>
        </div>
      </main>

      <Footer />
    </div>
  );
}
