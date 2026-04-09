"use client";

import { create } from "zustand";
import { Booking } from "@/types";

export type Lang = "en" | "ar";

export interface UserProperty {
  id: string;
  userId: string;
  title: string;
  titleAr: string;
  type: string;
  location: string;
  locationAr: string;
  beds: number;
  baths: number;
  area: number;
  priceNum: number;
  priceLabel: string;
  pricePeriod: string;
  description: string;
  descriptionAr: string;
  images: string[];
  img: string;
  amenities: string[];
  createdAt: string;
}

const API_BASE = typeof window !== "undefined"
  ? (process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000")
  : "http://localhost:5000";

/** Helper to call API with auth token */
async function api(path: string, opts?: RequestInit) {
  const token = useAppStore.getState().token;
  try {
    const res = await fetch(`${API_BASE}${path}`, {
      ...opts,
      headers: {
        "Content-Type": "application/json",
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
        ...opts?.headers,
      },
    });
    if (res.status === 403) {
      // Banned — force logout
      useAppStore.getState().logout();
      if (typeof window !== "undefined") {
        window.location.href = "/login?banned=1";
      }
      return null;
    }
    if (!res.ok) return null;
    const json = await res.json();
    return json.success ? json.data : null;
  } catch {
    return null;
  }
}

interface AppState {
  lang: Lang;
  darkMode: boolean;
  user: { id?: string; name: string; email: string; phone?: string; bio?: string; avatar?: string } | null;
  token: string | null;
  favourites: string[];
  bookings: Booking[];
  userProperties: UserProperty[];
  hydrated: boolean;

  /* actions */
  setLang: (lang: Lang) => void;
  toggleDarkMode: () => void;
  setUser: (user: AppState["user"]) => void;
  updateUser: (fields: Partial<NonNullable<AppState["user"]>>) => void;
  setToken: (token: string | null) => void;
  setFavourites: (favs: string[]) => void;
  toggleFavourite: (id: string) => void;
  logout: () => void;
  hydrate: () => Promise<void>;

  addBooking: (booking: Booking) => void;
  cancelBooking: (bookingId: string) => void;
  addUserProperty: (property: UserProperty) => void;
  getUserProperties: (userId: string) => UserProperty[];
  updateUserProperty: (propertyId: string, userId: string, updates: Partial<UserProperty>) => void;
  deleteUserProperty: (propertyId: string, userId: string) => void;
}

export const useAppStore = create<AppState>()((set, get) => ({
  lang: "en",
  darkMode: false,
  user: null,
  token: null,
  favourites: [],
  bookings: [],
  userProperties: [],
  hydrated: false,

  setLang: (lang) => {
    set({ lang });
    // Persist to server
    api("/api/settings/preferences", {
      method: "PATCH",
      body: JSON.stringify({ lang }),
    });
  },

  toggleDarkMode: () => {
    const newVal = !get().darkMode;
    set({ darkMode: newVal });
    // Persist to server
    api("/api/settings/preferences", {
      method: "PATCH",
      body: JSON.stringify({ dark_mode: newVal }),
    });
  },

  setUser: (user) => set({ user }),

  updateUser: (fields) => set((s) => ({
    user: s.user ? { ...s.user, ...fields } : null,
  })),

  setToken: (token) => {
    set({ token });
    // Token is the only thing in localStorage — needed to survive page refresh
    if (typeof window !== "undefined") {
      if (token) {
        localStorage.setItem("rentify_token", token);
      } else {
        localStorage.removeItem("rentify_token");
      }
    }
  },

  setFavourites: (favs) => set({ favourites: favs }),

  toggleFavourite: (id) => {
    const favs = get().favourites;
    const newFavs = favs.includes(id)
      ? favs.filter((f) => f !== id)
      : [...favs, id];
    set({ favourites: newFavs });
    // Persist to server
    api(`/api/settings/favorites/${id}`, { method: "POST" });
  },

  logout: () => {
    if (typeof window !== "undefined") {
      localStorage.removeItem("rentify_token");
      localStorage.removeItem("rentify-app-store"); // clean up old persist data
    }
    set({
      user: null,
      token: null,
      favourites: [],
      bookings: [],
      userProperties: [],
      darkMode: false,
      lang: "en",
      hydrated: false,
    });
  },

  /** Hydrate state from server using stored token */
  hydrate: async () => {
    const data = await api("/api/auth/me");
    if (data) {
      const avatarFull = data.avatar_url
        ? (data.avatar_url.startsWith("http") ? data.avatar_url : `${API_BASE}${data.avatar_url}`)
        : undefined;
      set({
        user: {
          id: String(data.id),
          name: data.name,
          email: data.email,
          phone: data.phone || "",
          bio: data.bio || "",
          avatar: avatarFull,
        },
        lang: data.lang || "en",
        darkMode: data.dark_mode || false,
        favourites: data.favourites || [],
        hydrated: true,
      });
    } else {
      // Token invalid — clear
      set({ user: null, token: null, hydrated: true });
    }
  },

  addBooking: (booking) => {
    set({ bookings: [...get().bookings, booking] });
  },

  cancelBooking: (bookingId) => {
    set({
      bookings: get().bookings.map((b) =>
        b.id === bookingId ? { ...b, status: "cancelled" as const } : b
      ),
    });
  },

  addUserProperty: (property) => {
    set({ userProperties: [...get().userProperties, property] });
  },

  getUserProperties: (userId: string) => {
    return get().userProperties.filter((p) => p.userId === userId);
  },

  updateUserProperty: (propertyId, userId, updates) => {
    set({
      userProperties: get().userProperties.map((p) =>
        p.id === propertyId && p.userId === userId ? { ...p, ...updates } : p
      ),
    });
  },

  deleteUserProperty: (propertyId, userId) => {
    set({
      userProperties: get().userProperties.filter(
        (p) => !(p.id === propertyId && p.userId === userId)
      ),
    });
  },
}));

/** Check if a user can write a review for a property */
export function getReviewPermission(
  propertyId: string,
  bookings: Booking[]
): "none" | "upcoming" | "eligible" {
  const relevant = bookings.filter(
    (b) => b.propertyId === propertyId && b.status !== "cancelled"
  );
  if (relevant.length === 0) return "none";
  const now = new Date();
  const hasCompleted = relevant.some((b) => new Date(b.checkout) < now);
  return hasCompleted ? "eligible" : "upcoming";
}
