"use client";

import { Suspense, useState, useMemo, useRef, useEffect } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import PropertyCard from "@/components/PropertyCard";
import { STATIC_PROPERTIES } from "@/lib/properties";
import { useAppStore } from "@/store/useAppStore";
import CityHero from "@/components/CityHero";

const CITIES = ["Amman", "Irbid", "Zarqa", "Aqaba", "Madaba", "Salt", "Dead Sea", "Ajloun", "Balqa", "Jerash"];
const CITIES_AR: Record<string, string> = { Amman:"عمان", Irbid:"إربد", Zarqa:"الزرقاء", Aqaba:"العقبة", Madaba:"مادبا", Salt:"السلط", "Dead Sea":"البحر الميت", Ajloun:"عجلون", Balqa:"البلقاء", Jerash:"جرش" };
const TYPES  = ["Apartment", "House", "Chalet", "Studio", "Farm", "Villa", "Compound"];
const TYPES_AR: Record<string, string> = { Apartment:"شقة", House:"منزل", Chalet:"شاليه", Studio:"ستوديو", Farm:"مزرعة", Villa:"فيلا", Compound:"كمبوند" };

/* ─── Suggested prompts ─────────────────────────────────────────── */
const SUGGESTIONS_EN = [
  "Quiet apartment in Amman under 500 JD",
  "Villa with pool in Abdoun",
  "Studio near Rainbow Street",
  "Farm in Ajloun for the weekend",
  "3 bedroom house in Irbid",
];
const SUGGESTIONS_AR = [
  "شقة هادئة في عمان بأقل من 500 دينار",
  "فيلا مع مسبح في عبدون",
  "ستوديو بالقرب من شارع الرينبو",
  "مزرعة في عجلون لعطلة نهاية الأسبوع",
  "منزل 3 غرف في إربد",
];

/* ─── Parse natural language into filter state ──────────────────── */
function parseMessage(msg: string): {
  city?: string; type?: string; minPrice?: string;
  maxPrice?: string; minBeds?: number; minBaths?: number; query?: string;
} {
  const lower = msg.toLowerCase();
  const out: ReturnType<typeof parseMessage> = {};

  // City (English + Arabic)
  const cityAliases: Record<string, string> = {
    amman:"Amman", عمان:"Amman",
    irbid:"Irbid", إربد:"Irbid",
    zarqa:"Zarqa", الزرقاء:"Zarqa",
    aqaba:"Aqaba", العقبة:"Aqaba",
    madaba:"Madaba", مادبا:"Madaba",
    salt:"Salt", السلط:"Salt",
  };
  for (const [alias, city] of Object.entries(cityAliases)) {
    if (lower.includes(alias)) { out.city = city; break; }
  }
  // Handle common area keywords
  if (!out.city) {
    if (lower.includes("abdoun") || lower.includes("عبدون") || lower.includes("sweifieh") || lower.includes("الصويفية") || lower.includes("rainbow") || lower.includes("الرينبو") || lower.includes("shmeisani") || lower.includes("شميساني") || lower.includes("dabouq") || lower.includes("دابوق") || lower.includes("khalda") || lower.includes("خلدا")) {
      out.city = "Amman";
      out.query = lower.match(/abdoun|عبدون|sweifieh|الصويفية|rainbow|الرينبو|shmeisani|شميساني|dabouq|دابوق|khalda|خلدا/)?.[0] ?? "";
    }
  }

  // Type (English + Arabic)
  const typeMap: Record<string, string> = {
    apartment:"Apartment", flat:"Apartment", شقة:"Apartment",
    villa:"Villa", فيلا:"Villa",
    house:"House", home:"House", منزل:"House", بيت:"House",
    chalet:"Chalet", شاليه:"Chalet",
    studio:"Studio", ستوديو:"Studio",
    farm:"Farm", مزرعة:"Farm",
    compound:"Compound", كمبوند:"Compound",
  };
  for (const [kw, val] of Object.entries(typeMap)) {
    if (lower.includes(kw)) { out.type = val; break; }
  }

  // Beds (English + Arabic)
  const bedMatch = lower.match(/(\d+)\s*(?:bed|bedroom|br|غرف|غرفة)/);
  if (bedMatch) out.minBeds = parseInt(bedMatch[1]);

  // Baths (English + Arabic)
  const bathMatch = lower.match(/(\d+)\s*(?:bath|bathroom|حمام)/);
  if (bathMatch) out.minBaths = parseInt(bathMatch[1]);

  // Max price (English + Arabic)
  const maxMatch = lower.match(/(?:under|below|max|budget|less than|cheaper than|up to|أقل من|بأقل|تحت|بحد أقصى)\s*(?:jod|jd|د\.أ|دينار)?\s*(\d+)/);
  if (maxMatch) out.maxPrice = maxMatch[1];

  // Min price (English + Arabic)
  const minMatch = lower.match(/(?:over|above|min|at least|more than|starting from|أكثر من|فوق|بحد أدنى)\s*(?:jod|jd|د\.أ|دينار)?\s*(\d+)/);
  if (minMatch) out.minPrice = minMatch[1];

  return out;
}

