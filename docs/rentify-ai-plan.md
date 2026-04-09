# Rentify AI Implementation Plan

Based on "ai ideas (1).docx" — mapped to the existing Rentify project.

---

## Core Concept

Turn Rentify into a **"Trust Layer"** — a neutral digital referee solving 5 key problems
found in Airbnb/Booking.com complaints: misleading photos, hidden fees, refund delays,
no safety ratings, and slow host communication.

---

## The 5 Core AI Systems

### 1. AI Property Verification
**Problem:** Misleading photos, stolen images, hidden defects.

**How to add to Rentify:**
- In `add.html` listing form — when a host uploads photos, send them to **Google Vision API**
  (`LABEL_DETECTION` + `IMAGE_PROPERTIES`) to detect over-filtered/fake images
- Add **reverse image search** to catch stolen photos (Google Vision `WEB_DETECTION`)
- `myown.html` already has a mock "AI Model Scanning" UI — wire it up to this API

---

### 2. Transparent Pricing Engine
**Problem:** Hidden fees revealed only at checkout.

**How to add to Rentify:**
- In `details.html` and checkout page — show **total price upfront** (rent + tax + service fee)
  from the very first view, no surprises
- Add a **price drop alert** system: when a listing price drops after a user favorites it,
  send a notification (the `favourite.html` page is already built)

---

### 3. Instant Refund & Digital Arbitration
**Problem:** Financial delays and disputes.

**How to add to Rentify:**
- Integrate **Stripe Connect** with Manual Capture (Escrow model): money is held until
  the tenant confirms check-in and property matches description
- Add an AI dispute agent (GPT-4 via OpenAI API) that reviews photos + messages
  and issues a refund decision automatically

---

### 4. Safety & Health Score
**Problem:** No health/safety ratings (mold, fire alarms, etc.).

**How to add to Rentify:**
- Add a **Safety Score** field to the property model in FastAPI
- When a listing is submitted, run Google Vision on photos to detect visible issues
- Show a dynamic safety badge on `details.html` and `search.html`

---

### 5. Smart Communication Hub
**Problem:** Hosts ignoring messages.

**How to add to Rentify:**
- Replace the current **rule-based chatbot** in `search.html` with a real LLM using
  **LangChain + RAG** (load property data into ChromaDB, answer based on actual listings)
- Add a **response time badge** on host profiles
- Auto-suspend listings if host response time exceeds a set threshold

---

## Bonus Features

| Feature | What to Build | Where in Project |
|---|---|---|
| Lifestyle-based search | LLM interprets "I need a quiet place to work" → filters listings | `search.html` search bar |
| AI listing descriptions | Send property specs to OpenAI → generate Arabic/English description | `add.html` form |
| 3D Virtual Tours | Host records video with Scaniverse → Luma AI API → embed with GaussianSplats3D (Three.js) | `details.html` |
| Polygon map search | Add PostGIS to PostgreSQL + draw-on-map in Leaflet | `search.html` map (Leaflet already installed) |
| Fair price estimator | Train scikit-learn regression on Amman rental data | New FastAPI endpoint |
| Document fraud detection | Cloudmersive Fraud Detection API for ID/contract uploads | `add.html` / host verification |

---

## What's Already Built (Good Foundation)

| Already Built | Status |
|---|---|
| FastAPI + PostgreSQL backend | Ready for new AI endpoints |
| Leaflet.js map | Ready for PostGIS polygon search |
| Rule-based chatbot in search.html | Replace with LangChain RAG |
| Mock "AI Model Scanning" UI in myown.html | Wire up to Google Vision API |
| Favorites system | Add price drop alerts |
| Arabic/English i18n system | AI descriptions can output bilingual text |

---

## Recommended Implementation Order

1. **AI listing descriptions** — OpenAI API in `add.html` — easiest, high visual impact
2. **Smart chatbot** — LangChain RAG replacing keyword bot in `search.html` — biggest UX upgrade
3. **Image verification** — Google Vision in `add.html` upload — builds trust
4. **Stripe Escrow** — payment protection — biggest trust differentiator
5. **3D Virtual Tours** — Luma AI + Three.js in `details.html` — most impressive feature

---

## APIs & Tools Reference

| Purpose | Tool/API |
|---|---|
| Image analysis & fraud detection | Google Vision API |
| AI text generation & chatbot | OpenAI API (GPT-4) |
| RAG chatbot with property data | LangChain + ChromaDB |
| Payment escrow | Stripe Connect (Manual Capture) |
| Document fraud detection | Cloudmersive Fraud Detection API |
| 3D scene generation from video | Luma AI Interactive Scenes API |
| 3D rendering in browser | GaussianSplats3D (Three.js) |
| Geographic polygon search | PostgreSQL + PostGIS |
| Price prediction model | scikit-learn (Regression) |
| Instant search with filters | Algolia |
| Mobile app (future) | Flutter |
