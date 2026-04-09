"use client";

import Link from "next/link";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { useAppStore } from "@/store/useAppStore";

export default function SafetyRequirementsPage() {
  const lang = useAppStore((s) => s.lang);
  const t = (en: string, ar: string) => (lang === "ar" ? ar : en);

  const hostRules = [
    {
      icon: "detector_smoke",
      color: "text-emerald-600",
      bg: "bg-emerald-100",
      heading: t("Smoke & Carbon Monoxide Detectors", "أجهزة كشف الدخان وأول أكسيد الكربون"),
      body: t(
        "All listings must have functioning smoke detectors on every floor. Carbon monoxide detectors are required in any property with gas appliances or an attached garage.",
        "يجب أن تحتوي جميع الإعلانات على أجهزة كشف الدخان تعمل بشكل صحيح في كل طابق. أجهزة كشف أول أكسيد الكربون مطلوبة في أي عقار يحتوي على أجهزة غاز أو مرآب ملحق."
      ),
    },
    {
      icon: "fire_extinguisher",
      color: "text-emerald-600",
      bg: "bg-emerald-100",
      heading: t("Fire Extinguisher", "طفاية الحريق"),
      body: t(
        "A charged fire extinguisher must be accessible in or near the kitchen. It should be inspected annually and clearly visible to guests.",
        "يجب أن تكون طفاية الحريق المشحونة متاحة في المطبخ أو بالقرب منه. يجب فحصها سنويًا وأن تكون مرئية بوضوح للضيوف."
      ),
    },
    {
      icon: "emergency",
      color: "text-emerald-600",
      bg: "bg-emerald-100",
      heading: t("Emergency Exit Information", "معلومات مخرج الطوارئ"),
      body: t(
        "Post emergency exit routes and local emergency numbers (police, ambulance, fire) in a visible location. Jordan emergency number: 911.",
        "انشر مسارات مخرج الطوارئ وأرقام الطوارئ المحلية (شرطة، إسعاف، حرائق) في مكان مرئي. رقم الطوارئ في الأردن: 911."
      ),
    },
    {
      icon: "medical_services",
      color: "text-emerald-600",
      bg: "bg-emerald-100",
      heading: t("First Aid Kit", "حقيبة الإسعافات الأولية"),
      body: t(
        "A basic first aid kit should be accessible and its location communicated to guests on arrival.",
        "يجب أن تكون حقيبة الإسعافات الأولية الأساسية متاحة وإعلام الضيوف بموقعها عند الوصول."
      ),
    },
    {
      icon: "no_photography",
      color: "text-emerald-600",
      bg: "bg-emerald-100",
      heading: t("No Hidden Cameras", "لا كاميرات خفية"),
      body: t(
        "Security cameras are strictly prohibited in bedrooms and bathrooms. Any outdoor cameras must be disclosed in the listing. Hidden surveillance devices are banned.",
        "يُحظر تمامًا وجود كاميرات مراقبة في غرف النوم والحمامات. يجب الإفصاح عن أي كاميرات خارجية في الإعلان. الأجهزة الخفية للمراقبة محظورة."
      ),
    },
  ];

  const guestRules = [
    {
      icon: "badge",
      color: "text-blue-600",
      bg: "bg-blue-100",
      heading: t("Identity Verification", "التحقق من الهوية"),
      body: t(
        "Guests must provide a valid government-issued ID or passport. Under Jordanian law, this information must be reported to authorities within 24 hours of check-in.",
        "يجب على الضيوف تقديم هوية حكومية سارية أو جواز سفر. بموجب القانون الأردني، يجب الإبلاغ عن هذه المعلومات للسلطات خلال 24 ساعة من تسجيل الوصول."
      ),
    },
    {
      icon: "rule",
      color: "text-blue-600",
      bg: "bg-blue-100",
      heading: t("Respect House Rules", "احترام قواعد المنزل"),
      body: t(
        "Guests agree to follow all house rules at booking. Violations may result in removal from the property and account suspension.",
        "يوافق الضيوف على اتباع جميع قواعد المنزل عند الحجز. قد تؤدي المخالفات إلى الإخلاء من العقار وتعليق الحساب."
      ),
    },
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
            {t("Safety Requirements", "متطلبات السلامة")}
          </h1>
          <p className="text-xl text-zinc-500 leading-relaxed">
            {t(
              "Rentify is committed to the safety of every guest and host. All properties listed on our platform must meet the following standards.",
              "رينتيفاي ملتزمة بسلامة كل ضيف ومضيف. يجب أن تستوفي جميع العقارات المدرجة على منصتنا المعايير التالية."
            )}
          </p>
        </div>

        {/* For Hosts */}
        <div className="mb-10">
          <h2 className="text-2xl font-bold mb-6" style={{ fontFamily: "var(--font-headline)" }}>
            {t("For Hosts", "للمضيفين")}
          </h2>
          <div className="space-y-4">
            {hostRules.map((r, i) => (
              <div key={i} className="bg-white rounded-2xl border border-zinc-100 shadow-sm p-6 flex items-start gap-4">
                <div className={`w-10 h-10 ${r.bg} rounded-xl flex items-center justify-center shrink-0 ${r.color}`}>
                  <span className="material-symbols-outlined" style={{ fontVariationSettings: "'FILL' 0" }}>{r.icon}</span>
                </div>
                <div>
                  <h3 className="font-bold mb-1" style={{ fontFamily: "var(--font-headline)" }}>{r.heading}</h3>
                  <p className="text-zinc-500 text-sm leading-relaxed">{r.body}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* For Guests */}
        <div className="mb-10">
          <h2 className="text-2xl font-bold mb-6" style={{ fontFamily: "var(--font-headline)" }}>
            {t("For Guests", "للضيوف")}
          </h2>
          <div className="space-y-4">
            {guestRules.map((r, i) => (
              <div key={i} className="bg-white rounded-2xl border border-zinc-100 shadow-sm p-6 flex items-start gap-4">
                <div className={`w-10 h-10 ${r.bg} rounded-xl flex items-center justify-center shrink-0 ${r.color}`}>
                  <span className="material-symbols-outlined" style={{ fontVariationSettings: "'FILL' 0" }}>{r.icon}</span>
                </div>
                <div>
                  <h3 className="font-bold mb-1" style={{ fontFamily: "var(--font-headline)" }}>{r.heading}</h3>
                  <p className="text-zinc-500 text-sm leading-relaxed">{r.body}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Report safety concern */}
        <div className="p-6 bg-red-50 border border-red-200 rounded-2xl">
          <h3
            className="font-bold text-lg text-red-800 mb-3 flex items-center gap-2"
            style={{ fontFamily: "var(--font-headline)" }}
          >
            <span className="material-symbols-outlined" style={{ fontVariationSettings: "'FILL' 1" }}>warning</span>
            {t("Report a safety concern", "الإبلاغ عن مشكلة أمنية")}
          </h3>
          <p className="text-red-700 text-sm leading-relaxed mb-4">
            {t(
              "If you believe a property violates safety standards, or if you experience an unsafe situation, contact us immediately. We take all safety reports seriously and investigate promptly.",
              "إذا كنت تعتقد أن عقارًا ينتهك معايير السلامة، أو إذا واجهت موقفًا غير آمن، تواصل معنا فورًا. نأخذ جميع تقارير السلامة بجدية ونحقق فيها على الفور."
            )}
          </p>
          <Link
            href="/reporting-an-issue"
            className="inline-flex items-center gap-2 bg-red-600 text-white font-bold px-6 py-3 rounded-xl hover:bg-red-700 transition-colors text-sm"
            style={{ fontFamily: "var(--font-headline)" }}
          >
            {t("Report an Issue", "الإبلاغ عن مشكلة")}
          </Link>
        </div>
      </main>

      <Footer />
    </div>
  );
}
