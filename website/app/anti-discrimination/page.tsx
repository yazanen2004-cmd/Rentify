import InfoPage from "@/components/InfoPage";

export default function AntiDiscriminationPage() {
  return (
    <InfoPage
      badge="Our Policy"
      badgeAr="سياستنا"
      badgeColor="text-[#ba0036]"
      title="Anti-discrimination Policy"
      titleAr="سياسة عدم التمييز"
      subtitle="Rentify is a community built on respect and inclusion. We are committed to providing a safe environment for everyone."
      subtitleAr="رينتيفاي هو مجتمع مبني على الاحترام والشمول. نحن ملتزمون بتوفير بيئة آمنة للجميع."
      sections={[
        {
          icon: "diversity_3",
          iconColor: "text-blue-600",
          iconBg: "bg-blue-50",
          heading: "Our Commitment to Inclusion",
          headingAr: "التزامنا بالشمول",
          body: "Rentify is built on a foundation of respect. We strictly prohibit discrimination based on race, religion, national origin, disability, sex, sexual orientation, or age. Our mission is to ensure that every member of our community feels valued and safe.",
          bodyAr: "رينتيفاي مبني على أساس من الاحترام. نحن نحظر بشدة التمييز على أساس العرق أو الدين أو الأصل القومي أو الإعاقة أو الجنس أو التوجه الجنسي أو السن. مهمتنا هي ضمان أن يشعر كل عضو في مجتمعنا بالتقدير والأمان.",
        },
        {
          icon: "gavel",
          iconColor: "text-amber-600",
          iconBg: "bg-amber-50",
          heading: "Host Obligations",
          headingAr: "التزامات المضيف",
          body: "Hosts must not decline guests based on protected characteristics. Any host found to be discriminating will have their listing removed and may be permanently banned from the platform.",
          bodyAr: "لا يجوز للمضيفين رفض الضيوف استناداً إلى الخصائص المحمية. سيتم إزالة أي مضيف يُعثر عليه وهو يمارس التمييز، وقد يُحظر بشكل دائم من المنصة.",
        },
        {
          icon: "report",
          iconColor: "text-red-600",
          iconBg: "bg-red-50",
          heading: "How to Report Discrimination",
          headingAr: "كيفية الإبلاغ عن التمييز",
          body: "If you believe you have experienced discrimination on Rentify, please report it immediately through our help center. All reports are reviewed by our Trust & Safety team within 24 hours.",
          bodyAr: "إذا كنت تعتقد أنك تعرضت للتمييز على رينتيفاي، يرجى الإبلاغ عنه فوراً من خلال مركز المساعدة. يراجع فريق الثقة والأمان لدينا جميع التقارير خلال 24 ساعة.",
        },
      ]}
      cta={{ label: "Report an Issue", labelAr: "الإبلاغ عن مشكلة", href: "/help/reporting-an-issue" }}
    />
  );
}
