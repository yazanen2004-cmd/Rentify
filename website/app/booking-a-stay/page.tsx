import InfoPage from "@/components/InfoPage";

export default function BookingAStayPage() {
  return (
    <InfoPage
      badge="Getting Started"
      badgeAr="البداية"
      badgeColor="text-[#ba0036]"
      title="Booking a Stay"
      titleAr="حجز إقامة"
      subtitle="Find your perfect home away from home. Here's everything you need to know to book your first stay on Rentify."
      subtitleAr="ابحث عن منزلك المثالي بعيدًا عن الوطن. إليك كل ما تحتاج معرفته لحجز إقامتك الأولى على رينتيفاي."
      sections={[
        {
          icon: "search",
          iconColor: "text-[#ba0036]",
          iconBg: "bg-red-50",
          heading: "1. Search for a property",
          headingAr: "١. ابحث عن عقار",
          body: "Enter your destination, check-in and check-out dates, and the number of guests on the homepage. Use filters to narrow results by price range, property type, amenities, and more.",
          bodyAr: "أدخل وجهتك وتواريخ الوصول والمغادرة وعدد الضيوف في الصفحة الرئيسية. استخدم الفلاتر لتضييق النتائج حسب نطاق السعر ونوع العقار والمرافق وغيرها.",
        },
        {
          icon: "apartment",
          iconColor: "text-[#ba0036]",
          iconBg: "bg-red-50",
          heading: "2. Review the listing",
          headingAr: "٢. راجع الإعلان",
          body: "Click on any listing to view full details: photos, amenities, house rules, location map, host profile, and guest reviews. Take your time to ensure the property is right for you.",
          bodyAr: "انقر على أي إعلان لعرض التفاصيل الكاملة: الصور والمرافق وقواعد المنزل وخريطة الموقع وملف تعريف المضيف وتقييمات الضيوف. خذ وقتك للتأكد من أن العقار مناسب لك.",
        },
        {
          icon: "calendar_month",
          iconColor: "text-[#ba0036]",
          iconBg: "bg-red-50",
          heading: "3. Select your dates",
          headingAr: "٣. اختر تواريخك",
          body: "On the listing page, use the calendar to select your check-in and check-out dates. Unavailable dates are greyed out. The nightly price and total cost will update automatically.",
          bodyAr: "في صفحة الإعلان، استخدم التقويم لاختيار تواريخ تسجيل الوصول والمغادرة. التواريخ غير المتاحة ستظهر بلون رمادي. سيتم تحديث السعر الليلي والتكلفة الإجمالية تلقائيًا.",
        },
        {
          icon: "shopping_cart_checkout",
          iconColor: "text-[#ba0036]",
          iconBg: "bg-red-50",
          heading: "4. Click Reserve",
          headingAr: "٤. انقر على حجز",
          body: "Once you're happy with your selection, click the Reserve button. You'll be taken to the checkout page where you can review the full price breakdown including service fees and taxes.",
          bodyAr: "بمجرد رضاك عن اختيارك، انقر على زر الحجز. سيتم نقلك إلى صفحة الدفع حيث يمكنك مراجعة تفاصيل السعر الكاملة بما في ذلك رسوم الخدمة والضرائب.",
        },
        {
          icon: "check_circle",
          iconColor: "text-[#ba0036]",
          iconBg: "bg-red-50",
          heading: "5. Confirm your booking",
          headingAr: "٥. تأكيد حجزك",
          body: "Complete payment to confirm. You'll receive a confirmation email with booking details and host contact information. Some listings require host approval — in that case you'll be notified within 24 hours.",
          bodyAr: "أكمل عملية الدفع للتأكيد. ستتلقى بريدًا إلكترونيًا بتأكيد الحجز مع تفاصيل الحجز ومعلومات التواصل مع المضيف. بعض الإعلانات تتطلب موافقة المضيف — في هذه الحالة ستُخطر خلال 24 ساعة.",
        },
      ]}
      cta={{ label: "Contact Support", labelAr: "تواصل مع الدعم", href: "/contactus" }}
    />
  );
}
