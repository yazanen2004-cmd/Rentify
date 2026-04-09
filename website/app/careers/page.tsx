import InfoPage from "@/components/InfoPage";

export default function CareersPage() {
  return (
    <InfoPage
      badge="Join Our Team"
      badgeAr="انضم إلى فريقنا"
      badgeColor="text-emerald-600"
      title="Careers at Rentify"
      titleAr="وظائف في رينتيفاي"
      subtitle="Help us build the future of rental housing in Jordan. We're always looking for talented people to join our mission."
      subtitleAr="ساعدنا في بناء مستقبل الإسكان المؤجر في الأردن. نحن دائماً نبحث عن أشخاص موهوبين للانضمام إلى مهمتنا."
      sections={[
        {
          icon: "code",
          iconColor: "text-blue-600",
          iconBg: "bg-blue-50",
          heading: "Engineering",
          headingAr: "الهندسة",
          body: "We are hiring full-stack engineers, mobile developers, and DevOps specialists to scale our platform across the MENA region.",
          bodyAr: "نوظف مهندسين متخصصين في التطوير الكامل ومطوري تطبيقات جوال ومتخصصين في DevOps لتوسيع منصتنا عبر منطقة الشرق الأوسط وشمال أفريقيا.",
        },
        {
          icon: "campaign",
          iconColor: "text-pink-600",
          iconBg: "bg-pink-50",
          heading: "Marketing & Growth",
          headingAr: "التسويق والنمو",
          body: "Join our marketing team to drive user acquisition, brand awareness, and host growth across Jordan and the wider Arab world.",
          bodyAr: "انضم إلى فريق التسويق لدينا لدفع اكتساب المستخدمين والوعي بالعلامة التجارية ونمو المضيفين في جميع أنحاء الأردن والعالم العربي.",
        },
        {
          icon: "support_agent",
          iconColor: "text-amber-600",
          iconBg: "bg-amber-50",
          heading: "Customer Success",
          headingAr: "نجاح العملاء",
          body: "Help guests and hosts have the best experience on Rentify. We need empathetic problem-solvers who speak Arabic and English fluently.",
          bodyAr: "ساعد الضيوف والمضيفين على الحصول على أفضل تجربة على رينتيفاي. نحتاج إلى حلّالي مشكلات متعاطفين يتحدثون العربية والإنجليزية بطلاقة.",
        },
      ]}
      cta={{ label: "View Open Positions", labelAr: "عرض الوظائف المتاحة", href: "/contactus" }}
    />
  );
}
