"use client";

import Link from "next/link";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { useAppStore } from "@/store/useAppStore";

export default function ReportingAnIssuePage() {
  const lang = useAppStore((s) => s.lang);
  const t = (en: string, ar: string) => (lang === "ar" ? ar : en);

  const issueTypes = [
    { icon: "apartment", text: t("Property doesn't match the listing", "العقار لا يطابق الإعلان") },
    { icon: "warning", text: t("Safety hazard at a property", "خطر أمني في عقار") },
    { icon: "no_photography", text: t("Hidden cameras or privacy violation", "كاميرات خفية أو انتهاك الخصوصية") },
    { icon: "block", text: t("Harassment or inappropriate behavior", "مضايقة أو سلوك غير لائق") },
    { icon: "money_off", text: t("Payment or billing dispute", "نزاع في الدفع أو الفواتير") },
    { icon: "gavel", text: t("Discrimination (see our policy)", "التمييز (انظر سياستنا)") },
  ];

  const steps = [
    {
      num: "1",
      heading: t("During your stay", "أثناء إقامتك"),
      body: t(
        "Contact us immediately via the Help Center chat or call our 24/7 support line. For emergencies, call Jordan emergency services at 911 first.",
        "تواصل معنا فورًا عبر دردشة مركز المساعدة أو اتصل بخط دعمنا المتاح 24/7. في حالات الطوارئ، اتصل بخدمات الطوارئ الأردنية على 911 أولًا."
      ),
    },
    {
      num: "2",
      heading: t("After your stay", "بعد إقامتك"),
      body: t(
        "Go to your booking history, select the reservation, and click Report an Issue. Describe what happened and attach any relevant photos or screenshots.",
        "انتقل إلى سجل حجوزاتك، حدد الحجز، وانقر على الإبلاغ عن مشكلة. صف ما حدث وأرفق أي صور أو لقطات شاشة ذات صلة."
      ),
    },
    {
      num: "3",
      heading: t("Report a listing or user", "الإبلاغ عن إعلان أو مستخدم"),
      body: t(
        "On any listing or user profile page, click the ⋯ More menu and select Report. Our Trust & Safety team reviews every report within 48 hours.",
        "في أي صفحة إعلان أو ملف تعريف مستخدم، انقر على قائمة ⋯ المزيد وحدد الإبلاغ. يراجع فريق الثقة والأمان لدينا كل تقرير خلال 48 ساعة."
      ),
    },
  ];

  const aftermath = [
    { text: t("Acknowledgement — You'll receive a confirmation within 1 hour that your report has been received.", "التأكيد — ستتلقى تأكيدًا خلال ساعة واحدة بأنه تم استلام تقريرك.") },
    { text: t("Investigation — Our Trust & Safety team reviews all evidence and may contact both parties for clarification.", "التحقيق — يراجع فريق الثقة والأمان لدينا جميع الأدلة وقد يتصل بالطرفين للتوضيح.") },
    { text: t("Resolution — Action is taken within 48–72 hours. Depending on the severity, this may include warnings, refunds, listing removal, or account suspension.", "الحل — يتم اتخاذ إجراء خلال 48-72 ساعة. حسب الخطورة، قد يشمل ذلك تحذيرات أو مبالغ مستردة أو إزالة الإعلان أو تعليق الحساب.") },
    { text: t("Follow-up — We'll notify you of the outcome via email.", "المتابعة — سنخطرك بالنتيجة عبر البريد الإلكتروني.") },
  ];

  return (
    <div className="min-h-screen flex flex-col bg-[#fcf9f8]">
      <Navbar searchBar={false} />

      <main className="max-w-3xl mx-auto px-4 py-16 flex-1 w-full">
        <div className="mb-12">
          <span className="text-xs font-semibold uppercase tracking-widest text-emerald-600 mb-3 block">
            {t("Safety & Trust", "الأمان والثقة")}
          </span>
          <h1
            className="text-4xl md:text-5xl font-extrabold tracking-tight mb-5"
            style={{ fontFamily: "var(--font-headline)" }}
          >
            {t("Reporting an Issue", "الإبلاغ عن مشكلة")}
          </h1>
          <p className="text-xl text-zinc-500 leading-relaxed">
            {t(
              "Your safety and experience matter. Here's how to report problems with a listing, host, guest, or any other concern.",
              "سلامتك وتجربتك تهمنا. إليك كيفية الإبلاغ عن مشاكل تتعلق بإعلان أو مضيف أو ضيف أو أي مخاوف أخرى."
            )}
          </p>
        </div>

        {/* Issue types */}
        <div className="mb-10">
          <h2 className="text-2xl font-bold mb-6" style={{ fontFamily: "var(--font-headline)" }}>
            {t("What can you report?", "ماذا يمكنك الإبلاغ عنه؟")}
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {issueTypes.map((it, i) => (
              <div key={i} className="bg-white rounded-2xl border border-zinc-100 shadow-sm p-5 flex items-center gap-4">
                <span className="material-symbols-outlined text-2xl text-[#ba0036]" style={{ fontVariationSettings: "'FILL' 0" }}>
                  {it.icon}
                </span>
                <span className="font-semibold text-sm">{it.text}</span>
              </div>
            ))}
          </div>
        </div>

        {/* How to submit */}
        <div className="mb-10">
          <h2 className="text-2xl font-bold mb-6" style={{ fontFamily: "var(--font-headline)" }}>
            {t("How to submit a report", "كيفية تقديم تقرير")}
          </h2>
          <div className="space-y-4">
            {steps.map((s, i) => (
              <div key={i} className="bg-white rounded-2xl border border-zinc-100 shadow-sm p-6 flex items-start gap-4">
                <div className="w-9 h-9 bg-red-50 rounded-full flex items-center justify-center shrink-0 text-[#ba0036] font-bold text-sm">
                  {s.num}
                </div>
                <div>
                  <h3 className="font-bold mb-1" style={{ fontFamily: "var(--font-headline)" }}>{s.heading}</h3>
                  <p className="text-zinc-500 text-sm leading-relaxed">{s.body}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* What happens next */}
        <div className="bg-white rounded-2xl border border-zinc-100 shadow-sm p-6 mb-10">
          <h2
            className="font-bold text-lg mb-4 flex items-center gap-2"
            style={{ fontFamily: "var(--font-headline)" }}
          >
            <span className="material-symbols-outlined text-[#ba0036]" style={{ fontVariationSettings: "'FILL' 1" }}>
              manage_search
            </span>
            {t("What happens after you report?", "ماذا يحدث بعد الإبلاغ؟")}
          </h2>
          <div className="space-y-3">
            {aftermath.map((a, i) => (
              <div key={i} className="flex items-start gap-3">
                <span className="material-symbols-outlined text-emerald-600 shrink-0 mt-0.5" style={{ fontVariationSettings: "'FILL' 1" }}>
                  check_circle
                </span>
                <p className="text-zinc-500 text-sm">{a.text}</p>
              </div>
            ))}
          </div>
        </div>

        {/* CTA dark */}
        <div className="bg-zinc-900 rounded-2xl p-10 text-white text-center">
          <h3 className="font-bold text-2xl mb-3" style={{ fontFamily: "var(--font-headline)" }}>
            {t("Ready to report?", "مستعد للإبلاغ؟")}
          </h3>
          <p className="text-zinc-400 mb-6 text-sm">
            {t("Our team is available 24/7 to assist you.", "فريقنا متاح على مدار الساعة طوال أيام الأسبوع لمساعدتك.")}
          </p>
          <Link
            href="/contactus"
            className="inline-flex items-center gap-2 bg-white text-zinc-900 font-bold px-8 py-4 rounded-2xl hover:bg-zinc-100 transition-colors"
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
