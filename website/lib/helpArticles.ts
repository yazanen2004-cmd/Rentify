export interface HelpArticle {
  slug: string;
  title: string;
  titleAr: string;
  category: string;
  categoryAr: string;
  categoryIcon: string;
  sections: { heading: string; headingAr: string; body: string; bodyAr: string }[];
}

export const HELP_ARTICLES: HelpArticle[] = [
  {
    slug: "booking-a-stay",
    title: "Booking a stay",
    titleAr: "حجز إقامة",
    category: "Getting Started",
    categoryAr: "البدء",
    categoryIcon: "book_online",
    sections: [
      {
        heading: "How to find and book a property",
        headingAr: "كيفية البحث عن عقار وحجزه",
        body: "Browse properties on the home page or use the search to filter by location, type, price, and more. Once you find a property you like, click on it to view full details, photos, and amenities. Click 'Reserve' to proceed with the booking.",
        bodyAr: "تصفح العقارات على الصفحة الرئيسية أو استخدم البحث للتصفية حسب الموقع والنوع والسعر وأكثر. بمجرد العثور على عقار يعجبك، انقر عليه لعرض التفاصيل الكاملة والصور والمرافق. انقر على 'حجز' للمتابعة.",
      },
      {
        heading: "What happens after booking?",
        headingAr: "ماذا يحدث بعد الحجز؟",
        body: "After confirming your booking, you'll receive a confirmation message with check-in details. The host will be notified and will reach out to you with any additional information needed.",
        bodyAr: "بعد تأكيد حجزك، ستتلقى رسالة تأكيد مع تفاصيل تسجيل الوصول. سيتم إخطار المضيف وسيتواصل معك بأي معلومات إضافية مطلوبة.",
      },
    ],
  },
  {
    slug: "paying-for-your-stay",
    title: "Paying for your stay",
    titleAr: "الدفع مقابل إقامتك",
    category: "Getting Started",
    categoryAr: "البدء",
    categoryIcon: "payments",
    sections: [
      {
        heading: "Payment methods",
        headingAr: "طرق الدفع",
        body: "Rentify accepts credit cards, debit cards, and bank transfers. All payments are processed securely through our payment gateway. You will never need to pay a host directly.",
        bodyAr: "تقبل رينتيفاي بطاقات الائتمان وبطاقات الخصم والتحويلات البنكية. تتم معالجة جميع المدفوعات بأمان من خلال بوابة الدفع الخاصة بنا. لن تحتاج أبدًا للدفع للمضيف مباشرة.",
      },
      {
        heading: "When am I charged?",
        headingAr: "متى يتم خصم المبلغ؟",
        body: "Payment is collected at the time of booking confirmation. The full amount, including any service fees, will be charged to your selected payment method.",
        bodyAr: "يتم تحصيل الدفع عند تأكيد الحجز. سيتم خصم المبلغ الكامل، بما في ذلك رسوم الخدمة، من طريقة الدفع المختارة.",
      },
    ],
  },
  {
    slug: "account-settings",
    title: "Your account settings",
    titleAr: "إعدادات حسابك",
    category: "Getting Started",
    categoryAr: "البدء",
    categoryIcon: "manage_accounts",
    sections: [
      {
        heading: "Updating your profile",
        headingAr: "تحديث ملفك الشخصي",
        body: "Go to My Account > Account Settings to update your name, email, phone number, and bio. Changes are saved immediately.",
        bodyAr: "انتقل إلى حسابي > إعدادات الحساب لتحديث اسمك وبريدك الإلكتروني ورقم هاتفك ونبذتك. يتم حفظ التغييرات فوراً.",
      },
    ],
  },
  {
    slug: "listing-your-home",
    title: "Listing your home",
    titleAr: "إدراج منزلك",
    category: "Hosting",
    categoryAr: "الاستضافة",
    categoryIcon: "add_home",
    sections: [
      {
        heading: "How to create a listing",
        headingAr: "كيفية إنشاء عقار",
        body: "Click 'Rentify your home' in the navigation to start the listing wizard. You'll be guided through selecting the property type, location, details, photos, and pricing.",
        bodyAr: "انقر على 'أجّر منزلك' في شريط التنقل لبدء معالج الإدراج. ستكون موجهاً خلال اختيار نوع العقار والموقع والتفاصيل والصور والتسعير.",
      },
      {
        heading: "Tips for a great listing",
        headingAr: "نصائح لإدراج رائع",
        body: "Use professional photos, write a detailed and honest description, and set a competitive price. Properties with complete profiles get 3x more views.",
        bodyAr: "استخدم صوراً احترافية، واكتب وصفاً مفصلاً وصادقاً، وحدد سعراً تنافسياً. العقارات ذات الملفات الكاملة تحصل على 3 أضعاف المشاهدات.",
      },
    ],
  },
  {
    slug: "hosting-essentials",
    title: "Hosting essentials",
    titleAr: "أساسيات الاستضافة",
    category: "Hosting",
    categoryAr: "الاستضافة",
    categoryIcon: "home_work",
    sections: [
      {
        heading: "What every host needs to know",
        headingAr: "ما يجب أن يعرفه كل مضيف",
        body: "Prepare your space thoroughly before each guest arrives. Ensure clean linens, a stocked kitchen, and clear check-in instructions. Communication is key — respond to guest messages within 1 hour.",
        bodyAr: "جهّز مكانك جيداً قبل وصول كل ضيف. تأكد من وجود بياضات نظيفة ومطبخ مجهز وتعليمات واضحة لتسجيل الوصول. التواصل هو المفتاح - رد على رسائل الضيوف خلال ساعة واحدة.",
      },
    ],
  },
  {
    slug: "hosting-resources",
    title: "Hosting resources",
    titleAr: "موارد الاستضافة",
    category: "Hosting",
    categoryAr: "الاستضافة",
    categoryIcon: "library_books",
    sections: [
      {
        heading: "Resources to help you succeed",
        headingAr: "موارد لمساعدتك على النجاح",
        body: "Whether you are just starting out or have been hosting for years, Rentify provides tools, guides, and community support to help you grow your hosting business and earn more.",
        bodyAr: "سواء كنت في بدايتك أو كنت تستضيف منذ سنوات، توفر رينتيفاي أدوات وأدلة ودعماً مجتمعياً لمساعدتك على تنمية عملك وكسب المزيد.",
      },
    ],
  },
  {
    slug: "safety-requirements",
    title: "Safety requirements",
    titleAr: "متطلبات الأمان",
    category: "Safety & Trust",
    categoryAr: "الأمان والثقة",
    categoryIcon: "shield",
    sections: [
      {
        heading: "For Hosts",
        headingAr: "للمضيفين",
        body: "All listings must have functioning smoke detectors on every floor. Carbon monoxide detectors are required in any property with gas appliances. A charged fire extinguisher must be accessible in or near the kitchen. Post emergency exit routes and local emergency numbers in a visible location. Jordan emergency number: 911.",
        bodyAr: "يجب أن تحتوي جميع العقارات على أجهزة كشف دخان تعمل في كل طابق. أجهزة كشف أول أكسيد الكربون مطلوبة في أي عقار يحتوي على أجهزة تعمل بالغاز. يجب أن تكون طفاية الحريق المشحونة في متناول اليد في المطبخ أو بالقرب منه. ضع مسارات الخروج الطارئة وأرقام الطوارئ المحلية في مكان واضح. رقم الطوارئ الأردني: 911.",
      },
      {
        heading: "For Guests",
        headingAr: "للضيوف",
        body: "Guests must provide a valid government-issued ID or passport. Under Jordanian law, this information must be reported to authorities within 24 hours of check-in. Guests agree to follow all house rules at booking.",
        bodyAr: "يجب على الضيوف تقديم هوية حكومية سارية أو جواز سفر. بموجب القانون الأردني، يجب الإبلاغ عن هذه المعلومات للسلطات خلال 24 ساعة من تسجيل الوصول. يوافق الضيوف على اتباع جميع قواعد المنزل عند الحجز.",
      },
    ],
  },
  {
    slug: "reporting-an-issue",
    title: "Reporting an issue",
    titleAr: "الإبلاغ عن مشكلة",
    category: "Safety & Trust",
    categoryAr: "الأمان والثقة",
    categoryIcon: "report",
    sections: [
      {
        heading: "How to report a concern",
        headingAr: "كيفية الإبلاغ عن مشكلة",
        body: "If you experience any issues during your stay or encounter a listing that violates our policies, use the 'Report' button on the listing page or contact our support team directly. We investigate all reports within 24 hours.",
        bodyAr: "إذا واجهت أي مشاكل أثناء إقامتك أو اكتشفت عقاراً يخالف سياساتنا، استخدم زر 'الإبلاغ' على صفحة العقار أو تواصل مع فريق الدعم مباشرة. نحقق في جميع التقارير خلال 24 ساعة.",
      },
    ],
  },
  {
    slug: "refund-policy",
    title: "Refund Policy",
    titleAr: "سياسة الاسترداد",
    category: "Getting Started",
    categoryAr: "البدء",
    categoryIcon: "currency_exchange",
    sections: [
      {
        heading: "Our cancellation and refund policy",
        headingAr: "سياسة الإلغاء والاسترداد",
        body: "Cancellations made 48 hours or more before check-in qualify for a full refund. Cancellations within 48 hours of check-in are non-refundable. In exceptional circumstances, such as medical emergencies, contact our support team for case-by-case review.",
        bodyAr: "الإلغاءات التي تتم قبل 48 ساعة أو أكثر من تسجيل الوصول تستحق استرداداً كاملاً. الإلغاءات خلال 48 ساعة من تسجيل الوصول غير قابلة للاسترداد. في الظروف الاستثنائية، كالطوارئ الطبية، تواصل مع فريق الدعم للمراجعة.",
      },
    ],
  },
];

export function getArticle(slug: string): HelpArticle | undefined {
  return HELP_ARTICLES.find((a) => a.slug === slug);
}
