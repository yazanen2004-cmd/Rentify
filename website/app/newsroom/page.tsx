import InfoPage from "@/components/InfoPage";

export default function NewsroomPage() {
  return (
    <InfoPage
      badge="Press & Media"
      badgeAr="الصحافة والإعلام"
      title="Newsroom"
      titleAr="غرفة الأخبار"
      subtitle="The latest news, announcements, and updates from Rentify."
      subtitleAr="آخر الأخبار والإعلانات والتحديثات من رينتيفاي."
      sections={[
        {
          icon: "newspaper",
          iconColor: "text-zinc-600",
          iconBg: "bg-zinc-100",
          heading: "Rentify Launches in Jordan",
          headingAr: "إطلاق رينتيفاي في الأردن",
          body: "Rentify officially launched its platform in Jordan, offering thousands of rental properties across Amman, Irbid, Aqaba, and more. Our mission is to simplify the rental experience for Jordanians.",
          bodyAr: "أطلقت رينتيفاي رسمياً منصتها في الأردن، وتقدم آلاف العقارات المؤجرة في عمان وإربد والعقبة وأكثر. مهمتنا هي تبسيط تجربة الإيجار للأردنيين.",
        },
        {
          icon: "trending_up",
          iconColor: "text-emerald-600",
          iconBg: "bg-emerald-50",
          heading: "1,000 Listings Milestone",
          headingAr: "إنجاز 1000 عقار",
          body: "We are proud to announce that Rentify has surpassed 1,000 active listings in just six months since launch, with hosts spanning every governorate of Jordan.",
          bodyAr: "يسعدنا الإعلان عن تجاوز رينتيفاي حاجز 1000 إدراج نشط في غضون ستة أشهر فقط من الإطلاق، مع مضيفين يغطون كل محافظة في الأردن.",
        },
      ]}
    />
  );
}
