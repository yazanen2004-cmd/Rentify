import InfoPage from "@/components/InfoPage";

export default function DisabilitySupportPage() {
  return (
    <InfoPage
      badge="Accessibility"
      badgeAr="إمكانية الوصول"
      badgeColor="text-purple-600"
      title="Disability Support"
      titleAr="دعم ذوي الإعاقة"
      subtitle="Rentify is committed to making travel and hosting accessible to everyone, including guests and hosts with disabilities."
      subtitleAr="رينتيفاي ملتزمة بجعل السفر والاستضافة في متناول الجميع، بما في ذلك الضيوف والمضيفون من ذوي الإعاقة."
      sections={[
        {
          icon: "accessible",
          iconColor: "text-purple-600",
          iconBg: "bg-purple-50",
          heading: "Accessible Listings",
          headingAr: "عقارات يسهل الوصول إليها",
          body: "Hosts can mark their properties with accessibility features such as wheelchair access, roll-in showers, elevator access, and more. Use our search filters to find accessible properties.",
          bodyAr: "يمكن للمضيفين تحديد عقاراتهم بميزات إمكانية الوصول مثل الوصول بالكرسي المتحرك وأحواض الاستحمام القابلة للدخول ووصول المصعد وأكثر. استخدم فلاتر البحث للعثور على عقارات يسهل الوصول إليها.",
        },
        {
          icon: "support_agent",
          iconColor: "text-blue-600",
          iconBg: "bg-blue-50",
          heading: "Dedicated Support Line",
          headingAr: "خط دعم مخصص",
          body: "Guests and hosts with disabilities can contact our dedicated accessibility support team for assistance with bookings, listings, or any accessibility-related needs.",
          bodyAr: "يمكن للضيوف والمضيفين من ذوي الإعاقة التواصل مع فريق دعم إمكانية الوصول المخصص للحصول على مساعدة في الحجوزات أو العقارات أو أي احتياجات تتعلق بإمكانية الوصول.",
        },
      ]}
    />
  );
}
