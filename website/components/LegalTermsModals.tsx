"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";

interface TermsModalProps {
  isOpen: boolean;
  onClose: () => void;
  lang: "en" | "ar";
}

/* ── Terms of Service Modal ── */
export function TermsOfServiceModal({ isOpen, onClose, lang }: TermsModalProps) {
  const t = (en: string, ar: string) => (lang === "ar" ? ar : en);

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          key="terms-overlay"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4"
        >
          <motion.div
            initial={{ scale: 0.95, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.95, opacity: 0 }}
            onClick={(e) => e.stopPropagation()}
            className="bg-white rounded-2xl shadow-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto"
          >
            {/* Header */}
            <div className="sticky top-0 bg-gradient-to-r from-[#ba0036] to-[#FF385C] p-6 flex items-center justify-between">
              <h2 className="text-white font-extrabold text-xl" style={{ fontFamily: "var(--font-headline)" }}>
                {t("Terms of Service", "شروط الخدمة")}
              </h2>
              <button
                onClick={onClose}
                className="text-white hover:bg-white/20 rounded-lg p-2 transition-colors"
              >
                <span className="material-symbols-outlined">close</span>
              </button>
            </div>

            {/* Content */}
            <div className="p-8 text-sm leading-relaxed text-zinc-700 space-y-6">
              <section>
                <h3 className="font-bold text-base text-zinc-900 mb-3">{t("1. Booking & Cancellations", "1. الحجز والإلغاء")}</h3>
                <p className="mb-2">
                  {t(
                    "All bookings confirmed through Rentify are final and binding. Once you have completed payment and received a booking confirmation, the reservation cannot be modified or cancelled without invoking the cancellation policy.",
                    "جميع الحجوزات المؤكدة عبر رينتيفاي نهائية وملزمة. بمجرد استكمالك للدفع واستقبالك لتأكيد الحجز، لا يمكن تعديل أو إلغاء الحجز بدون تطبيق سياسة الإلغاء."
                  )}
                </p>
                <p>
                  <strong>{t("Cancellation Policy:", "سياسة الإلغاء:")}</strong>
                </p>
                <ul className="list-disc list-inside mt-2 space-y-1">
                  <li>
                    {t(
                      "Free cancellation: Full refund if cancelled 48 hours or more before check-in date.",
                      "إلغاء مجاني: استرجاع كامل المبلغ إذا تم الإلغاء 48 ساعة أو أكثر قبل تاريخ الوصول."
                    )}
                  </li>
                  <li>
                    {t(
                      "Late cancellation: Non-refundable if cancelled within 48 hours of check-in.",
                      "إلغاء متأخر: غير قابل للاسترجاع إذا تم الإلغاء خلال 48 ساعة من تاريخ الوصول."
                    )}
                  </li>
                  <li>
                    {t(
                      "No-show: Full charge applied if guest does not check in without prior notice.",
                      "عدم الحضور: يتم تطبيق الرسوم الكاملة إذا لم يظهر الضيف عند تسجيل الوصول بدون إشعار مسبق."
                    )}
                  </li>
                </ul>
              </section>

              <section>
                <h3 className="font-bold text-base text-zinc-900 mb-3">{t("2. Guest Responsibilities & Property Rules", "2. مسؤوليات الضيف وقوانين الممتلكات")}</h3>
                <p className="mb-2">
                  {t(
                    "Guests are fully responsible for any damage caused to the property, furnishings, appliances, or amenities during their stay. This includes but is not limited to:",
                    "الضيوف مسؤولون بالكامل عن أي ضرر يلحق بالممتلك والأثاث والأجهزة والمرافق أثناء إقامتهم. يتضمن ذلك على سبيل المثال لا الحصر:"
                  )}
                </p>
                <ul className="list-disc list-inside space-y-1">
                  <li>{t("Broken windows, doors, or locks", "النوافذ أو الأبواب أو الأقفال المكسورة")}</li>
                  <li>{t("Stains or damage to walls, furniture, or flooring", "البقع أو الضرر على الجدران أو الأثاث أو الأرضيات")}</li>
                  <li>{t("Loss or theft of property items", "فقدان أو سرقة الممتلكات")}</li>
                  <li>{t("Broken or malfunctioning appliances", "الأجهزة المكسورة أو المعطلة")}</li>
                </ul>
                <p className="mt-3">
                  {t(
                    "Hosts reserve the right to charge guests for repairs or replacement at actual cost. Guests must report any existing damage within 24 hours of check-in to avoid being held liable.",
                    "يحتفظ المضيفون بالحق في فرض رسوم على الضيوف مقابل الإصلاحات أو الاستبدال بالتكلفة الفعلية. يجب على الضيوف الإبلاغ عن أي ضرر موجود خلال 24 ساعة من تسجيل الوصول لتجنب تحملهم المسؤولية."
                  )}
                </p>
              </section>

              <section>
                <h3 className="font-bold text-base text-zinc-900 mb-3">{t("3. Payment Terms (JOD)", "3. شروط الدفع (دينار أردني)")}</h3>
                <p className="mb-2">
                  {t(
                    "All prices displayed and payments processed through Rentify are in Jordanian Dinars (JOD). The total amount displayed includes:",
                    "جميع الأسعار المعروضة والمدفوعات المعالجة عبر رينتيفاي بالدينار الأردني (دينار). المبلغ الإجمالي المعروض يشمل:"
                  )}
                </p>
                <ul className="list-disc list-inside space-y-1">
                  <li>
                    {t(
                      "Accommodation cost (calculated based on nightly, monthly, or yearly rates)",
                      "تكلفة الإقامة (محسوبة بناءً على الأسعار اليومية أو الشهرية أو السنوية)"
                    )}
                  </li>
                  <li>
                    {t(
                      "Service fee: 25 JOD (non-refundable, covers platform services, customer support, and payment processing)",
                      "رسوم الخدمة: 25 دينار (غير قابلة للاسترجاع، تغطي خدمات المنصة والدعم العملاء ومعالجة الدفع)"
                    )}
                  </li>
                </ul>
                <p className="mt-3">
                  {t(
                    "Payment can be made via credit card, debit card, or cash at check-in. All online payments are processed securely through our payment gateway. Cancellations are refunded in the original payment method within 5-7 business days.",
                    "يمكن الدفع عبر بطاقة ائتمان أو بطاقة خصم أو نقداً عند تسجيل الوصول. تتم معالجة جميع المدفوعات عبر الإنترنت بشكل آمن من خلال بوابة الدفع الخاصة بنا. يتم استرجاع المبالغ المرفوضة في طريقة الدفع الأصلية خلال 5-7 أيام عمل."
                  )}
                </p>
              </section>

              <section>
                <h3 className="font-bold text-base text-zinc-900 mb-3">{t("4. User Conduct & Compliance", "4. سلوك المستخدم والامتثال")}</h3>
                <p>
                  {t(
                    "Users agree to use Rentify in compliance with all applicable laws and regulations in Jordan. Prohibited conduct includes harassment, illegal activity, or any violation of the host's property rules. Rentify reserves the right to suspend or terminate accounts for serious violations.",
                    "يوافق المستخدمون على استخدام رينتيفاي بما يتوافق مع جميع القوانين والأنظمة المعمول بها في الأردن. يشمل السلوك المحظور المضايقة أو الأنشطة غير القانونية أو أي انتهاك لقواعد المضيف. تحتفظ رينتيفاي بالحق في إيقاف أو إنهاء الحسابات للانتهاكات الخطيرة."
                  )}
                </p>
              </section>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

/* ── Payment Terms Modal ── */
export function PaymentTermsModal({ isOpen, onClose, lang }: TermsModalProps) {
  const t = (en: string, ar: string) => (lang === "ar" ? ar : en);

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          key="payment-overlay"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4"
        >
          <motion.div
            initial={{ scale: 0.95, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.95, opacity: 0 }}
            onClick={(e) => e.stopPropagation()}
            className="bg-white rounded-2xl shadow-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto"
          >
            {/* Header */}
            <div className="sticky top-0 bg-gradient-to-r from-[#ba0036] to-[#FF385C] p-6 flex items-center justify-between">
              <h2 className="text-white font-extrabold text-xl" style={{ fontFamily: "var(--font-headline)" }}>
                {t("Payment Terms", "شروط الدفع")}
              </h2>
              <button
                onClick={onClose}
                className="text-white hover:bg-white/20 rounded-lg p-2 transition-colors"
              >
                <span className="material-symbols-outlined">close</span>
              </button>
            </div>

            {/* Content */}
            <div className="p-8 text-sm leading-relaxed text-zinc-700 space-y-6">
              <section>
                <h3 className="font-bold text-base text-zinc-900 mb-3">{t("Payment Methods", "طرق الدفع")}</h3>
                <p className="mb-3">
                  {t(
                    "Rentify accepts the following payment methods:",
                    "تقبل رينتيفاي طرق الدفع التالية:"
                  )}
                </p>
                <ul className="list-disc list-inside space-y-2">
                  <li>
                    <strong>{t("Credit Cards:", "بطاقات الائتمان:")}</strong> {t("Visa, Mastercard, and American Express", "فيزا وماستركارد وأمريكان إكسبريس")}
                  </li>
                  <li>
                    <strong>{t("Debit Cards:", "بطاقات الخصم:")}</strong> {t("All major debit card providers", "جميع مزودي بطاقات الخصم الرئيسيين")}
                  </li>
                  <li>
                    <strong>{t("Cash at Check-in:", "النقد عند تسجيل الوصول:")}</strong> {t("Pay directly to the host in JOD", "ادفع مباشرة للمضيف بالدينار الأردني")}
                  </li>
                </ul>
              </section>

              <section>
                <h3 className="font-bold text-base text-zinc-900 mb-3">{t("Pricing & Fees (JOD)", "الأسعار والرسوم (دينار أردني)")}</h3>
                <p className="mb-3">
                  {t(
                    "The total cost of your booking is calculated as follows:",
                    "يتم حساب التكلفة الإجمالية للحجز كما يلي:"
                  )}
                </p>
                <div className="bg-zinc-50 p-4 rounded-lg space-y-2 font-mono text-xs">
                  <div className="flex justify-between">
                    <span>{t("Nightly/Monthly/Yearly Rate", "السعر اليومي/الشهري/السنوي")} × {t("Number of Units", "عدد الوحدات")}</span>
                    <span> = {t("Subtotal", "الإجمالي الفرعي")}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>{t("Service Fee (Non-Refundable)", "رسوم الخدمة (غير قابلة للاسترجاع)")}</span>
                    <span> +25 JOD</span>
                  </div>
                  <div className="border-t border-zinc-300 pt-2 flex justify-between font-bold text-zinc-900">
                    <span>{t("Total Amount Due", "المبلغ الإجمالي المستحق")}</span>
                    <span className="text-[#ba0036]">=</span>
                  </div>
                </div>
              </section>

              <section>
                <h3 className="font-bold text-base text-zinc-900 mb-3">{t("Service Fee Breakdown", "تفصيل رسوم الخدمة")}</h3>
                <p className="mb-2">
                  {t(
                    "The 25 JOD service fee covers the following:",
                    "تغطي رسوم الخدمة بقيمة 25 دينار ما يلي:"
                  )}
                </p>
                <ul className="list-disc list-inside space-y-1">
                  <li>{t("Platform maintenance and development", "صيانة المنصة والتطوير")}</li>
                  <li>{t("24/7 customer support", "دعم العملاء على مدار الساعة")}</li>
                  <li>{t("Secure payment processing", "معالجة الدفع الآمنة")}</li>
                  <li>{t("Booking confirmation and management", "تأكيد الحجز والإدارة")}</li>
                  <li>{t("Host and guest protection insurance", "تأمين حماية المضيف والضيف")}</li>
                </ul>
              </section>

              <section>
                <h3 className="font-bold text-base text-zinc-900 mb-3">{t("Refund Policy", "سياسة استرجاع المبالغ")}</h3>
                <p className="mb-2">
                  {t(
                    "Refunds are processed based on the booking's cancellation terms:",
                    "يتم معالجة المبالغ المسترجعة بناءً على شروط إلغاء الحجز:"
                  )}
                </p>
                <ul className="list-disc list-inside space-y-2">
                  <li>
                    <strong>{t("Full Refund:", "استرجاع كامل:")}</strong> {t("If cancelled 48+ hours before check-in, accommodation cost is refunded (service fee is non-refundable)", "إذا تم الإلغاء قبل 48 ساعة أو أكثر من الوصول، يتم استرجاع تكلفة الإقامة (رسوم الخدمة غير قابلة للاسترجاع)")}
                  </li>
                  <li>
                    <strong>{t("No Refund:", "بدون استرجاع:")}</strong> {t("If cancelled within 48 hours of check-in or no-show", "إذا تم الإلغاء خلال 48 ساعة من الوصول أو عدم الحضور")}
                  </li>
                  <li>
                    <strong>{t("Processing Time:", "وقت المعالجة:")}</strong> {t("Refunds appear in your account within 5-7 business days", "تظهر المبالغ المسترجعة في حسابك خلال 5-7 أيام عمل")}
                  </li>
                </ul>
              </section>

              <section>
                <h3 className="font-bold text-base text-zinc-900 mb-3">{t("Dispute Resolution", "تسوية النزاعات")}</h3>
                <p>
                  {t(
                    "If you dispute a charge or have concerns about a payment, please contact our support team within 30 days of the transaction. We will investigate and attempt to resolve the issue fairly for both parties.",
                    "إذا كان لديك نزاع حول الرسم أو مخاوف بشأن الدفع، يرجى التواصل مع فريق الدعم لدينا خلال 30 يوماً من المعاملة. سنقوم بالتحقيق ومحاولة حل المشكلة بشكل عادل لكلا الطرفين."
                  )}
                </p>
              </section>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

/* ── Privacy Policy Modal ── */
export function PrivacyPolicyModal({ isOpen, onClose, lang }: TermsModalProps) {
  const t = (en: string, ar: string) => (lang === "ar" ? ar : en);

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          key="privacy-overlay"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4"
        >
          <motion.div
            initial={{ scale: 0.95, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.95, opacity: 0 }}
            onClick={(e) => e.stopPropagation()}
            className="bg-white rounded-2xl shadow-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto"
          >
            {/* Header */}
            <div className="sticky top-0 bg-gradient-to-r from-[#ba0036] to-[#FF385C] p-6 flex items-center justify-between">
              <h2 className="text-white font-extrabold text-xl" style={{ fontFamily: "var(--font-headline)" }}>
                {t("Privacy Policy", "سياسة الخصوصية")}
              </h2>
              <button
                onClick={onClose}
                className="text-white hover:bg-white/20 rounded-lg p-2 transition-colors"
              >
                <span className="material-symbols-outlined">close</span>
              </button>
            </div>

            {/* Content */}
            <div className="p-8 text-sm leading-relaxed text-zinc-700 space-y-6">
              <section>
                <h3 className="font-bold text-base text-zinc-900 mb-3">{t("1. Information We Collect", "1. المعلومات التي نجمعها")}</h3>
                <p className="mb-2">
                  {t(
                    "Rentify collects the following information to provide our services:",
                    "تجمع رينتيفاي المعلومات التالية لتقديم خدماتنا:"
                  )}
                </p>
                <ul className="list-disc list-inside space-y-1">
                  <li>{t("Personal information: Name, email, phone number, address", "المعلومات الشخصية: الاسم والبريد الإلكتروني ورقم الهاتف والعنوان")}</li>
                  <li>{t("Payment information: Credit card details (processed securely, not stored by Rentify)", "معلومات الدفع: تفاصيل بطاقة الائتمان (معالجتها بشكل آمن، لا تخزنها رينتيفاي)")}</li>
                  <li>{t("Identity verification: Government ID, passport details (upon check-in request)", "التحقق من الهوية: معرف حكومي وتفاصيل جواز السفر (عند طلب تسجيل الوصول)")}</li>
                  <li>{t("Usage data: Booking history, reviews, communications", "بيانات الاستخدام: سجل الحجز والتقييمات والاتصالات")}</li>
                </ul>
              </section>

              <section>
                <h3 className="font-bold text-base text-zinc-900 mb-3">{t("2. Identity Verification", "2. التحقق من الهوية")}</h3>
                <p className="mb-2">
                  {t(
                    "For security and compliance purposes, hosts may request identity verification from guests:",
                    "لأغراض الأمان والامتثال، قد يطلب المضيفون التحقق من هوية الضيوف:"
                  )}
                </p>
                <ul className="list-disc list-inside space-y-1">
                  <li>
                    {t(
                      "Valid government-issued ID (passport, national ID, or driver's license) must be presented at check-in if requested by the host.",
                      "يجب تقديم بطاقة هوية حكومية صحيحة (جواز سفر أو بطاقة هوية وطنية أو رخصة قيادة) عند تسجيل الوصول إذا طلبها المضيف."
                    )}
                  </li>
                  <li>
                    {t(
                      "Refusal to provide valid ID may result in cancellation of the booking without refund.",
                      "قد يؤدي الرفض إلى تقديم معرف صحيح إلى إلغاء الحجز بدون استرجاع."
                    )}
                  </li>
                  <li>
                    {t(
                      "ID information is used solely for verification and host safety; it is not shared with third parties.",
                      "يتم استخدام معلومات الهوية فقط للتحقق وأمان المضيف؛ لا يتم مشاركتها مع أطراف ثالثة."
                    )}
                  </li>
                </ul>
              </section>

              <section>
                <h3 className="font-bold text-base text-zinc-900 mb-3">{t("3. Data Protection & Security", "3. حماية البيانات والأمان")}</h3>
                <p>
                  {t(
                    "Your personal data is protected using industry-standard encryption and security measures. Payment information is never stored by Rentify and is processed through secure third-party payment providers. We comply with international data protection standards.",
                    "يتم حماية بياناتك الشخصية باستخدام التشفير والتدابير الأمنية بمعايير الصناعة. لا يتم تخزين معلومات الدفع مطلقاً بواسطة رينتيفاي وتتم معالجتها من خلال مزودي دفع آمنين من الأطراف الثالثة. نحن نمتثل لمعايير حماية البيانات الدولية."
                  )}
                </p>
              </section>

              <section>
                <h3 className="font-bold text-base text-zinc-900 mb-3">{t("4. How We Use Your Information", "4. كيف نستخدم معلوماتك")}</h3>
                <p className="mb-2">
                  {t(
                    "We use your information to:",
                    "نستخدم معلوماتك لـ:"
                  )}
                </p>
                <ul className="list-disc list-inside space-y-1">
                  <li>{t("Process and manage your bookings", "معالجة وإدارة حجوزاتك")}</li>
                  <li>{t("Process payments and issue refunds", "معالجة الدفع وإصدار المبالغ المسترجعة")}</li>
                  <li>{t("Send booking confirmations and updates", "إرسال تأكيدات الحجز والتحديثات")}</li>
                  <li>{t("Provide customer support", "تقديم دعم العملاء")}</li>
                  <li>{t("Prevent fraud and enhance security", "منع الاحتيال وتعزيز الأمان")}</li>
                  <li>{t("Improve our services (analytics)", "تحسين خدماتنا (التحليلات)")}</li>
                </ul>
              </section>

              <section>
                <h3 className="font-bold text-base text-zinc-900 mb-3">{t("5. Your Rights", "5. حقوقك")}</h3>
                <p>
                  {t(
                    "You have the right to access, correct, or delete your personal information. To exercise these rights, please contact our privacy team. We will respond to requests within 30 days.",
                    "لديك الحق في الوصول إلى معلوماتك الشخصية أو تصحيحها أو حذفها. لممارسة هذه الحقوق، يرجى التواصل مع فريق الخصوصية لدينا. سنرد على الطلبات خلال 30 يوماً."
                  )}
                </p>
              </section>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
