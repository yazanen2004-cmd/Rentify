import InfoPage from "@/components/InfoPage";

export default function InvestorsPage() {
  return (
    <InfoPage
      badge="Investor Relations"
      badgeAr="علاقات المستثمرين"
      badgeColor="text-violet-600"
      title="Investors"
      titleAr="المستثمرون"
      subtitle="Rentify is transforming the rental market in Jordan and the Arab world. Explore investment opportunities with us."
      subtitleAr="رينتيفاي تحوّل سوق الإيجار في الأردن والعالم العربي. استكشف فرص الاستثمار معنا."
      sections={[
        {
          icon: "trending_up",
          iconColor: "text-violet-600",
          iconBg: "bg-violet-50",
          heading: "Market Opportunity",
          headingAr: "فرصة السوق",
          body: "The MENA rental market is valued at over $50B annually, with massive untapped digital opportunity. Rentify is positioned to capture a significant share with our technology-first approach.",
          bodyAr: "تُقدَّر قيمة سوق الإيجار في منطقة الشرق الأوسط وشمال أفريقيا بأكثر من 50 مليار دولار سنوياً، مع فرصة رقمية ضخمة غير مستغلة. رينتيفاي في موقع جيد للاستحواذ على حصة كبيرة بنهجنا التقني أولاً.",
        },
        {
          icon: "bar_chart",
          iconColor: "text-blue-600",
          iconBg: "bg-blue-50",
          heading: "Traction & Metrics",
          headingAr: "الزخم والمقاييس",
          body: "1,000+ active listings, 5,000+ registered users, and 40% month-over-month growth since launch. We are growing fast and looking for strategic partners to accelerate our expansion.",
          bodyAr: "أكثر من 1000 إدراج نشط، وأكثر من 5000 مستخدم مسجل، ونمو بنسبة 40% شهرياً منذ الإطلاق. نحن ننمو بسرعة ونبحث عن شركاء استراتيجيين لتسريع توسعنا.",
        },
      ]}
      cta={{ label: "Contact Investor Relations", labelAr: "التواصل مع علاقات المستثمرين", href: "/contactus" }}
    />
  );
}