/* ─── Build a friendly bot reply based on parse result + matches ─ */
function buildReply(
  parsed: ReturnType<typeof parseMessage>,
  count: number,
  lang: "en" | "ar"
): string {
  if (lang === "ar") {
    const parts: string[] = [];
    if (parsed.type)     parts.push(TYPES_AR[parsed.type] || parsed.type);
    if (parsed.city)     parts.push(`في ${CITIES_AR[parsed.city] || parsed.city}`);
    if (parsed.minBeds)  parts.push(`بغرف نوم لا تقل عن ${parsed.minBeds}`);
    if (parsed.maxPrice) parts.push(`بأقل من ${parsed.maxPrice} د.أ`);
    if (parsed.minPrice) parts.push(`بأكثر من ${parsed.minPrice} د.أ`);
    const summary = parts.length ? `بحثت عن ${parts.join("، ")}. ` : "";
    if (count === 0) return `${summary}للأسف لم أجد أي عقارات مطابقة الآن. جرّب توسيع بحثك — قلّل الفلاتر! 🏠`;
    if (count === 1) return `${summary}وجدت **عقاراً واحداً** يناسبك تماماً — اطّلع عليه أدناه! ✨`;
    return `${summary}وجدت **${count} عقاراً** لك! مرّر للأسفل لاستعراضها. 🎉`;
  }
  const parts: string[] = [];
  if (parsed.type)     parts.push(parsed.type.toLowerCase() + "s");
  if (parsed.city)     parts.push(`in ${parsed.city}`);
  if (parsed.minBeds)  parts.push(`with at least ${parsed.minBeds} bedroom${parsed.minBeds > 1 ? "s" : ""}`);
  if (parsed.maxPrice) parts.push(`under ${parsed.maxPrice} JD`);
  if (parsed.minPrice) parts.push(`above ${parsed.minPrice} JD`);
  const summary = parts.length ? `I searched for ${parts.join(", ")}. ` : "";
  if (count === 0) return `${summary}Unfortunately I couldn't find any matching properties right now. Try broadening your search — fewer filters usually helps! 🏠`;
  if (count === 1) return `${summary}I found **1 property** that matches perfectly — check it out below! ✨`;
  return `${summary}Found **${count} properties** for you! Scroll down to explore them. 🎉`;
}

/* ─── Message type ───────────────────────────────────────────────── */
type Msg = { role: "user" | "bot" | "system"; text: string };

/* ══════════════════════════════════════════════════════════════════ */
export default function SearchPage() {
  return (
    <Suspense>
      <SearchPageInner />
    </Suspense>
  );
}

