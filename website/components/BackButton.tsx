"use client";

import { useRouter, usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { useAppStore } from "@/store/useAppStore";

/** Pages where the back button should never appear */
const EXCLUDED_PATHS = ["/"];

export default function BackButton() {
  const router = useRouter();
  const pathname = usePathname();
  const { lang } = useAppStore();
  const [canGoBack, setCanGoBack] = useState(false);

  const isRTL = lang === "ar";

  useEffect(() => {
    // history.length > 1 means there's somewhere to go back to
    setCanGoBack(window.history.length > 1);
  }, [pathname]);

  if (EXCLUDED_PATHS.includes(pathname) || !canGoBack) return null;

  const handleBackClick = () => {
    // For /rentify-your-home and /myown, navigate to home page instead of going back
    if (pathname === "/rentify-your-home" || pathname === "/myown") {
      router.push("/");
    } else {
      router.back();
    }
  };

  return (
    <button
      onClick={handleBackClick}
      aria-label={isRTL ? "رجوع" : "Go back"}
      className="inline-flex items-center justify-center h-10 w-10 rounded-full border border-zinc-200 bg-transparent text-zinc-700 transition-all hover:bg-gray-100 hover:border-zinc-300 hover:shadow-sm active:scale-[0.97]"
    >
      <span
        className="material-symbols-outlined back-arrow-icon text-lg"
        style={{ fontVariationSettings: "'wght' 500" }}
      >
        {isRTL ? "arrow_forward" : "arrow_back"}
      </span>
    </button>
  );
}
