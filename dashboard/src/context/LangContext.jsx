import React, { createContext, useContext, useState, useCallback, useMemo } from 'react';

const translations = {
  // Header / Sidebar
  'Overview': 'نظرة عامة',
  'Properties': 'العقارات',
  'Users': 'المستخدمون',
  'Financials': 'المالية',
  'Reservations': 'الحجوزات',
  'Messages': 'الرسائل',
  'Reports': 'التقارير',
  'Settings': 'الإعدادات',
  'Admin': 'المدير',
  'Search users, properties...': 'البحث عن مستخدمين، عقارات...',
  'Users / Admins': 'المستخدمون / المديرون',
  'No results for': 'لا نتائج لـ',

  // Overview
  'Dashboard Overview': 'لوحة المعلومات',
  'Welcome back, here\'s what\'s happening with Rentify today.': 'مرحبًا بعودتك، إليك ما يحدث في Rentify اليوم.',
  'Total Properties': 'إجمالي العقارات',
  'Total Users': 'إجمالي المستخدمين',
  'Listing Value': 'قيمة الإدراج',
  'Avg Price/Night': 'متوسط السعر/الليلة',
  'Listing Value by Type': 'قيمة الإدراج حسب النوع',
  'Property Status': 'حالة العقار',
  'Total Units': 'إجمالي الوحدات',
  'Recent Properties': 'العقارات الحديثة',
  'View All': 'عرض الكل',
  'Top Properties by Price': 'أعلى العقارات سعرًا',
  'Rented': 'مؤجر',
  'Available': 'متاح',
  'Maintenance': 'صيانة',

  // Properties
  'Property Management': 'إدارة العقارات',
  'Manage your centralized listing inventory, owners, and visibility.': 'إدارة مخزون الإدراجات والمالكين والظهور.',
  'Add Property': 'إضافة عقار',
  'In Maintenance': 'قيد الصيانة',
  'All Statuses': 'جميع الحالات',
  'Search by title or location...': 'البحث بالعنوان أو الموقع...',
  'Property details': 'تفاصيل العقار',
  'Location': 'الموقع',
  'Owner': 'المالك',
  'Price / Night': 'السعر / الليلة',
  'Status': 'الحالة',
  'Actions': 'الإجراءات',
  'View': 'عرض',
  'Edit': 'تعديل',
  'Delete': 'حذف',
  'No properties found matching your criteria.': 'لم يتم العثور على عقارات مطابقة.',

  // Users
  'User Management': 'إدارة المستخدمين',
  'Manage users, roles, and account status.': 'إدارة المستخدمين والأدوار وحالة الحساب.',
  'Active': 'نشط',
  'Banned': 'محظور',
  'Verified': 'موثق',
  'All Roles': 'جميع الأدوار',
  'All Status': 'جميع الحالات',
  'Search by name or email...': 'البحث بالاسم أو البريد الإلكتروني...',
  'User Details': 'تفاصيل المستخدم',
  'Account Status': 'حالة الحساب',
  'Verify': 'توثيق',
  'Ban': 'حظر',
  'Unban': 'إلغاء الحظر',
  'Change Role': 'تغيير الدور',
  'No users found': 'لم يتم العثور على مستخدمين',
  'total': 'الإجمالي',

  // Financials
  'Financial Management': 'الإدارة المالية',
  'Property portfolio value, revenue estimates, and financial breakdown.': 'قيمة محفظة العقارات وتقديرات الإيرادات والتحليل المالي.',
  'Total Listing Value': 'إجمالي قيمة الإدراج',
  'Est. Monthly Revenue': 'الإيرادات الشهرية المقدرة',
  'Est. Commission': 'العمولة المقدرة',
  'rented properties': 'عقارات مؤجرة',
  'Avg Price / Night': 'متوسط السعر / الليلة',
  'Listing Value by Property Type': 'قيمة الإدراج حسب نوع العقار',
  'Status Distribution': 'توزيع الحالات',
  'Top Locations by Listing Value': 'أعلى المواقع حسب قيمة الإدراج',
  'properties': 'عقارات',
  'Property Portfolio': 'محفظة العقارات',
  'Search properties...': 'البحث في العقارات...',
  'All Types': 'جميع الأنواع',
  'Price/Night': 'السعر/الليلة',
  'No properties found': 'لم يتم العثور على عقارات',
  'Try adjusting your search or filters.': 'حاول تعديل البحث أو الفلاتر.',
  'Showing': 'عرض',
  'of': 'من',

  // Reservations
  'Reservations Management': 'إدارة الحجوزات',
  'Review and manage all property bookings, schedules, and guest requests.': 'مراجعة وإدارة جميع حجوزات العقارات والجداول وطلبات الضيوف.',
  'Confirmed': 'مؤكد',
  'Pending': 'قيد الانتظار',
  'Cancelled': 'ملغي',
  'Completed': 'مكتمل',

  // Messages
  'New': 'جديد',
  'Search conversations...': 'البحث في المحادثات...',
  'No conversations yet': 'لا توجد محادثات بعد',
  'Member': 'عضو',
  'Send Message': 'إرسال رسالة',
  'Type a message...': 'اكتب رسالة...',

  // Reports
  'Message Reports': 'تقارير الرسائل',
  'Review flagged messages and take action.': 'مراجعة الرسائل المبلغ عنها واتخاذ إجراء.',
  'Dismiss': 'رفض',
  'Reopen': 'إعادة فتح',
  'Warn': 'تحذير',

  // Settings
  'System Settings': 'إعدادات النظام',
  'Configure your Rentify workspace, security, and preferences.': 'تكوين مساحة عمل Rentify والأمان والتفضيلات.',
  'Account Profile': 'الملف الشخصي',
  'Manage your personal identity.': 'إدارة هويتك الشخصية.',
  'Platform Logic': 'منطق المنصة',
  'Configure Rentify behaviors.': 'تكوين سلوكيات Rentify.',
  'Security & Access': 'الأمان والوصول',
  'Protect your account data.': 'حماية بيانات حسابك.',
  'Appearance': 'المظهر',
  'Customize the aesthetic.': 'تخصيص المظهر.',
  'Update your personal information.': 'تحديث معلوماتك الشخصية.',
  'Full Name': 'الاسم الكامل',
  'Email Address': 'البريد الإلكتروني',
  'Click photo to change': 'اضغط على الصورة للتغيير',
  'Save Changes': 'حفظ التغييرات',
  'Cancel': 'إلغاء',
  'Global Commission (%)': 'العمولة العامة (%)',
  'Current Password': 'كلمة المرور الحالية',
  'New Password': 'كلمة المرور الجديدة',
  'Confirm New Password': 'تأكيد كلمة المرور الجديدة',
  'Danger Zone': 'منطقة الخطر',
  'Dark Mode': 'الوضع الداكن',
  'Brand Accent Color': 'لون العلامة التجارية',

  // Profile
  'Back': 'رجوع',
  'Back to Properties': 'العودة للعقارات',
  'Back to Property': 'العودة للعقار',
  'Per Night': 'لكل ليلة',
  'Type': 'النوع',
  'Bedrooms': 'غرف النوم',
  'Max Guests': 'الحد الأقصى للضيوف',
  'Description': 'الوصف',
  'Member since': 'عضو منذ',
  'Managed Properties': 'العقارات المدارة',
  'Reservation History': 'سجل الحجوزات',
  'Property': 'العقار',
  'Check In': 'تسجيل الوصول',
  'Check Out': 'تسجيل المغادرة',
  'Amount': 'المبلغ',
  'Total Revenue': 'إجمالي الإيرادات',
  'User ID': 'رقم المستخدم',

  // Property types
  'Apartment': 'شقة',
  'Villa': 'فيلا',
  'Loft': 'لوفت',
  'Studio': 'استوديو',
  'Cottage': 'كوخ',
  'Chalet': 'شاليه',
  'Penthouse': 'بنتهاوس',
  'Townhouse': 'تاون هاوس',

  // Common
  'Live': 'مباشر',
  'Retry': 'إعادة المحاولة',
  'Unknown': 'غير معروف',
  'Page': 'صفحة',
};

const LangContext = createContext();

export const useLang = () => useContext(LangContext);

export const LangProvider = ({ children }) => {
  const [lang, setLang] = useState(localStorage.getItem('rentify_lang') || 'en');

  const toggleLang = useCallback(() => {
    setLang(prev => {
      const next = prev === 'en' ? 'ar' : 'en';
      localStorage.setItem('rentify_lang', next);
      return next;
    });
  }, []);

  const t = useCallback((text) => {
    if (lang === 'en') return text;
    return translations[text] || text;
  }, [lang]);

  const isRTL = lang === 'ar';

  const value = useMemo(() => ({ lang, toggleLang, t, isRTL }), [lang, toggleLang, t, isRTL]);

  return (
    <LangContext.Provider value={value}>
      {children}
    </LangContext.Provider>
  );
};
