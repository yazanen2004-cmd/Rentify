"use client";

import { usePathname, useRouter } from "next/navigation";
import { useAppStore } from "@/store/useAppStore";

const NAV_ITEMS = [
  { icon: "search",         href: "/",          labelEn: "Explore",  labelAr: "استكشاف"       },
  { icon: "favorite",       href: "/favourite", labelEn: "Favorites", labelAr: "المفضلة"       },
  { icon: "event_note",     href: "/trips",     labelEn: "My Rentals",    labelAr: "إيجاراتي"        },
  { icon: "chat",           href: "/inbox",     labelEn: "Inbox",    labelAr: "الرسائل"        },
  { icon: "account_circle", href: "/myown",     labelEn: "Profile",  labelAr: "الملف الشخصي"  },
];

export default function MobileNav() {
  const pathname  = usePathname();
  const router    = useRouter();
  const { lang, darkMode }  = useAppStore();

  const activeColor = darkMode ? "#fbbf24" : "#ba0036";
  const inactiveColor = darkMode ? "#71717a" : "#71717a";

  return (
    <div
      className="md:hidden fixed bottom-0 start-0 end-0 z-50 px-6 py-2 flex justify-between items-center border-t transition-all duration-400"
      style={{
        background: darkMode
          ? "linear-gradient(110deg, rgba(15,15,16,0.96) 0%, rgba(26,26,29,0.96) 50%, rgba(20,20,23,0.96) 100%)"
          : "linear-gradient(110deg, #FFEDEC 0%, #F2F0F0 50%, #E5E2E1 100%)",
        borderTopColor: darkMode ? "#2a2a2e" : "#E5E2E1",
        boxShadow: darkMode
          ? "0 -2px 24px rgba(0,0,0,0.4), 0 -1px 0 #2a2a2e"
          : "0 -2px 24px rgba(186,0,54,0.06), 0 -1px 0 #E5E2E1",
        backdropFilter: darkMode ? "blur(16px)" : "none",
      }}
    >
      {NAV_ITEMS.map((item) => {
        const active = item.href === "/"
          ? pathname === "/"
          : pathname.startsWith(item.href);

        return (
          <button
            key={item.href}
            onClick={() => router.push(item.href)}
            className="flex flex-col items-center gap-0.5 min-w-[44px] py-1 transition-all"
            style={{ color: active ? activeColor : inactiveColor, opacity: active ? 1 : 0.65 }}
          >
            <span
              className="material-symbols-outlined"
              style={{
                fontSize: 24,
                fontVariationSettings: active ? "'FILL' 1" : "'FILL' 0",
                transition: "font-variation-settings 0.2s ease",
              }}
            >
              {item.icon}
            </span>
            <span
              className="text-[10px] font-bold"
              style={{ fontFamily: "var(--font-headline)" }}
            >
              {lang === "ar" ? item.labelAr : item.labelEn}
            </span>
          </button>
        );
      })}
    </div>
  );
}