function SearchPageInner() {
  const { lang } = useAppStore();
  const t = (en: string, ar: string) => (lang === "ar" ? ar : en);
  const searchParams = useSearchParams();

  /* Search filters – initialise from URL query params */
  const [query,        setQuery]        = useState(() => searchParams.get("q") ?? "");
  const [selectedCity, setSelectedCity] = useState(() => searchParams.get("city") ?? "");
  const [selectedType, setSelectedType] = useState(() => searchParams.get("type") ?? "");
  const [minPrice,     setMinPrice]     = useState("");
  const [maxPrice,     setMaxPrice]     = useState("");
  const [minBeds,      setMinBeds]      = useState(0);
  const [minBaths,     setMinBaths]     = useState(0);
  const [sortBy,       setSortBy]       = useState("recommended");
  const [filtersOpen,  setFiltersOpen]  = useState(false);

  /* Chatbot */
  const botWelcome = (l: "en" | "ar") => l === "ar"
    ? "أهلاً! 👋 أخبرني عن العقار الذي تبحث عنه وسأجده لك. يمكنك أن تقول:\n\n*\"شقة هادئة في عمان بأقل من 400 دينار\"*"
    : "Hi! 👋 Tell me what kind of property you're looking for and I'll find it for you. You can say something like:\n\n*\"Cozy apartment in Amman under 400 JD\"*";
  const [chatOpen,   setChatOpen]   = useState(false);
  const [messages,   setMessages]   = useState<Msg[]>([
    { role: "bot", text: botWelcome(lang) },
  ]);

  // Reset welcome message when lang changes
  useEffect(() => {
    setMessages([{ role: "bot", text: botWelcome(lang) }]);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [lang]);
  const [chatInput,  setChatInput]  = useState("");
  const [thinking,   setThinking]   = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, thinking]);

  /* Filtered properties */
  const filtered = useMemo(() => {
    let results = [...STATIC_PROPERTIES];
    if (query)        results = results.filter(p => p.title.toLowerCase().includes(query.toLowerCase()) || p.location.toLowerCase().includes(query.toLowerCase()) || p.titleAr?.includes(query) || p.locationAr?.includes(query));
    if (selectedCity) results = results.filter(p => p.location.toLowerCase().includes(selectedCity.toLowerCase()));
    if (selectedType) results = results.filter(p => p.type === selectedType);
    if (minPrice)     results = results.filter(p => p.priceNum >= Number(minPrice));
    if (maxPrice)     results = results.filter(p => p.priceNum <= Number(maxPrice));
    if (minBeds > 0)  results = results.filter(p => p.beds >= minBeds);
    if (minBaths > 0) results = results.filter(p => p.baths >= minBaths);
    if (sortBy === "price-asc")  results.sort((a, b) => a.priceNum - b.priceNum);
    if (sortBy === "price-desc") results.sort((a, b) => b.priceNum - a.priceNum);
    if (sortBy === "rating")     results.sort((a, b) => (b.rating ?? 0) - (a.rating ?? 0));
    return results;
  }, [query, selectedCity, selectedType, minPrice, maxPrice, minBeds, minBaths, sortBy]);

  const clearFilters = () => {
    setQuery(""); setSelectedCity(""); setSelectedType("");
    setMinPrice(""); setMaxPrice(""); setMinBeds(0); setMinBaths(0);
    setSortBy("recommended");
  };

  /* ── Handle chatbot send ──────────────────────────────────────── */
  const handleSend = (text?: string) => {
    const msg = (text ?? chatInput).trim();
    if (!msg || thinking) return;
    setChatInput("");
    setMessages(m => [...m, { role: "user", text: msg }]);
    setThinking(true);

    setTimeout(() => {
      const parsed = parseMessage(msg);

      // Apply to filters
      if (parsed.city)     setSelectedCity(parsed.city);
      if (parsed.type)     setSelectedType(parsed.type);
      if (parsed.minPrice) setMinPrice(parsed.minPrice);
      if (parsed.maxPrice) setMaxPrice(parsed.maxPrice);
      if (parsed.minBeds)  setMinBeds(parsed.minBeds);
      if (parsed.minBaths) setMinBaths(parsed.minBaths);
      if (parsed.query)    setQuery(parsed.query);

      // Count matches after applying
      let matches = [...STATIC_PROPERTIES];
      if (parsed.city)     matches = matches.filter(p => p.location.toLowerCase().includes(parsed.city!.toLowerCase()));
      if (parsed.type)     matches = matches.filter(p => p.type === parsed.type);
      if (parsed.minPrice) matches = matches.filter(p => p.priceNum >= Number(parsed.minPrice));
      if (parsed.maxPrice) matches = matches.filter(p => p.priceNum <= Number(parsed.maxPrice));
      if (parsed.minBeds)  matches = matches.filter(p => p.beds >= parsed.minBeds!);

      const reply = buildReply(parsed, matches.length, lang);
      setThinking(false);
      setMessages(m => [...m, { role: "bot", text: reply }]);
    }, 1100);
  };

  /* ── Render bold markers in bot messages ─────────────────────── */
  const renderText = (text: string) =>
    text.split(/(\*\*[^*]+\*\*)/).map((chunk, i) =>
      chunk.startsWith("**") && chunk.endsWith("**")
        ? <strong key={i}>{chunk.slice(2, -2)}</strong>
        : chunk.split("\n").map((line, j) => <span key={j}>{line}{j < chunk.split("\n").length - 1 && <br />}</span>)
    );

  return (
    <div className="min-h-screen flex flex-col bg-[#fcf9f8]">
      <Navbar searchBar={false} />

      {/* City hero section */}
      {selectedCity && (
        <CityHero cityName={selectedCity} lang={lang} propertyCount={filtered.length} />
      )}

      <main className="max-w-7xl mx-auto px-4 md:px-8 lg:px-12 py-8 flex-1 w-full">

        {/* Header (hide if city hero is showing) */}
        {!selectedCity && (
          <div className="mb-6">
            <h1 className="text-3xl font-extrabold tracking-tight" style={{ fontFamily: "var(--font-headline)" }}>
              {t("Search Properties", "البحث عن عقارات")}
            </h1>
            <p className="text-zinc-500 mt-1">{t("Over 1,000 places in Jordan", "أكثر من 1000 مكان في الأردن")}</p>
          </div>
        )}

        {/* ── AI Chatbot button ────────────────────────────────── */}
        <div className="mb-5">
          <button
            onClick={() => setChatOpen(true)}
            className="ai-btn group relative flex items-center gap-3 px-5 py-3.5 rounded-2xl font-semibold text-sm overflow-hidden transition-all hover:scale-[1.02] active:scale-[.98]"
            style={{ fontFamily: "var(--font-headline)" }}
          >
            {/* Animated gradient border */}
            <span className="ai-btn-border" aria-hidden />
            {/* Inner background */}
            <span className="absolute inset-[1.5px] rounded-[14px] bg-[#0a0a14] z-[1]" />
            {/* Content */}
            <span className="relative z-[2] flex items-center gap-3">
              <span className="ai-orb w-8 h-8 rounded-xl flex items-center justify-center text-lg flex-shrink-0"
                style={{ background: "linear-gradient(135deg,#6366f1,#a855f7,#ec4899)" }}>
                ✦
              </span>
              <span className="flex flex-col items-start">
                <span className="text-white text-sm font-bold leading-tight">{t("Try telling the AI what you're looking for", "أخبر الذكاء الاصطناعي عمّا تبحث عنه")}</span>
                <span className="text-purple-300/70 text-xs font-normal">{t("Natural language search · Powered by Rentify AI", "بحث بالغة الطبيعية · مدعوم من Rentify AI")}</span>
              </span>
              <span className="ms-2 text-purple-300/60 group-hover:text-purple-300 transition-colors text-lg">→</span>
            </span>
          </button>
        </div>

        {/* Search + filter bar */}
        <div className="flex flex-col md:flex-row gap-3 mb-6">
          <div className="flex-1 flex items-center border border-zinc-300 rounded-xl px-4 py-3 bg-white focus-within:border-[#ba0036] transition-colors">
            <span className="material-symbols-outlined text-zinc-400 me-2">search</span>
            <input type="text" value={query} onChange={e => setQuery(e.target.value)}
              placeholder={t("Search by location or title...", "ابحث بالموقع أو الاسم...")}
              className="flex-1 outline-none bg-transparent text-sm" />
          </div>
          <select value={selectedCity} onChange={e => setSelectedCity(e.target.value)}
            className="border border-zinc-300 rounded-xl px-4 py-3 bg-white text-sm outline-none focus:border-[#ba0036] transition-colors">
            <option value="">{t("Any city", "أي مدينة")}</option>
            {CITIES.map(c => <option key={c} value={c}>{lang === "ar" ? CITIES_AR[c] : c}</option>)}
          </select>
          <select value={selectedType} onChange={e => setSelectedType(e.target.value)}
            className="border border-zinc-300 rounded-xl px-4 py-3 bg-white text-sm outline-none focus:border-[#ba0036] transition-colors">
            <option value="">{t("Any type", "أي نوع")}</option>
            {TYPES.map(tp => <option key={tp} value={tp}>{lang === "ar" ? TYPES_AR[tp] : tp}</option>)}
          </select>
          <button onClick={() => setFiltersOpen(!filtersOpen)}
            className="flex items-center gap-2 border border-zinc-300 rounded-xl px-4 py-3 hover:border-zinc-500 bg-white transition-colors font-semibold text-sm"
            style={{ fontFamily: "var(--font-headline)" }}>
            <span className="material-symbols-outlined text-base">tune</span>
            {t("More Filters", "مزيد من الفلاتر")}
          </button>
        </div>

        {/* Expandable filters */}
        {filtersOpen && (
          <div className="bg-white border border-zinc-200 rounded-2xl p-6 mb-6 grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-6">
            <div>
              <label className="text-xs font-semibold text-zinc-500 uppercase mb-2 block">{t("Min Price (JOD)", "أدنى سعر (د.أ)")}</label>
              <input type="number" value={minPrice} onChange={e => setMinPrice(e.target.value)} placeholder="0" className="w-full border border-zinc-300 rounded-xl px-3 py-2 text-sm outline-none focus:border-[#ba0036]" />
            </div>
            <div>
              <label className="text-xs font-semibold text-zinc-500 uppercase mb-2 block">{t("Max Price (JOD)", "أعلى سعر (د.أ)")}</label>
              <input type="number" value={maxPrice} onChange={e => setMaxPrice(e.target.value)} placeholder={t("Any", "الكل")} className="w-full border border-zinc-300 rounded-xl px-3 py-2 text-sm outline-none focus:border-[#ba0036]" />
            </div>
            <div>
              <label className="text-xs font-semibold text-zinc-500 uppercase mb-2 block">{t("Min Bedrooms", "أدنى غرف نوم")}</label>
              <div className="flex items-center gap-3">
                <button onClick={() => setMinBeds(Math.max(0, minBeds - 1))} className="w-8 h-8 rounded-full border border-zinc-300 flex items-center justify-center hover:border-zinc-500 text-lg">-</button>
                <span className="font-semibold text-sm w-6 text-center">{minBeds}</span>
                <button onClick={() => setMinBeds(minBeds + 1)} className="w-8 h-8 rounded-full border border-zinc-300 flex items-center justify-center hover:border-zinc-500 text-lg">+</button>
              </div>
            </div>
            <div>
              <label className="text-xs font-semibold text-zinc-500 uppercase mb-2 block">{t("Min Bathrooms", "أدنى حمامات")}</label>
              <div className="flex items-center gap-3">
                <button onClick={() => setMinBaths(Math.max(0, minBaths - 1))} className="w-8 h-8 rounded-full border border-zinc-300 flex items-center justify-center hover:border-zinc-500 text-lg">-</button>
                <span className="font-semibold text-sm w-6 text-center">{minBaths}</span>
                <button onClick={() => setMinBaths(minBaths + 1)} className="w-8 h-8 rounded-full border border-zinc-300 flex items-center justify-center hover:border-zinc-500 text-lg">+</button>
              </div>
            </div>
          </div>
        )}

        {/* Sort + count */}
        <div className="flex items-center justify-between mb-6 flex-wrap gap-3">
          <p className="text-sm text-zinc-500">
            <span className="font-bold text-zinc-900">{filtered.length}</span> {t("properties found", "عقار متاح")}
          </p>
          <div className="flex items-center gap-2">
            <span className="text-sm text-zinc-500">{t("Sort by:", "ترتيب حسب:")}</span>
            <select value={sortBy} onChange={e => setSortBy(e.target.value)} className="border border-zinc-300 rounded-xl px-3 py-2 text-sm outline-none focus:border-[#ba0036] bg-white">
              <option value="recommended">{t("Recommended", "موصى به")}</option>
              <option value="price-asc">{t("Price: Low to High", "السعر: الأقل أولاً")}</option>
              <option value="price-desc">{t("Price: High to Low", "السعر: الأعلى أولاً")}</option>
              <option value="rating">{t("Top Rated", "الأعلى تقييماً")}</option>
            </select>
            {(query || selectedCity || selectedType || minPrice || maxPrice || minBeds > 0 || minBaths > 0) && (
              <button onClick={clearFilters} className="text-sm text-[#ba0036] hover:underline font-semibold">{t("Clear all", "مسح الكل")}</button>
            )}
          </div>
        </div>

        {/* Grid */}
        {filtered.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-24 gap-5 text-center">
            <span className="material-symbols-outlined text-6xl text-zinc-200" style={{ fontVariationSettings: "'FILL' 1" }}>add_home</span>
            <div>
              <p className="font-bold text-xl text-zinc-600 mb-1" style={{ fontFamily: "var(--font-headline)" }}>
                {selectedCity
                  ? t(`No stays in ${selectedCity} yet`, `لا توجد إقامات في ${selectedCity} بعد`)
                  : t("No properties match your search", "لا توجد نتائج")}
              </p>
              <p className="text-sm text-zinc-400">
                {selectedCity
                  ? t(`Be the first to list your property in ${selectedCity}`, `كن أول من يعرض عقاره في ${selectedCity}`)
                  : t("Try adjusting your filters", "حاول تعديل الفلاتر")}
              </p>
            </div>
            <div className="flex items-center gap-3 mt-2">
              {selectedCity && (
                <a
                  href="/add"
                  className="bg-[#ba0036] text-white text-sm font-bold px-6 py-3 rounded-xl hover:bg-[#920029] transition-colors"
                  style={{ fontFamily: "var(--font-headline)" }}
                >
                  {t("List your property", "أعلن عقارك")}
                </a>
              )}
              <button onClick={clearFilters} className="text-sm text-zinc-500 hover:text-zinc-900 underline underline-offset-2">{t("Clear filters", "مسح الفلاتر")}</button>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 2xl:grid-cols-6 gap-x-6 gap-y-10">
            {filtered.map(p => <PropertyCard key={p.id} property={p} />)}
          </div>
        )}
      </main>

      <Footer />

      {/* ══ CHATBOT OVERLAY ════════════════════════════════════════ */}
      {chatOpen && (
        <div className="fixed inset-0 z-[200] flex items-end justify-end p-4 sm:p-6" style={{ background: "rgba(0,0,0,.45)", backdropFilter: "blur(6px)", animation: "chatOverlayIn .22s ease both" }}>
          {/* Backdrop click to close */}
          <div className="absolute inset-0" onClick={() => setChatOpen(false)} />

          {/* Chat panel */}
          <div
            className="relative z-10 w-full max-w-[420px] flex flex-col rounded-3xl overflow-hidden"
            style={{ height: "min(640px, 90vh)", background: "#0d0d1a", border: "1px solid rgba(139,92,246,.25)", boxShadow: "0 32px 80px rgba(0,0,0,.6), 0 0 0 1px rgba(139,92,246,.1)", animation: "chatPanelIn .32s cubic-bezier(.22,1,.36,1) both" }}
          >
            {/* Header */}
            <div className="flex items-center gap-3 px-5 py-4 flex-shrink-0" style={{ background: "linear-gradient(135deg,rgba(99,102,241,.15),rgba(168,85,247,.1))", borderBottom: "1px solid rgba(255,255,255,.07)" }}>
              <div className="w-9 h-9 rounded-xl flex items-center justify-center text-lg flex-shrink-0" style={{ background: "linear-gradient(135deg,#6366f1,#a855f7,#ec4899)" }}>✦</div>
              <div className="flex-1 min-w-0">
                <p className="text-white font-bold text-sm leading-tight" style={{ fontFamily: "var(--font-headline)" }}>Rentify AI</p>
                <p className="text-purple-300/60 text-xs">{t("Natural language property search", "بحث عقاري بالغة الطبيعية")}</p>
              </div>
              <div className="flex items-center gap-1.5 me-2">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" style={{ animation: "pulse 2s infinite" }} />
                <span className="text-emerald-400/70 text-xs">{t("Online", "متصل")}</span>
              </div>
              <button onClick={() => setChatOpen(false)} className="w-8 h-8 rounded-full flex items-center justify-center transition-colors hover:bg-white/10" style={{ color: "rgba(255,255,255,.4)" }}>
                <span className="material-symbols-outlined text-base">close</span>
              </button>
            </div>

            {/* Messages */}
            <div className="flex-1 overflow-y-auto px-4 py-4 flex flex-col gap-3" style={{ scrollbarWidth: "thin", scrollbarColor: "rgba(139,92,246,.3) transparent" }}>
              {messages.map((msg, i) => (
                <div key={i} className={`flex gap-2.5 ${msg.role === "user" ? "flex-row-reverse" : "flex-row"}`}>
                  {msg.role === "bot" && (
                    <div className="w-7 h-7 rounded-lg flex items-center justify-center text-xs flex-shrink-0 mt-0.5" style={{ background: "linear-gradient(135deg,#6366f1,#a855f7)" }}>✦</div>
                  )}
                  <div
                    className="max-w-[80%] px-4 py-3 rounded-2xl text-sm leading-relaxed"
                    style={msg.role === "bot"
                      ? { background: "rgba(99,102,241,.12)", border: "1px solid rgba(99,102,241,.2)", color: "rgba(255,255,255,.85)", borderTopLeftRadius: 6 }
                      : { background: "linear-gradient(135deg,#6366f1,#a855f7)", color: "#fff", borderTopRightRadius: 6 }
                    }
                  >
                    {renderText(msg.text)}
                  </div>
                </div>
              ))}

              {/* Thinking indicator */}
              {thinking && (
                <div className="flex gap-2.5">
                  <div className="w-7 h-7 rounded-lg flex items-center justify-center text-xs flex-shrink-0" style={{ background: "linear-gradient(135deg,#6366f1,#a855f7)" }}>✦</div>
                  <div className="px-4 py-3 rounded-2xl flex items-center gap-1.5" style={{ background: "rgba(99,102,241,.12)", border: "1px solid rgba(99,102,241,.2)", borderTopLeftRadius: 6 }}>
                    {[0,1,2].map(j => (
                      <span key={j} className="w-1.5 h-1.5 rounded-full bg-purple-400" style={{ animation: `typingDot .9s ease ${j * 0.2}s infinite` }} />
                    ))}
                  </div>
                </div>
              )}
              <div ref={messagesEndRef} />
            </div>

            {/* Suggestions */}
            {messages.length <= 1 && (
              <div className="px-4 pb-3 flex gap-2 overflow-x-auto" style={{ scrollbarWidth: "none" }}>
                {(lang === "ar" ? SUGGESTIONS_AR : SUGGESTIONS_EN).map((s, i) => (
                  <button key={i} onClick={() => handleSend(s)}
                    className="flex-shrink-0 text-xs px-3 py-1.5 rounded-full transition-all hover:scale-105"
                    style={{ background: "rgba(99,102,241,.12)", border: "1px solid rgba(99,102,241,.25)", color: "rgba(139,92,246,.9)", whiteSpace: "nowrap" }}>
                    {s}
                  </button>
                ))}
              </div>
            )}

            {/* Input */}
            <div className="px-4 pb-4 flex-shrink-0" style={{ borderTop: "1px solid rgba(255,255,255,.06)" }}>
              <div className="flex items-center gap-2 mt-3 px-4 py-3 rounded-2xl" style={{ background: "rgba(255,255,255,.05)", border: "1px solid rgba(139,92,246,.25)" }}>
                <input
                  type="text"
                  value={chatInput}
                  onChange={e => setChatInput(e.target.value)}
                  onKeyDown={e => { if (e.key === "Enter") handleSend(); }}
                  placeholder={t("Describe your ideal property…", "صِف العقار الذي تبحث عنه…")}
                  className="flex-1 bg-transparent outline-none text-sm"
                  style={{ color: "rgba(255,255,255,.8)" }}
                />
                <button
                  onClick={() => handleSend()}
                  disabled={!chatInput.trim() || thinking}
                  className="w-8 h-8 rounded-xl flex items-center justify-center transition-all disabled:opacity-30 hover:scale-110 active:scale-95 flex-shrink-0"
                  style={{ background: "linear-gradient(135deg,#6366f1,#a855f7)" }}
                >
                  <span className="material-symbols-outlined text-white text-sm">send</span>
                </button>
              </div>
              <p className="text-center text-[10px] mt-2" style={{ color: "rgba(255,255,255,.2)" }}>{t("Filters update automatically as you chat", "تُحدَّث الفلاتر تلقائياً أثناء المحادثة")}</p>
            </div>
          </div>
        </div>
      )}

      {/* Floating AI button when chat is closed */}
      {!chatOpen && (
        <button
          onClick={() => setChatOpen(true)}
          className="fixed bottom-6 end-6 z-[100] w-14 h-14 rounded-2xl flex items-center justify-center text-xl shadow-2xl transition-all hover:scale-110 active:scale-95"
          style={{ background: "linear-gradient(135deg,#6366f1,#a855f7,#ec4899)", boxShadow: "0 8px 32px rgba(139,92,246,.5)", animation: "floatBtn 3s ease-in-out infinite" }}
          title="Rentify AI Search"
        >
          ✦
        </button>
      )}

      {/* ── Styles ──────────────────────────────────────────────── */}
      <style>{`
        /* AI button border spin */
        .ai-btn { color: white; }
        .ai-btn-border {
          position: absolute; inset: 0; border-radius: 1rem;
          background: conic-gradient(from var(--angle,0deg), #6366f1, #a855f7, #ec4899, #6366f1);
          z-index: 0;
          animation: rotateBorder 3s linear infinite;
        }
        @property --angle { syntax: "<angle>"; inherits: false; initial-value: 0deg; }
        @keyframes rotateBorder { to { --angle: 360deg; } }

        /* Orb pulse */
        .ai-orb { animation: orbPulse 2.5s ease-in-out infinite; }
        @keyframes orbPulse { 0%,100%{ box-shadow:0 0 0 0 rgba(168,85,247,0) } 50%{ box-shadow:0 0 0 8px rgba(168,85,247,.2) } }

        /* Chat panel entrance */
        @keyframes chatOverlayIn { from{opacity:0} to{opacity:1} }
        @keyframes chatPanelIn   { from{opacity:0;transform:translateY(24px) scale(.97)} to{opacity:1;transform:translateY(0) scale(1)} }

        /* Floating AI bubble */
        @keyframes floatBtn { 0%,100%{transform:translateY(0)} 50%{transform:translateY(-6px)} }

        /* Typing dots */
        @keyframes typingDot { 0%,80%,100%{opacity:.2;transform:scale(.8)} 40%{opacity:1;transform:scale(1)} }

        /* Scrollbar */
        .overflow-y-auto::-webkit-scrollbar { width: 4px; }
        .overflow-y-auto::-webkit-scrollbar-thumb { background: rgba(139,92,246,.3); border-radius: 4px; }
      `}</style>
    </div>
  );
}
