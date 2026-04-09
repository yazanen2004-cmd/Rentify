import InfoPage from "@/components/InfoPage";

export default function CombatingDiscriminationPage() {
  return (
    <InfoPage
      badge="Equity & Inclusion"
      badgeAr="المساواة والشمول"
      badgeColor="text-blue-600"
      title="Combating Discrimination"
      titleAr="مكافحة التمييز"
      subtitle="We take active steps to ensure Rentify remains a welcoming platform for everyone, regardless of background."
      subtitleAr="نتخذ خطوات فعّالة لضمان أن تظل رينتيفاي منصة ترحيبية للجميع، بغض النظر عن خلفياتهم."
      sections={[
        {
          icon: "campaign",
          iconColor: "text-blue-600",
          iconBg: "bg-blue-50",
          heading: "Active Monitoring",
          headingAr: "المراقبة الفعّالة",
          body: "Our Trust & Safety team actively monitors the platform for signs of discriminatory behavior and takes swift action when identified.",
          bodyAr: "يراقب فريق الثقة والأمان لدينا المنصة بشكل فعّال بحثاً عن علامات السلوك التمييزي ويتخذ إجراءات سريعة عند تحديدها.",
        },
        {
          icon: "school",
          iconColor: "text-emerald-600",
          iconBg: "bg-emerald-50",
          heading: "Host Education",
          headingAr: "تثقيف المضيفين",
          body: "All hosts must complete our non-discrimination training before listing their property. We provide ongoing education and resources to promote inclusive hosting.",
          bodyAr: "يجب على جميع المضيفين إتمام تدريبنا على عدم التمييز قبل إدراج عقاراتهم. نقدم تعليماً مستمراً وموارد لتعزيز الاستضافة الشاملة.",
        },
      ]}
    />
  );
}
