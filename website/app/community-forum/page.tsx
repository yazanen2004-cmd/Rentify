import InfoPage from "@/components/InfoPage";

export default function CommunityForumPage() {
  return (
    <InfoPage
      badge="Community"
      badgeAr="المجتمع"
      badgeColor="text-teal-600"
      title="Community Forum"
      titleAr="منتدى المجتمع"
      subtitle="Connect with hosts and guests from across Jordan to share tips, experiences, and advice."
      subtitleAr="تواصل مع المضيفين والضيوف من جميع أنحاء الأردن لتبادل النصائح والتجارب والمشورة."
      sections={[
        {
          icon: "forum",
          iconColor: "text-teal-600",
          iconBg: "bg-teal-50",
          heading: "Host Community",
          headingAr: "مجتمع المضيفين",
          body: "Share strategies for maximizing your occupancy, improving your listing, and providing exceptional guest experiences. Learn from top-rated hosts across Jordan.",
          bodyAr: "شارك استراتيجيات لزيادة الإشغال وتحسين إدراجك وتقديم تجارب استثنائية للضيوف. تعلم من أعلى المضيفين تقييماً في جميع أنحاء الأردن.",
        },
        {
          icon: "travel_explore",
          iconColor: "text-blue-600",
          iconBg: "bg-blue-50",
          heading: "Guest Discussions",
          headingAr: "نقاشات الضيوف",
          body: "Ask questions, share reviews, and discover hidden gems across Jordan. Get recommendations from fellow travelers who know Jordan best.",
          bodyAr: "اطرح الأسئلة وشارك التقييمات واكتشف الجواهر المخفية في جميع أنحاء الأردن. احصل على توصيات من المسافرين الذين يعرفون الأردن بشكل أفضل.",
        },
      ]}
    />
  );
}
