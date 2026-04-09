# Rentify — React.js / Next.js Migration Study

**Prepared for:** Rentify Development Team
**Date:** March 2026
**Scope:** Full migration from static HTML to Next.js 14 (App Router)

---

## Table of Contents

1. [Executive Summary](#1-executive-summary)
2. [Current Architecture Analysis](#2-current-architecture-analysis)
3. [Why Next.js Over Plain React](#3-why-nextjs-over-plain-react)
4. [Page Inventory & Migration Map](#4-page-inventory--migration-map)
5. [Proposed Project Structure](#5-proposed-project-structure)
6. [Component Architecture](#6-component-architecture)
7. [Routing Strategy](#7-routing-strategy)
8. [State Management](#8-state-management)
9. [Internationalization (i18n)](#9-internationalization-i18n)
10. [Styling Migration](#10-styling-migration)
11. [Effects & Animations](#11-effects--animations)
12. [Data & API Layer](#12-data--api-layer)
13. [Page-by-Page Migration Guide](#13-page-by-page-migration-guide)
14. [Effort Estimates](#14-effort-estimates)
15. [Risks & Mitigations](#15-risks--mitigations)
16. [Migration Phases (Roadmap)](#16-migration-phases-roadmap)
17. [Technical Decisions Summary](#17-technical-decisions-summary)

---

## 1. Executive Summary

The current Rentify frontend is built as **29 static HTML pages** with shared vanilla JavaScript utility files (`translations.js`, `lang-switcher.js`, `effects.js`) and Tailwind CSS loaded from CDN. While functional, this architecture creates significant constraints as the product grows:

- **No component reuse** — navbar, footer, property cards, and form elements are copy-pasted across all 29 files
- **No type safety** — all data is untyped, making refactors error-prone
- **Poor performance** — full page reloads on every navigation, no code splitting, CDN-loaded Tailwind (heavy)
- **Scaling bottleneck** — adding a new UI element means editing up to 29 files
- **No SSR/SEO** — property listing pages are not indexable by search engines without server-side rendering

**Recommendation:** Migrate to **Next.js 14 with the App Router**, keeping Tailwind CSS and Material Symbols. This gives Rentify SSR for SEO-critical pages (listings, search), static generation for content pages (help articles, policies), and a proper component architecture for long-term maintainability.

---

## 2. Current Architecture Analysis

### 2.1 File Count
| Type | Count |
|------|-------|
| HTML pages | 29 |
| Shared JS utilities | 3 |
| External CSS frameworks | 1 (Tailwind via CDN) |
| External icon font | 1 (Material Symbols) |
| External map library | 1 (Leaflet.js — used in index + search) |

### 2.2 Current Tech Stack
```
UI Layer:        Vanilla HTML + Tailwind CSS (CDN)
Icons:           Google Material Symbols (CDN font)
JavaScript:      Vanilla JS (no framework)
i18n:            Custom DOM-walking translation system (lang-switcher.js)
Animations:      Custom effects.js (IntersectionObserver + CSS keyframes)
Map:             Leaflet.js
State:           localStorage (favorites, language, settings, payment cards)
Routing:         Browser href navigation (full page reloads)
Build:           None — raw files served statically
```

### 2.3 Shared Code Today (The Problem)

Every one of the 29 pages contains copy-pasted versions of:
- The **full navigation header** with dropdown menus, language switcher, and auth state
- The **footer** with copyright and links
- The same three `<script>` tags at the bottom
- The same Tailwind config block
- The same `<link>` tags for fonts

This means **a single nav change requires editing all 29 files**. This is the #1 maintenance problem this migration solves.

### 2.4 Data Currently Stored in localStorage
| Key | Used By | Description |
|-----|---------|-------------|
| `rentify_lang` | lang-switcher.js | Current language (en/ar) |
| `rf_settings` | account-settings.html | User preferences |
| `rf_cards` | account-settings.html | Saved payment cards |
| `rentify_favorites` | favourite.html | Saved property IDs |

---

## 3. Why Next.js Over Plain React

| Feature | Plain React (CRA/Vite) | Next.js 14 |
|---------|----------------------|------------|
| SEO for listings | ❌ Client-side only | ✅ SSR / SSG |
| File-based routing | ❌ Manual with React Router | ✅ Built-in App Router |
| API routes | ❌ Separate backend needed | ✅ Route handlers built in |
| Image optimization | ❌ Manual | ✅ `next/image` auto-optimize |
| Code splitting | Partial | ✅ Automatic per-route |
| Built-in i18n | ❌ | ✅ `next-intl` integrates natively |
| Static export for CDN | ❌ | ✅ `output: 'export'` |
| Streaming / Suspense | ❌ | ✅ React 18 built-in |
| Deployment flexibility | Limited | ✅ Vercel, Docker, static |

### Why This Matters for Rentify Specifically:
- **Property listing pages** (`/property/[id]`) must be crawlable by Google for organic traffic
- **Search page** (`/search`) benefits from SSR for shareable filtered URLs
- **Help/policy pages** (12 pages) are perfect for SSG — they never change and should be indexed
- **The `add.html` wizard** is a perfect use case for React's controlled component forms

---

## 4. Page Inventory & Migration Map

### 4.1 Page Categories

**Category A — Core App (SSR/Dynamic)** — require server-side rendering
| Current File | Next.js Route | Render Mode |
|-------------|--------------|-------------|
| `index.html` | `/` (app/page.tsx) | SSG + ISR |
| `search.html` | `/search` | SSR |
| `details.html` | `/property/[id]` | SSR + ISR |
| `add.html` | `/host/new` | CSR (authenticated) |
| `edit.html` | `/host/edit/[id]` | CSR (authenticated) |
| `login.html` | `/auth/login` | Static |
| `account-settings.html` | `/account/settings` | CSR (authenticated) |
| `favourite.html` | `/account/favourites` | CSR (authenticated) |
| `myown.html` | `/account/listings` | CSR (authenticated) |
| `rentify-your-home.html` | `/host` | Static + CSR animations |

**Category B — Help Center (SSG)** — static generation, great for SEO
| Current File | Next.js Route |
|-------------|--------------|
| `help.html` | `/help` |
| `booking-a-stay.html` | `/help/booking-a-stay` |
| `paying-for-your-stay.html` | `/help/paying-for-your-stay` |
| `listing-your-home.html` | `/help/listing-your-home` |
| `hosting-essentials.html` | `/help/hosting-essentials` |
| `safety-requirements.html` | `/help/safety-requirements` |
| `reporting-an-issue.html` | `/help/reporting-an-issue` |
| `refund-policy.html` | `/help/refund-policy` |
| `hosting-resources.html` | `/resources/hosting` |

**Category C — Company/Info Pages (SSG)**
| Current File | Next.js Route |
|-------------|--------------|
| `contactus.html` | `/contact` |
| `anti-discrimination.html` | `/about/anti-discrimination` |
| `combating-discrimination.html` | `/about/combating-discrimination` |
| `community-forum.html` | `/community` |
| `disaster-relief.html` | `/relief` |
| `disability-support.html` | `/accessibility` |
| `new-features.html` | `/whats-new` |
| `newsroom.html` | `/newsroom` |
| `careers.html` | `/careers` |
| `investors.html` | `/investors` |

### 4.2 Total Routes: 29 → 29 routes (1:1 mapping)
The help articles (8 pages) can be **data-driven** using a single `app/help/[slug]/page.tsx` component with MDX or a content array, reducing 8 HTML files to **1 component + 1 data file**.

---

## 5. Proposed Project Structure

```
rentify-nextjs/
├── app/                          # Next.js App Router
│   ├── layout.tsx                # Root layout (nav + footer + providers)
│   ├── page.tsx                  # Home page (index.html)
│   ├── globals.css               # Global styles
│   │
│   ├── search/
│   │   └── page.tsx              # search.html
│   │
│   ├── property/
│   │   └── [id]/
│   │       └── page.tsx          # details.html
│   │
│   ├── host/
│   │   ├── page.tsx              # rentify-your-home.html
│   │   ├── new/
│   │   │   └── page.tsx          # add.html
│   │   └── edit/
│   │       └── [id]/
│   │           └── page.tsx      # edit.html
│   │
│   ├── auth/
│   │   ├── login/
│   │   │   └── page.tsx          # login.html
│   │   └── register/
│   │       └── page.tsx
│   │
│   ├── account/
│   │   ├── settings/
│   │   │   └── page.tsx          # account-settings.html
│   │   ├── favourites/
│   │   │   └── page.tsx          # favourite.html
│   │   └── listings/
│   │       └── page.tsx          # myown.html
│   │
│   ├── help/
│   │   ├── page.tsx              # help.html
│   │   └── [slug]/
│   │       └── page.tsx          # all 8 help articles
│   │
│   ├── contact/
│   │   └── page.tsx              # contactus.html
│   │
│   ├── about/
│   │   ├── anti-discrimination/  # anti-discrimination.html
│   │   └── combating-discrimination/
│   │
│   ├── community/page.tsx        # community-forum.html
│   ├── relief/page.tsx           # disaster-relief.html
│   ├── accessibility/page.tsx    # disability-support.html
│   ├── whats-new/page.tsx        # new-features.html
│   ├── newsroom/page.tsx
│   ├── careers/page.tsx
│   └── investors/page.tsx
│
├── components/                   # Shared components
│   ├── layout/
│   │   ├── Navbar.tsx            # Extracted from every HTML file
│   │   ├── Footer.tsx            # Extracted from every HTML file
│   │   └── PageWrapper.tsx       # Fade-in wrapper (replaces effects.js page load)
│   │
│   ├── ui/                       # Primitive components
│   │   ├── Button.tsx
│   │   ├── Badge.tsx
│   │   ├── Toggle.tsx            # Notification switches (account-settings)
│   │   ├── Modal.tsx
│   │   ├── Toast.tsx
│   │   └── Avatar.tsx
│   │
│   ├── property/
│   │   ├── PropertyCard.tsx      # Reusable card (index, search, favourites, myown)
│   │   ├── PropertyGrid.tsx
│   │   ├── PropertyMap.tsx       # Leaflet map wrapper
│   │   ├── PhotoGallery.tsx      # details.html gallery
│   │   └── BookingForm.tsx       # details.html booking panel
│   │
│   ├── search/
│   │   ├── SearchBar.tsx
│   │   ├── FilterPanel.tsx
│   │   └── CategoryChips.tsx
│   │
│   ├── host/
│   │   ├── AddListingWizard.tsx  # add.html multi-step form
│   │   ├── WizardStep.tsx
│   │   └── PhotoUploader.tsx
│   │
│   ├── auth/
│   │   ├── LoginForm.tsx
│   │   ├── RegisterForm.tsx
│   │   └── SocialLoginButtons.tsx
│   │
│   ├── account/
│   │   ├── SettingsSidebar.tsx
│   │   ├── NotificationToggles.tsx
│   │   └── PaymentCards.tsx
│   │
│   └── home-wizard/              # rentify-your-home.html
│       ├── WizardSlide.tsx
│       ├── SlideBackground.tsx
│       └── slides/               # One component per slide
│           ├── IntroSlide.tsx
│           ├── ScanSlide.tsx
│           ├── PricingSlide.tsx
│           └── ...etc
│
├── lib/
│   ├── i18n/
│   │   ├── translations.ts       # Converted translations.js → typed TS object
│   │   ├── provider.tsx          # React context for language
│   │   └── useTranslation.ts     # Hook replacing lang-switcher.js
│   │
│   ├── effects/
│   │   ├── useReveal.ts          # IntersectionObserver hook (replaces effects.js)
│   │   ├── useMagnetic.ts        # Magnetic button effect
│   │   └── useCountUp.ts         # Number count-up animation
│   │
│   ├── store/
│   │   ├── favourites.ts         # Zustand store for wishlist
│   │   ├── auth.ts               # Auth state
│   │   └── settings.ts           # User settings
│   │
│   └── api/
│       ├── properties.ts         # Property API calls
│       ├── auth.ts               # Auth API calls
│       └── bookings.ts
│
├── content/
│   └── help/                     # Help article content (replaces 8 HTML files)
│       ├── booking-a-stay.mdx
│       ├── paying-for-your-stay.mdx
│       ├── listing-your-home.mdx
│       ├── hosting-essentials.mdx
│       ├── safety-requirements.mdx
│       ├── reporting-an-issue.mdx
│       ├── refund-policy.mdx
│       └── hosting-resources.mdx
│
├── public/
│   └── images/
│
├── types/
│   ├── property.ts
│   ├── user.ts
│   └── booking.ts
│
├── next.config.ts
├── tailwind.config.ts
├── tsconfig.json
└── package.json
```

---

## 6. Component Architecture

### 6.1 The Root Layout (Replaces Copy-Pasted Nav/Footer)
The single biggest win of this migration: the `app/layout.tsx` wraps every page with the navbar and footer automatically.

```tsx
// app/layout.tsx
export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <LanguageProvider>        {/* replaces lang-switcher.js */}
          <Navbar />              {/* written once, used on all 29 pages */}
          <main>{children}</main>
          <Footer />              {/* written once, used on all 29 pages */}
        </LanguageProvider>
      </body>
    </html>
  );
}
```

### 6.2 PropertyCard Component
Currently copy-pasted in `index.html`, `search.html`, `favourite.html`, `myown.html`. In React:

```tsx
// components/property/PropertyCard.tsx
interface PropertyCardProps {
  id: string;
  title: string;
  location: string;
  price: number;
  rating: number;
  photos: string[];
  isFavourited?: boolean;
  onFavouriteToggle?: (id: string) => void;
}

export function PropertyCard({ id, title, location, price, rating, photos, isFavourited, onFavouriteToggle }: PropertyCardProps) {
  return (
    <Link href={`/property/${id}`}>
      {/* card markup — written once */}
    </Link>
  );
}
```

### 6.3 Multi-Step Wizard (add.html)
The `add.html` listing creation wizard — currently a complex vanilla JS state machine — becomes clean with React:

```tsx
// components/host/AddListingWizard.tsx
const STEPS = ['Property Type', 'Location', 'Photos', 'Amenities', 'Pricing', 'Review'];

export function AddListingWizard() {
  const [step, setStep] = useState(0);
  const [data, setData] = useState<ListingDraft>({});

  return (
    <div>
      <WizardProgress current={step} total={STEPS.length} />
      <AnimatePresence mode="wait">
        <WizardStep key={step} stepIndex={step} data={data} onChange={setData} onNext={() => setStep(s => s + 1)} onBack={() => setStep(s => s - 1)} />
      </AnimatePresence>
    </div>
  );
}
```

---

## 7. Routing Strategy

### 7.1 Current vs. New Navigation
| Current | Next.js | Notes |
|---------|---------|-------|
| `window.location.href='details.html?id=123'` | `router.push('/property/123')` | No full page reload |
| `<a href="search.html">` | `<Link href="/search">` | Prefetched |
| `window.location.href='login.html'` | `router.push('/auth/login')` | |

### 7.2 Dynamic Routes
```
/property/[id]        → Fetches property data server-side
/host/edit/[id]       → Protected route, fetches listing data
/help/[slug]          → Static generation from content/help/*.mdx
```

### 7.3 Help Articles — Single Component for 8 Pages
Instead of 8 separate HTML files, one dynamic route:

```tsx
// app/help/[slug]/page.tsx
export async function generateStaticParams() {
  return HELP_ARTICLES.map(article => ({ slug: article.slug }));
}

export default function HelpArticlePage({ params }: { params: { slug: string } }) {
  const article = HELP_ARTICLES.find(a => a.slug === params.slug);
  return <HelpArticleLayout article={article} />;
}
```
**Result: 8 HTML files → 1 component + 1 data file.**

### 7.4 Protected Routes
Pages that require authentication (`/account/*`, `/host/new`, `/host/edit/*`) use a middleware:

```ts
// middleware.ts
export function middleware(request: NextRequest) {
  const token = request.cookies.get('rentify_auth');
  if (!token && request.nextUrl.pathname.startsWith('/account')) {
    return NextResponse.redirect(new URL('/auth/login', request.url));
  }
}
```

---

## 8. State Management

### 8.1 Current State (localStorage-based)
The app currently manages state through direct `localStorage` reads/writes scattered across HTML files. This is fragile and has no reactivity.

### 8.2 Recommended: Zustand

**Zustand** is the right choice here — lightweight (8kb), no boilerplate, works perfectly with Next.js.

```ts
// lib/store/favourites.ts
import { create } from 'zustand';
import { persist } from 'zustand/middleware';

interface FavouritesStore {
  ids: string[];
  toggle: (id: string) => void;
  has: (id: string) => boolean;
}

export const useFavourites = create<FavouritesStore>()(
  persist(
    (set, get) => ({
      ids: [],
      toggle: (id) => set(state => ({
        ids: state.ids.includes(id)
          ? state.ids.filter(i => i !== id)
          : [...state.ids, id]
      })),
      has: (id) => get().ids.includes(id),
    }),
    { name: 'rentify_favorites' }  // same localStorage key as before
  )
);
```

### 8.3 State Breakdown
| Current State | Migration To |
|---------------|-------------|
| `rentify_lang` localStorage | Zustand store + `next-intl` |
| `rentify_favorites` localStorage | Zustand with persist middleware |
| `rf_settings` localStorage | Zustand store + API sync when auth available |
| `rf_cards` localStorage | Zustand store (eventually API-backed) |
| Auth state (not yet implemented) | NextAuth.js or custom JWT in cookies |

---

## 9. Internationalization (i18n)

### 9.1 Current System
The current `translations.js` + `lang-switcher.js` combination works by:
1. Walking every text node in the DOM on page load
2. Replacing English strings with Arabic equivalents using regex
3. Changing `document.dir` to `rtl` for Arabic

**Problems:**
- Text replacement happens after render (FOUC — flash of untranslated content)
- Regex-based matching is fragile (partial word matches, nested elements)
- Each page reload re-applies translations from scratch
- Not scalable for adding more languages

### 9.2 Migration: `next-intl`

```
npm install next-intl
```

**Translations become typed JSON files:**
```json
// messages/en.json
{
  "nav": {
    "home": "Home",
    "login": "Log In",
    "signUp": "Sign Up",
    "helpCenter": "Help Center"
  },
  "property": {
    "bedrooms": "Bedrooms",
    "bathrooms": "Bathrooms",
    "reviews": "Reviews"
  }
}
```

```json
// messages/ar.json
{
  "nav": {
    "home": "الرئيسية",
    "login": "تسجيل الدخول",
    "signUp": "إنشاء حساب",
    "helpCenter": "مركز المساعدة"
  }
}
```

**Usage in components:**
```tsx
import { useTranslations } from 'next-intl';

export function Navbar() {
  const t = useTranslations('nav');
  return <button>{t('login')}</button>;  // type-safe, no FOUC
}
```

**RTL handled automatically** via `next-intl`'s `locale` → `dir` mapping in the root layout.

### 9.3 Migration of translations.js
The existing `translations.js` object maps directly to the JSON format. This conversion is mechanical and can be scripted.

---

## 10. Styling Migration

### 10.1 Current: CDN Tailwind
```html
<script src="https://cdn.tailwindcss.com?plugins=forms,container-queries"></script>
```
**Problems:** ~350kb loaded on every page, no purging of unused classes, inline config block in every HTML file.

### 10.2 New: Installed Tailwind (npm)
```
npm install -D tailwindcss postcss autoprefixer
```

```ts
// tailwind.config.ts
export default {
  content: ['./app/**/*.tsx', './components/**/*.tsx'],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        primary: '#ba0036',
        secondary: '#5f5e5e',
        'on-surface': '#1b1c1c',
        surface: '#fcf9f8',
      },
      fontFamily: {
        headline: ['Plus Jakarta Sans', 'Tajawal', 'sans-serif'],
        body: ['Inter', 'Tajawal', 'sans-serif'],
      },
    },
  },
};
```

**Result:** Tailwind is now **purged at build time** — production CSS bundle drops from ~350kb to ~8-15kb for most pages.

### 10.3 Material Symbols
Move from `<link>` tag to `next/font` for zero layout shift:
```tsx
import { Material_Symbols_Outlined } from 'next/font/google';
```

---

## 11. Effects & Animations

### 11.1 effects.js → React Hooks

Each effect in `effects.js` becomes a reusable custom hook:

| effects.js Feature | React Equivalent |
|-------------------|-----------------|
| Page fade-in | `PageWrapper` component with Framer Motion |
| Scroll reveals | `useReveal(ref)` custom hook with IntersectionObserver |
| Button ripple | `useRipple(ref)` custom hook |
| Number count-up | `useCountUp(target)` custom hook |
| 3D card tilt | `useTilt(ref)` custom hook |
| Stagger animations | Framer Motion `staggerChildren` |
| Magnetic buttons | `useMagnetic(ref)` custom hook |

```ts
// lib/effects/useReveal.ts
import { useEffect, useRef } from 'react';

export function useReveal(className = 'rf-reveal') {
  const ref = useRef<HTMLElement>(null);
  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => { if (entry.isIntersecting) ref.current?.classList.add('in-view'); },
      { threshold: 0.1 }
    );
    if (ref.current) observer.observe(ref.current);
    return () => observer.disconnect();
  }, []);
  return ref;
}
```

### 11.2 Framer Motion for Page Transitions
```
npm install framer-motion
```

```tsx
// components/layout/PageWrapper.tsx
'use client';
import { motion } from 'framer-motion';

export function PageWrapper({ children }: { children: React.ReactNode }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -8 }}
      transition={{ duration: 0.3, ease: 'easeOut' }}
    >
      {children}
    </motion.div>
  );
}
```

### 11.3 rentify-your-home.html Wizard
This page is the most complex with its per-slide themes, Web Audio API music, Luma 3D, and background animations. In React it becomes:

```tsx
// app/host/page.tsx  ('use client' — fully interactive)
'use client';
import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';

const slides = [IntroSlide, ScanSlide, PricingSlide, ...];  // 12 slide components

export default function HostWizardPage() {
  const [current, setCurrent] = useState(0);
  const theme = THEMES[current];

  return (
    <div className="fixed inset-0 overflow-hidden" style={{ background: theme.bg }}>
      <SlideBackground slideIndex={current} />
      <AnimatePresence mode="wait">
        <motion.div key={current} ...transition>{slides[current]}</motion.div>
      </AnimatePresence>
      <WizardNav current={current} total={12} onChange={setCurrent} />
    </div>
  );
}
```

---

## 12. Data & API Layer

### 12.1 Current State
All data is **hardcoded in HTML** or stored in localStorage. There is no backend API integration yet visible in the frontend code.

### 12.2 Next.js API Routes
Next.js lets you create a backend API in the same project:

```
app/
└── api/
    ├── properties/
    │   ├── route.ts              # GET /api/properties
    │   └── [id]/
    │       └── route.ts          # GET /api/properties/[id]
    ├── auth/
    │   ├── login/route.ts
    │   └── register/route.ts
    └── bookings/
        └── route.ts
```

### 12.3 Server Components for Data Fetching
```tsx
// app/property/[id]/page.tsx — NO useEffect needed
export default async function PropertyPage({ params }: { params: { id: string } }) {
  const property = await fetchProperty(params.id);  // runs on server
  return <PropertyDetail property={property} />;
}
```

### 12.4 Search Page with URL State
The current `search.html` reads filters from URL params with vanilla JS. In Next.js:
```tsx
// app/search/page.tsx
export default function SearchPage({ searchParams }: { searchParams: { location?: string; minPrice?: string; maxPrice?: string } }) {
  // searchParams come from the URL — shareable links work automatically
  const properties = await searchProperties(searchParams);
  return <SearchResults properties={properties} filters={searchParams} />;
}
```

---

## 13. Page-by-Page Migration Guide

### Priority 1 — Core User Journey
These pages form the primary conversion funnel and should be migrated first.

#### `index.html` → `app/page.tsx`
- Extract `<header>` → `components/layout/Navbar.tsx`
- Extract `<footer>` → `components/layout/Footer.tsx`
- Extract property cards → `components/property/PropertyCard.tsx`
- Extract search bar → `components/search/SearchBar.tsx`
- Extract category chips → `components/search/CategoryChips.tsx`
- Extract Leaflet map → `components/property/PropertyMap.tsx` (dynamic import, client component)
- Effort: **Large** (most complex page, but establishes all shared components)

#### `details.html` → `app/property/[id]/page.tsx`
- Server component — fetches property by ID
- Extract photo gallery → `components/property/PhotoGallery.tsx`
- Extract booking panel → `components/property/BookingForm.tsx`
- Effort: **Medium**

#### `search.html` → `app/search/page.tsx`
- SSR with URL searchParams
- Reuses `PropertyCard`, `PropertyMap`, `SearchBar` from index migration
- Extract filter panel → `components/search/FilterPanel.tsx`
- Effort: **Medium** (mostly reusing components built for index)

#### `login.html` → `app/auth/login/page.tsx`
- Extract `LoginForm`, `RegisterForm`, `SocialLoginButtons`
- Already cleaned up (no rf-magnetic bug, social buttons exist)
- Effort: **Small**

#### `add.html` → `app/host/new/page.tsx`
- Most complex form — multi-step wizard
- Each step becomes a component
- Uses React Hook Form for validation
- Effort: **Large**

---

### Priority 2 — User Account Pages

#### `account-settings.html` → `app/account/settings/page.tsx`
- 5 panels → 5 sub-components
- Replace localStorage toggle fix (`!important` hack) with React controlled `<input type="checkbox">`
- Zustand for settings state
- Effort: **Medium**

#### `favourite.html` → `app/account/favourites/page.tsx`
- Reads from Zustand favourites store
- Reuses `PropertyCard` component
- Effort: **Small**

#### `myown.html` → `app/account/listings/page.tsx`
- Fetches user's listings from API
- Reuses `PropertyCard` with edit/delete actions
- Effort: **Small**

#### `edit.html` → `app/host/edit/[id]/page.tsx`
- Reuses `AddListingWizard` components with pre-populated data
- Effort: **Small** (reuses add.html work)

---

### Priority 3 — Help Center (8 pages → 1 component)

#### `help.html` + 8 articles → `app/help/` (dynamic route)
```
content/help/booking-a-stay.mdx      → /help/booking-a-stay
content/help/paying-for-your-stay.mdx → /help/paying-for-your-stay
...etc
```
All 8 article pages use the same `HelpArticleLayout` component with different content. This is the highest ROI migration in the entire project — **8 files become 1**.

Effort: **Small per article** once the layout component is built.

---

### Priority 4 — Company/Info Pages (10 pages)

These pages have minimal interactivity. They are nearly 1:1 HTML-to-JSX conversions with shared layout applied automatically.

- `contactus.html`, `careers.html`, `newsroom.html`, `investors.html`, `community-forum.html`, `disaster-relief.html`, `disability-support.html`, `new-features.html`, `anti-discrimination.html`, `combating-discrimination.html`

Effort: **Very Small each** — mostly copy HTML → JSX (change `class` → `className`, fix self-closing tags).

---

### Priority 5 — Host Wizard

#### `rentify-your-home.html` → `app/host/page.tsx`
The most visually complex page. Already well-structured with the slide system.
- Each slide → `components/home-wizard/slides/SlideN.tsx`
- Background animations → `components/home-wizard/SlideBackground.tsx`
- Theme system → `lib/wizard-themes.ts`
- Music → `lib/useAmbientMusic.ts` hook
- Luma 3D → dynamic import with `next/dynamic({ ssr: false })`

Effort: **Large** — but it's largely a direct translation since the vanilla JS is already component-like.

---

## 14. Effort Estimates

### Scale
- **XS** = < 2 hours
- **S** = half day
- **M** = 1-2 days
- **L** = 3-5 days
- **XL** = 1-2 weeks

| Task | Size | Notes |
|------|------|-------|
| Project setup (Next.js, Tailwind, TS config) | XS | |
| i18n setup (next-intl + convert translations.js) | S | Mechanical conversion |
| Shared Navbar component | M | Complex — auth state, dropdown, language |
| Shared Footer component | XS | Simple |
| effects.js → hooks migration | M | |
| `index.html` → home page | XL | Most complex, creates all shared components |
| `search.html` | M | Reuses index components |
| `details.html` | M | |
| `login.html` | S | Already clean |
| `add.html` wizard | XL | Complex multi-step form |
| `edit.html` | S | Reuses add.html |
| `account-settings.html` | M | |
| `favourite.html` | S | |
| `myown.html` | S | |
| Help center (1 layout + 8 articles) | M | |
| 10 info/company pages | S each (= M total) | Nearly 1:1 HTML→JSX |
| `rentify-your-home.html` wizard | L | |
| Zustand stores | S | |
| API routes scaffolding | M | |
| Testing & QA | L | |

**Total Estimated Effort: 8–12 weeks** for a team of 2 frontend developers.

---

## 15. Risks & Mitigations

| Risk | Likelihood | Impact | Mitigation |
|------|-----------|--------|------------|
| Leaflet.js SSR issues (uses `window`) | High | Medium | Use `next/dynamic` with `ssr: false` for the map component |
| Luma AI / Three.js SSR issues | High | Medium | Same — dynamic import with `ssr: false` |
| Web Audio API (wizard music) on SSR | High | Low | Only runs client-side, wrap in `useEffect` |
| Translation FOUC during migration | Medium | Medium | Migrate to `next-intl` early — it prevents FOUC |
| Tailwind class purging removes styles | Medium | Medium | Ensure `content` glob in config covers all component paths |
| localStorage → Zustand data loss | Low | High | Zustand persist middleware uses the same keys (`rentify_favorites`, etc.) — no data loss |
| Import map for `@lumaai/luma-web` | High | Medium | Use npm package instead of dynamic importmap — `npm install @lumaai/luma-web` |
| SEO regression during migration | Medium | High | Deploy with SSR/SSG before decommissioning old HTML pages |

---

## 16. Migration Phases (Roadmap)

### Phase 1 — Foundation (Week 1–2)
- [ ] Initialize Next.js 14 project with TypeScript
- [ ] Install and configure Tailwind CSS (npm, same colors/fonts as current)
- [ ] Set up `next-intl` and convert `translations.js` to JSON
- [ ] Create `Navbar` and `Footer` components
- [ ] Create `PageWrapper` with Framer Motion
- [ ] Migrate `effects.js` to custom hooks
- [ ] Set up Zustand stores (favourites, settings, auth)
- [ ] Create base `Button`, `Badge`, `Modal`, `Toast` UI components

### Phase 2 — Core Pages (Week 3–5)
- [ ] `index.html` → home page (creates all shared components)
- [ ] `login.html` → auth pages
- [ ] `search.html` → search page
- [ ] `details.html` → property detail page
- [ ] `add.html` → host new listing wizard
- [ ] `favourite.html` → favourites page
- [ ] `account-settings.html` → settings page

### Phase 3 — Help Center & Info Pages (Week 6–7)
- [ ] `help.html` + 8 articles → dynamic help route
- [ ] All 10 company/info pages (mostly HTML → JSX conversion)
- [ ] `myown.html` + `edit.html`

### Phase 4 — Host Wizard (Week 8)
- [ ] `rentify-your-home.html` → interactive wizard page

### Phase 5 — API Integration & Polish (Week 9–12)
- [ ] Connect all pages to real API endpoints
- [ ] NextAuth.js integration
- [ ] Performance audit (Lighthouse)
- [ ] SEO meta tags via `generateMetadata()`
- [ ] Final QA and deploy

---

## 17. Technical Decisions Summary

| Decision | Choice | Reason |
|----------|--------|--------|
| Framework | Next.js 14 (App Router) | SSR for SEO, file-based routing, API routes |
| Language | TypeScript | Type safety for property/user data models |
| Styling | Tailwind CSS (npm, not CDN) | Same classes, 95% smaller bundle |
| State | Zustand | Lightweight, localStorage persist, no boilerplate |
| i18n | next-intl | No FOUC, typed, works with App Router |
| Animations | Framer Motion + custom hooks | Replaces effects.js cleanly |
| Forms | React Hook Form | Replaces vanilla form validation in add/edit/login |
| Map | Leaflet (dynamic import) | Same library, SSR-safe wrapper |
| 3D/Luma | npm package (dynamic import) | Avoids importmap injection hack |
| Help content | MDX files | Static generation, easy to edit |
| Auth | NextAuth.js | Battle-tested, supports Google/Facebook OAuth |
| Icons | Material Symbols (next/font) | Same icons, zero layout shift |

---

## Appendix A — npm package.json

```json
{
  "dependencies": {
    "next": "^14.2.0",
    "react": "^18.3.0",
    "react-dom": "^18.3.0",
    "next-intl": "^3.15.0",
    "framer-motion": "^11.0.0",
    "zustand": "^4.5.0",
    "next-auth": "^4.24.0",
    "react-hook-form": "^7.52.0",
    "leaflet": "^1.9.4",
    "react-leaflet": "^4.2.1",
    "@lumaai/luma-web": "^0.2.1",
    "three": "^0.168.0"
  },
  "devDependencies": {
    "typescript": "^5.5.0",
    "@types/react": "^18.3.0",
    "@types/leaflet": "^1.9.0",
    "tailwindcss": "^3.4.0",
    "postcss": "^8.4.0",
    "autoprefixer": "^10.4.0"
  }
}
```

---

## Appendix B — Key Metrics Comparison

| Metric | Current (HTML) | After Next.js |
|--------|---------------|---------------|
| CSS bundle (Tailwind) | ~350kb (CDN, unoptimized) | ~10-15kb (purged) |
| JS on initial load | ~0kb (no framework) | ~90kb (React + Next runtime) |
| Page navigation | Full reload (~300-800ms) | Instant client-side (~50ms) |
| Code duplication | Nav/Footer in 29 files | 1 component each |
| SEO (property pages) | Not indexed | Server-rendered HTML |
| Translation system | DOM-walking (FOUC possible) | Server-rendered, no FOUC |
| Type safety | None | Full TypeScript |
| Hot reload in dev | None (manual refresh) | Instant HMR |

---

*End of Document — Rentify React/Next.js Migration Study*
