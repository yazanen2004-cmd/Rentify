import InfoPage from "@/components/InfoPage";

export default function DisasterReliefPage() {
  return (
    <InfoPage
      badge="Community Impact"
      badgeAr="الأثر المجتمعي"
      badgeColor="text-orange-600"
      title="Disaster Relief Housing"
      titleAr="إسكان الكوارث"
      subtitle="In times of crisis, Rentify mobilizes hosts and properties to provide emergency shelter for those displaced by disasters."
      subtitleAr="في أوقات الأزمات، تعبئ رينتيفاي المضيفين والعقارات لتوفير مأوى طارئ للمشردين جراء الكوارث."
      sections={[
        {
          icon: "emergency_home",
          iconColor: "text-orange-600",
          iconBg: "bg-orange-50",
          heading: "How it Works",
          headingAr: "كيف يعمل",
          body: "During declared disasters, hosts can open their homes at no cost to displaced individuals and relief workers. Rentify facilitates matching and waives all service fees for relief stays.",
          bodyAr: "خلال الكوارث المُعلنة، يمكن للمضيفين فتح منازلهم مجاناً للأفراد المُهجَّرين وعمال الإغاثة. تسهّل رينتيفاي التطابق وتتنازل عن جميع رسوم الخدمة لإقامات الإغاثة.",
        },
        {
          icon: "volunteer_activism",
          iconColor: "text-red-600",
          iconBg: "bg-red-50",
          heading: "Open Your Home",
          headingAr: "افتح منزلك",
          body: "Hosts who wish to participate in disaster relief can opt-in through their account settings. Your generosity can make a life-changing difference during someone's most difficult moment.",
          bodyAr: "يمكن للمضيفين الراغبين في المشاركة في إغاثة الكوارث الانضمام من خلال إعدادات حساباتهم. كرمك يمكن أن يُحدث فارقاً في الحياة خلال أصعب لحظات شخص ما.",
        },
      ]}
      cta={{ label: "Become a Relief Host", labelAr: "كن مضيف إغاثة", href: "/add", variant: "primary" }}
    />
  );
}
