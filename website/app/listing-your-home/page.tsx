import InfoPage from "@/components/InfoPage";

export default function ListingYourHomePage() {
  return (
    <InfoPage
      badge="Hosting"
      badgeAr="الاستضافة"
      badgeColor="text-[#ba0036]"
      title="Listing Your Home"
      titleAr="إدراج منزلك"
      subtitle="Turn your spare room or property into an income. Follow these steps to create a standout listing on Rentify."
      subtitleAr="حوّل غرفتك الاحتياطية أو عقارك إلى مصدر دخل. اتبع هذه الخطوات لإنشاء إعلان مميز على رينتيفاي."
      sections={[
        {
          icon: "meeting_room",
          iconColor: "text-amber-600",
          iconBg: "bg-amber-50",
          heading: "1. Describe your space",
          headingAr: "١. صف مساحتك",
          body: "Start with the basics: property type (apartment, villa, room), the number of bedrooms, bathrooms, and how many guests it can accommodate. Be accurate — this sets guest expectations.",
          bodyAr: "ابدأ بالأساسيات: نوع العقار (شقة، فيلا، غرفة)، وعدد غرف النوم والحمامات وعدد الضيوف الذين يمكن استيعابهم. كن دقيقًا — هذا يحدد توقعات الضيوف.",
        },
        {
          icon: "photo_camera",
          iconColor: "text-amber-600",
          iconBg: "bg-amber-50",
          heading: "2. Add great photos",
          headingAr: "٢. أضف صورًا رائعة",
          body: "Listings with high-quality photos receive up to 3x more bookings. Take photos in daylight, keep rooms tidy, and capture all key spaces including bedrooms, bathrooms, and the kitchen. Minimum 5 photos recommended. Accepted formats: JPG, PNG (max 10 MB each).",
          bodyAr: "الإعلانات ذات الصور عالية الجودة تحصل على ما يصل إلى 3 أضعاف الحجوزات. التقط الصور في ضوء النهار، واحرص على ترتيب الغرف، وصوّر جميع المساحات الرئيسية بما فيها غرف النوم والحمامات والمطبخ. يُنصح بـ5 صور على الأقل. الصيغ المقبولة: JPG، PNG (بحد أقصى 10 MB لكل صورة).",
        },
        {
          icon: "sell",
          iconColor: "text-amber-600",
          iconBg: "bg-amber-50",
          heading: "3. Set your price",
          headingAr: "٣. حدد سعرك",
          body: "Set a base nightly price in JOD. You can also set weekend pricing, seasonal rates, or long-stay discounts. Rentify suggests a competitive price based on similar properties in your area.",
          bodyAr: "حدد سعرًا أساسيًا لليلة بالدينار الأردني. يمكنك أيضًا تحديد أسعار عطلة نهاية الأسبوع والأسعار الموسمية أو خصومات الإقامة الطويلة. تقترح رينتيفاي سعرًا تنافسيًا بناءً على العقارات المماثلة في منطقتك.",
        },
        {
          icon: "calendar_month",
          iconColor: "text-amber-600",
          iconBg: "bg-amber-50",
          heading: "4. Manage your availability",
          headingAr: "٤. أدر توفرك",
          body: "Use the calendar to block dates when your property isn't available. Set a minimum and maximum stay length. You can update availability at any time from your host dashboard.",
          bodyAr: "استخدم التقويم لحجب التواريخ التي لا يكون فيها عقارك متاحًا. حدد الحد الأدنى والأقصى لمدة الإقامة. يمكنك تحديث التوفر في أي وقت من لوحة تحكم المضيف.",
        },
        {
          icon: "gavel",
          iconColor: "text-amber-600",
          iconBg: "bg-amber-50",
          heading: "5. Set house rules",
          headingAr: "٥. حدد قواعد المنزل",
          body: "Clearly state your house rules: pet policy, smoking rules, noise curfew, check-in and check-out times. Guests must agree to your rules before booking.",
          bodyAr: "اذكر قواعد منزلك بوضوح: سياسة الحيوانات الأليفة وقواعد التدخين وحظر الضوضاء وأوقات تسجيل الوصول والمغادرة. يجب على الضيوف الموافقة على قواعدك قبل الحجز.",
        },
        {
          icon: "publish",
          iconColor: "text-amber-600",
          iconBg: "bg-amber-50",
          heading: "6. Publish your listing",
          headingAr: "٦. انشر إعلانك",
          body: "Review all details and click Publish. Your listing will go live within minutes. You can edit or temporarily deactivate it at any time from your host dashboard.",
          bodyAr: "راجع جميع التفاصيل وانقر على نشر. سيصبح إعلانك نشطًا خلال دقائق. يمكنك تعديله أو إلغاء تنشيطه مؤقتًا في أي وقت من لوحة تحكم المضيف.",
        },
      ]}
      cta={{ label: "Hosting Resources", labelAr: "موارد الاستضافة", href: "/hosting-resources" }}
    />
  );
}
