import InfoPage from "@/components/InfoPage";

export default function NewFeaturesPage() {
  return (
    <InfoPage
      badge="What's New"
      badgeAr="الجديد"
      badgeColor="text-sky-600"
      title="New Features"
      titleAr="الميزات الجديدة"
      subtitle="We're constantly improving Rentify. Here's what we've shipped recently."
      subtitleAr="نحن نحسّن رينتيفاي باستمرار. إليك ما أطلقناه مؤخراً."
      sections={[
        {
          icon: "map",
          iconColor: "text-sky-600",
          iconBg: "bg-sky-50",
          heading: "Interactive Map Search",
          headingAr: "البحث بالخريطة التفاعلية",
          body: "Explore properties visually on an interactive Leaflet map. Draw a custom search area and see all available listings within it.",
          bodyAr: "استكشف العقارات بصرياً على خريطة Leaflet تفاعلية. ارسم منطقة بحث مخصصة وشاهد جميع الإدراجات المتاحة بداخلها.",
        },
        {
          icon: "smart_toy",
          iconColor: "text-violet-600",
          iconBg: "bg-violet-50",
          heading: "AI-Powered Search",
          headingAr: "البحث بالذكاء الاصطناعي",
          body: "Describe what you're looking for in plain language and our AI will find the best matches. Try 'Quiet apartment in Amman near restaurants, under 400 JOD'.",
          bodyAr: "صف ما تبحث عنه بلغة عادية وسيجد الذكاء الاصطناعي لدينا أفضل التطابقات. جرّب 'شقة هادئة في عمان بالقرب من المطاعم، بأقل من 400 دينار'.",
        },
        {
          icon: "price_change",
          iconColor: "text-emerald-600",
          iconBg: "bg-emerald-50",
          heading: "Dynamic Pricing Insights",
          headingAr: "رؤى التسعير الديناميكي",
          body: "Hosts now get market insights and pricing recommendations based on comparable properties, season, and demand trends in their area.",
          bodyAr: "يحصل المضيفون الآن على رؤى السوق وتوصيات التسعير بناءً على العقارات المقارنة والموسم واتجاهات الطلب في منطقتهم.",
        },
      ]}
    />
  );
}
