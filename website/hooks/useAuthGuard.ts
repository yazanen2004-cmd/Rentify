"use client";

import { useEffect, useState } from "react";
import { useRouter, usePathname } from "next/navigation";
import { useAppStore } from "@/store/useAppStore";

export const REDIRECT_AFTER_LOGIN_KEY = "rentify-redirect-after-login";

/**
 * Redirects to /login when the user is not authenticated.
 * Returns `ready: true` only after hydration AND user presence are confirmed.
 * Pages should return null when ready is false to prevent hydration mismatches.
 */
export function useAuthGuard() {
  const router = useRouter();
  const pathname = usePathname();
  const user = useAppStore((s) => s.user);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (mounted && !user) {
      // Persist the current path so login can redirect back
      sessionStorage.setItem(REDIRECT_AFTER_LOGIN_KEY, pathname);
      router.push("/login");
    }
  }, [mounted, user, router, pathname]);

  return { ready: mounted && !!user, user };
}
