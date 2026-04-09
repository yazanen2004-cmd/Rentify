"use client";

import { useEffect, useState } from "react";
import { useAppStore } from "@/store/useAppStore";

/**
 * On mount, restores token from localStorage and hydrates user state from the server.
 * All user data (avatar, preferences, favorites) comes from the database — not localStorage.
 */
export default function StoreHydrationGate({ children }: { children: React.ReactNode }) {
  const [ready, setReady] = useState(false);

  useEffect(() => {
    // Restore token from localStorage (the only thing we store client-side)
    const savedToken = localStorage.getItem("rentify_token");
    if (savedToken && !useAppStore.getState().token) {
      useAppStore.setState({ token: savedToken });
    }

    const token = useAppStore.getState().token;
    if (token) {
      // Hydrate everything from the server
      useAppStore.getState().hydrate().finally(() => setReady(true));
    } else {
      // Clean up any leftover old localStorage data
      localStorage.removeItem("rentify-app-store");
      setReady(true);
    }
  }, []);

  if (!ready) return null;

  return <>{children}</>;
}
