"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import Navbar from "@/components/Navbar";
import { useAppStore } from "@/store/useAppStore";

/* ─── Images ─────────────────────────────────────────────────── */
const IMG = {
  heroBg:   "https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?w=1600&q=85",
  apt1:     "https://images.unsplash.com/photo-1600585154340-be6161a56a0c?w=900&q=80",
  apt2:     "https://images.unsplash.com/photo-1600047509807-ba8f99d2cdde?w=900&q=80",
  villa1:   "https://images.unsplash.com/photo-1512917774080-9991f1c4c750?w=900&q=80",
  villa2:   "https://images.unsplash.com/photo-1533090161767-e6ffed986c88?w=900&q=80",
  bed1:     "https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?w=900&q=80",
  bed2:     "https://images.unsplash.com/photo-1616594039964-ae9021a400a0?w=900&q=80",
  pool:     "https://images.unsplash.com/photo-1582268611958-ebfd161ef9cf?w=900&q=80",
  living:   "https://images.unsplash.com/photo-1571896349842-33c89424de2d?w=900&q=80",
  kitchen:  "https://images.unsplash.com/photo-1556909114-f6e7ad7d3136?w=900&q=80",
  hotel:    "https://images.unsplash.com/photo-1542314831-068cd1dbfeeb?w=900&q=80",
  rooftop:  "https://images.unsplash.com/photo-1540518614846-7eded433c457?w=900&q=80",
};

/* ─── Feature photos (one per section) ──────────────────────── */
const FEAT_PHOTOS = [IMG.apt1, IMG.villa1, IMG.hotel, IMG.bed2, IMG.living, IMG.apt2, IMG.pool];

/* ─── Brand palette ──────────────────────────────────────────── */
const G  = "#FF385C";   // Rentify primary pink-red
const GH = "#ff8fa3";   // lighter pink highlight
const CR = "#f8f0f2";   // cool near-white with slight pink tint

/* ═══════════════════════════════════════════════════════════════
   (demo card components removed — replaced with floating points)
═══════════════════════════════════════════════════════════════ */
function CardPricing({ active }: { active: boolean }) {
  const rows = [
    { label: "Base rate",     jd: 45, w: 61 },
    { label: "Weekend boost", jd: 12, w: 16 },
    { label: "Event surge",   jd: 9,  w: 12 },
    { label: "Demand boost",  jd: 8,  w: 11 },
  ];
  return (
    <div style={{ padding: "1.2rem 1.4rem" }}>
      <p style={{ color: GH, fontSize: 9, letterSpacing: "0.3em", textTransform: "uppercase", fontWeight: 800, marginBottom: "0.9rem", opacity: 0.85 }}>
        LIVE PRICE OPTIMISATION · Tonight
      </p>
      {rows.map((r, i) => (
        <div key={i} style={{ marginBottom: "0.6rem" }}>
          <div style={{ display: "flex", justifyContent: "space-between", fontSize: 10.5, marginBottom: 3, color: "rgba(248,240,242,0.5)" }}>
            <span>{r.label}</span><span style={{ color: GH }}>{r.jd} JD</span>
          </div>
          <div style={{ height: 3, borderRadius: 99, background: "rgba(255,56,92,0.14)" }}>
            <div style={{ height: "100%", borderRadius: 99, background: `linear-gradient(90deg,${G},${GH})`, boxShadow: `0 0 8px rgba(255,56,92,0.45)`, width: active ? `${r.w}%` : "0%", transition: `width ${0.55 + i * 0.13}s cubic-bezier(.4,0,.2,1) ${i * 0.08}s` }} />
          </div>
        </div>
      ))}
      <div style={{ display: "flex", justifyContent: "space-between", marginTop: "0.8rem", paddingTop: "0.8rem", borderTop: "1px solid rgba(255,56,92,0.16)" }}>
        <span style={{ fontSize: 9.5, color: "rgba(248,240,242,0.3)" }}>AI-optimised total / night</span>
        <span style={{ fontSize: 15, fontWeight: 900, color: GH, textShadow: "0 0 14px rgba(255,143,163,0.5)" }}>74 JD</span>
      </div>
    </div>
  );
}

function CardEscrow({ active }: { active: boolean }) {
  const steps = ["Guest Pays","Escrow Hold","Check-in ✓","Host Paid"];
  return (
    <div style={{ padding: "1.2rem 1.4rem" }}>
      <p style={{ color: GH, fontSize: 9, letterSpacing: "0.3em", textTransform: "uppercase", fontWeight: 800, marginBottom: "1.1rem", opacity: 0.85 }}>PAYMENT JOURNEY</p>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
        {steps.map((s, i) => (
          <div key={i} style={{ display: "flex", alignItems: "center" }}>
            <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 5 }}>
              <div style={{ width: 34, height: 34, borderRadius: "50%", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 11, fontWeight: 900, background: active ? "rgba(255,56,92,0.18)" : "rgba(255,255,255,0.04)", border: `1px solid rgba(255,56,92,${active ? 0.5 : 0.1})`, color: active ? GH : "rgba(248,240,242,0.2)", boxShadow: active ? "0 0 16px rgba(255,56,92,0.3)" : "none", transition: `all 0.5s ease ${i*0.14}s` }}>{i+1}</div>
              <span style={{ fontSize: 8.5, color: "rgba(248,240,242,0.38)", maxWidth: 44, textAlign: "center", lineHeight: 1.3 }}>{s}</span>
            </div>
            {i < steps.length - 1 && <div style={{ width: 16, height: 1, margin: "0 3px 14px", background: active ? G : "rgba(255,56,92,0.1)", transition: `all 0.5s ease ${(i+0.5)*0.14}s` }} />}
          </div>
        ))}
      </div>
      <div style={{ marginTop: "1rem", padding: "0.5rem 0.8rem", borderRadius: 9, background: "rgba(255,56,92,0.07)", border: "1px solid rgba(255,56,92,0.2)", color: GH, fontSize: 9.5, textAlign: "center", fontWeight: 700, opacity: active ? 1 : 0, transition: "opacity 0.5s ease 0.7s" }}>
        Funds released within 24 hrs of check-in
      </div>
    </div>
  );
}

function CardVerification({ active }: { active: boolean }) {
  return (
    <div style={{ padding: "1.2rem 1.4rem", display: "flex", flexDirection: "column", alignItems: "center" }}>
      <p style={{ color: GH, fontSize: 9, letterSpacing: "0.3em", textTransform: "uppercase", fontWeight: 800, marginBottom: "1rem", opacity: 0.85, alignSelf: "flex-start" }}>LIVE IDENTITY SCAN</p>
      <div style={{ width: 72, height: 72, borderRadius: "50%", position: "relative", background: "rgba(255,56,92,0.09)", border: `2px solid rgba(255,56,92,${active ? 0.55 : 0.14})`, boxShadow: active ? "0 0 22px rgba(255,56,92,0.28)" : "none", display: "flex", alignItems: "center", justifyContent: "center", transition: "all 0.6s ease", marginBottom: "0.9rem", overflow: "hidden" }}>
        <span className="material-symbols-outlined" style={{ fontSize: 34, color: active ? GH : "rgba(255,56,92,0.28)", fontVariationSettings: "'FILL' 1", transition: "color 0.6s ease" }}>person</span>
        {active && <div style={{ position: "absolute", left: 0, right: 0, height: 2, background: `linear-gradient(90deg, transparent,${G},transparent)`, animation: "scanLine 1.8s ease-in-out infinite", boxShadow: "0 0 8px rgba(255,56,92,0.6)" }} />}
      </div>
      <div style={{ display: "flex", gap: "1.4rem", marginBottom: "0.9rem" }}>
        {[["┌","┐"],["└","┘"]].map(([l,r],i)=>(
          <div key={i} style={{ display: "flex", gap: "2.2rem" }}>
            <span style={{ color: active ? G : "rgba(255,56,92,0.2)", fontSize: 12, transition: "color 0.6s ease" }}>{l}</span>
            <span style={{ color: active ? G : "rgba(255,56,92,0.2)", fontSize: 12, transition: "color 0.6s ease" }}>{r}</span>
          </div>
        ))}
      </div>
      <div style={{ padding: "0.4rem 1.1rem", borderRadius: 20, background: active ? "rgba(255,56,92,0.14)" : "transparent", border: `1px solid rgba(255,56,92,${active ? 0.4 : 0.1})`, color: active ? GH : "rgba(248,240,242,0.2)", fontSize: 10, fontWeight: 800, letterSpacing: "0.22em", textTransform: "uppercase", transition: "all 0.6s ease 0.4s" }}>
        {active ? "✓  Identity Verified" : "Awaiting scan..."}
      </div>
    </div>
  );
}

function CardTours({ active }: { active: boolean }) {
  return (
    <div style={{ padding: "1.2rem 1.4rem" }}>
      <p style={{ color: GH, fontSize: 9, letterSpacing: "0.3em", textTransform: "uppercase", fontWeight: 800, marginBottom: "0.9rem", opacity: 0.85 }}>VIRTUAL ROOM PREVIEW</p>
      <div style={{ position: "relative", height: 80, marginBottom: "0.7rem" }}>
        {[0.2,0.5,0.8].map((t,i)=>(
          <div key={i} style={{ position: "absolute", bottom: 0, left: `${18+t*64}%`, width: 1, height: `${28+t*55}%`, background: `rgba(255,56,92,${active ? 0.22 : 0.05})`, transition: `opacity 0.6s ease ${i*0.1}s` }} />
        ))}
        {[0,1,2,3].map(i=>(
          <div key={i} style={{ position: "absolute", top: `${i*26}%`, left: "14%", right: "14%", height: 1, background: `rgba(255,56,92,${active ? 0.16 : 0.04})`, transition: `opacity 0.6s ease ${i*0.08}s` }} />
        ))}
        <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center", flexDirection: "column", gap: 3 }}>
          <span className="material-symbols-outlined" style={{ fontSize: 24, color: active ? G : "rgba(255,56,92,0.2)", fontVariationSettings: "'FILL' 0", transition: "color 0.5s ease" }}>view_in_ar</span>
          <span style={{ fontSize: 8.5, color: active ? "rgba(255,143,163,0.7)" : "rgba(248,240,242,0.14)", letterSpacing: "0.2em", textTransform: "uppercase", fontWeight: 700, transition: "color 0.5s ease" }}>360° WALKTHROUGH</span>
        </div>
      </div>
      <div style={{ display: "flex", gap: "0.4rem" }}>
        {["Living Room","Bedroom","Kitchen"].map((room,i)=>(
          <div key={i} style={{ flex: 1, padding: "0.38rem", borderRadius: 8, textAlign: "center", background: i===0 ? `rgba(255,56,92,${active?0.16:0.04})` : "rgba(255,255,255,0.03)", border: `1px solid rgba(255,56,92,${i===0&&active?0.4:0.1})`, color: i===0&&active ? GH : "rgba(248,240,242,0.28)", fontSize: 9, fontWeight: 700, transition: `all 0.5s ease ${i*0.1}s` }}>
            {room}
          </div>
        ))}
      </div>
    </div>
  );
}

function CardMessaging({ active }: { active: boolean }) {
  const msgs = [
    { from: "guest", text: "What time is check-in?",                                              delay: 0   },
    { from: "ai",    text: "Check-in is from 3 PM. I'll send your door code 1 hr before ✓",      delay: 0.4 },
    { from: "guest", text: "Can we get an early check-in at noon?",                               delay: 0.8 },
    { from: "ai",    text: "Request sent to host — you'll hear back within the hour.",             delay: 1.2 },
  ];
  return (
    <div style={{ padding: "1.1rem 1.3rem" }}>
      <p style={{ color: GH, fontSize: 9, letterSpacing: "0.3em", textTransform: "uppercase", fontWeight: 800, marginBottom: "0.8rem", opacity: 0.85 }}>AI AUTO-REPLIES · LIVE</p>
      <div style={{ display: "flex", flexDirection: "column", gap: "0.45rem" }}>
        {msgs.map((m,i)=>(
          <div key={i} style={{ display: "flex", justifyContent: m.from==="guest" ? "flex-start" : "flex-end", opacity: active ? 1 : 0, transform: active ? "translateY(0)" : "translateY(5px)", transition: `opacity 0.45s ease ${m.delay}s, transform 0.45s ease ${m.delay}s` }}>
            <div style={{ maxWidth: "82%", padding: "0.35rem 0.7rem", borderRadius: 11, fontSize: 9.5, lineHeight: 1.4, fontWeight: 600, background: m.from==="guest" ? "rgba(255,255,255,0.07)" : "rgba(255,56,92,0.13)", color: m.from==="guest" ? "rgba(248,240,242,0.68)" : GH, border: `1px solid ${m.from==="guest" ? "rgba(255,255,255,0.07)" : "rgba(255,56,92,0.28)"}` }}>
              {m.from==="ai" && <span style={{ fontSize: 7.5, fontWeight: 900, display: "block", marginBottom: 1.5, color: G, letterSpacing: "0.2em" }}>AI REPLY</span>}
              {m.text}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function CardFees({ active }: { active: boolean }) {
  const rows = [{ label: "Rentify", cost: "JD 0", hi: true }, { label: "Competitor A", cost: "JD 35 / mo", hi: false }, { label: "Competitor B", cost: "JD 50 / mo", hi: false }];
  return (
    <div style={{ padding: "1.2rem 1.4rem" }}>
      <p style={{ color: GH, fontSize: 9, letterSpacing: "0.3em", textTransform: "uppercase", fontWeight: 800, marginBottom: "1rem", opacity: 0.85 }}>SETUP COST COMPARISON</p>
      {rows.map((r,i)=>(
        <div key={i} style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "0.6rem 0.8rem", borderRadius: 9, marginBottom: "0.45rem", background: r.hi ? `rgba(255,56,92,${active?0.13:0.04})` : "rgba(255,255,255,0.03)", border: `1px solid rgba(255,56,92,${r.hi&&active?0.4:0.09})`, opacity: active ? 1 : 0, transform: active ? "translateX(0)" : "translateX(-10px)", transition: `all 0.55s ease ${i*0.12}s` }}>
          <div style={{ display: "flex", alignItems: "center", gap: "0.4rem" }}>
            {r.hi && <span className="material-symbols-outlined" style={{ fontSize: 13, color: G, fontVariationSettings: "'FILL' 1" }}>star</span>}
            <span style={{ fontSize: 11, fontWeight: 700, color: r.hi ? CR : "rgba(248,240,242,0.36)" }}>{r.label}</span>
          </div>
          <span style={{ fontSize: 12, fontWeight: 900, color: r.hi ? GH : "rgba(248,240,242,0.26)", textShadow: r.hi&&active ? "0 0 12px rgba(255,143,163,0.4)" : "none" }}>{r.cost}</span>
        </div>
      ))}
      <p style={{ fontSize: 9, color: "rgba(248,240,242,0.28)", marginTop: "0.5rem", textAlign: "center", fontStyle: "italic" }}>* We only take a small % when you earn</p>
    </div>
  );
}

function CardSuperhost({ active }: { active: boolean }) {
  return (
    <div style={{ padding: "1.2rem 1.4rem", display: "flex", flexDirection: "column", alignItems: "center" }}>
      <p style={{ color: GH, fontSize: 9, letterSpacing: "0.3em", textTransform: "uppercase", fontWeight: 800, marginBottom: "0.9rem", opacity: 0.85, alignSelf: "flex-start" }}>YOUR HOST PROFILE</p>
      <div style={{ width: 60, height: 60, borderRadius: "50%", marginBottom: "0.65rem", background: active ? "radial-gradient(circle, rgba(255,56,92,0.28) 0%, rgba(255,56,92,0.06) 70%)" : "rgba(255,255,255,0.04)", border: `2px solid rgba(255,56,92,${active?0.55:0.12})`, boxShadow: active ? "0 0 26px rgba(255,56,92,0.32)" : "none", display: "flex", alignItems: "center", justifyContent: "center", transition: "all 0.6s ease" }}>
        <span className="material-symbols-outlined" style={{ fontSize: 28, color: active ? GH : "rgba(255,56,92,0.24)", fontVariationSettings: "'FILL' 1", transition: "color 0.6s ease" }}>workspace_premium</span>
      </div>
      <div style={{ display: "flex", gap: 3, marginBottom: "0.4rem" }}>
        {[1,2,3,4,5].map(s=>(
          <span key={s} className="material-symbols-outlined" style={{ fontSize: 15, color: active ? (s<=4?GH:G) : "rgba(255,56,92,0.18)", fontVariationSettings: `'FILL' ${s<=4?1:0}`, transition: `color 0.4s ease ${s*0.07}s` }}>star</span>
        ))}
      </div>
      <span style={{ fontSize: 20, fontWeight: 900, color: active ? GH : "rgba(255,56,92,0.2)", transition: "color 0.6s ease", marginBottom: 2 }}>4.8</span>
      <span style={{ fontSize: 9, color: "rgba(248,240,242,0.36)", letterSpacing: "0.2em", textTransform: "uppercase", marginBottom: "0.8rem" }}>Superhost Rating</span>
      <div style={{ width: "100%", padding: "0.4rem 0.8rem", borderRadius: 20, background: active ? "rgba(255,56,92,0.13)" : "transparent", border: `1px solid rgba(255,56,92,${active?0.4:0.1})`, textAlign: "center", fontSize: 10, fontWeight: 800, letterSpacing: "0.18em", textTransform: "uppercase", color: active ? GH : "rgba(248,240,242,0.18)", transition: "all 0.6s ease 0.3s" }}>
        +20% Earnings Bonus Unlocked
      </div>
    </div>
  );
}

/* ─── Features ───────────────────────────────────────────────── */
const FEATURES = [
  {
    badge:"Smart Pricing AI", badgeAr:"تسعير ذكي",
    title:"EARN UP TO 40%\nMORE, AUTOMATICALLY", titleAr:"اكسب أكثر بنسبة\n٤٠٪ تلقائياً",
    sub:"Our AI monitors demand, events, seasons and competitors around the clock — adjusting your price so you always earn the most.",
    subAr:"يراقب ذكاؤنا الاصطناعي الطلب والأحداث والمواسم والمنافسين ويضبط سعرك تلقائياً لتكسب دائماً أكثر.",
    stat:"40%", statLabel:"avg. revenue increase", statLabelAr:"متوسط زيادة الدخل",
    points:["Real-time demand tracking","Seasonal & event surge pricing","Competitor rate monitoring"],
    pointsAr:["تتبع الطلب الفوري","تسعير موسمي وأحداث","مراقبة أسعار المنافسين"],
  },
  {
    badge:"Escrow Protection", badgeAr:"حماية بالضمان",
    title:"EVERY PAYMENT\n100% GUARANTEED", titleAr:"كل دفعة\nمضمونة ١٠٠٪",
    sub:"Guest funds are held in secure escrow and released to you only after check-in is confirmed. No fraud, no chargebacks — your money, protected.",
    subAr:"تُحتجز أموال الضيف في الضمان الآمن ولا تُحرَّر إليك إلا بعد تأكيد الوصول. بلا احتيال ولا قلق.",
    stat:"0", statLabel:"fraud incidents", statLabelAr:"حوادث احتيال",
    points:["Funds held until check-in confirmed","Zero chargebacks or fraud risk","Instant 24-hr host payout after arrival"],
    pointsAr:["الأموال محتجزة حتى تأكيد الوصول","صفر عمليات استرداد أو احتيال","دفع فوري للمضيف خلال 24 ساعة"],
  },
  {
    badge:"AI Guest Verification", badgeAr:"تحقق ذكي من الضيوف",
    title:"ONLY VERIFIED\nGUESTS ENTER", titleAr:"ضيوف موثّقون\nفقط يدخلون",
    sub:"Live facial recognition confirms every guest's real identity before they enter your home. Vision AI and liveness detection keep your property safe.",
    subAr:"يؤكد التعرف على الوجه الحي هوية كل ضيف قبل دخول منزلك. الذكاء الاصطناعي يحمي ممتلكاتك.",
    stat:"100%", statLabel:"guests verified", statLabelAr:"الضيوف موثّقون",
    points:["Live facial scan at check-in","Liveness detection — no photo spoofing","Full ID match against booking profile"],
    pointsAr:["مسح وجهي حي عند الوصول","كشف الحيوية — لا انتحال بالصور","تطابق كامل مع ملف الحجز"],
  },
  {
    badge:"3D Virtual Tours", badgeAr:"جولات ثلاثية الأبعاد",
    title:"LET GUESTS WALK\nTHROUGH FIRST", titleAr:"دع ضيوفك\nيتجولون أولاً",
    sub:"Gaussian Splat technology creates a photorealistic 3D walkthrough of your home — guests know exactly what to expect, so you earn 5-star reviews every time.",
    subAr:"تقنية Gaussian Splat تنشئ جولة ثلاثية الأبعاد لمنزلك فيعرف الضيوف ما يتوقعونه تماماً.",
    stat:"3D", statLabel:"immersive preview", statLabelAr:"معاينة غامرة",
    points:["Photorealistic Gaussian Splat capture","Full room-by-room walkthrough","Reduces cancellations & boosts reviews"],
    pointsAr:["تصوير Gaussian Splat واقعي","جولة كاملة من غرفة لغرفة","يقلل الإلغاءات ويرفع التقييمات"],
  },
  {
    badge:"Smart Messaging", badgeAr:"مراسلة ذكية",
    title:"NEVER MISS A\nGUEST MESSAGE", titleAr:"لا تفوتك رسالة\nضيف واحدة",
    sub:"AI auto-replies handle guest questions instantly, automated check-in instructions go out on time, and a 24/7 support hub backs you up every step.",
    subAr:"الردود التلقائية تتعامل مع أسئلة الضيوف فوراً وتعليمات الوصول تُرسل تلقائياً ودعم 24/7 يساندك.",
    stat:"24/7", statLabel:"automated support", statLabelAr:"دعم آلي",
    points:["Instant AI auto-replies to guests","Automated check-in instruction delivery","Unified inbox across all bookings"],
    pointsAr:["ردود AI فورية على الضيوف","إرسال تعليمات الوصول تلقائياً","صندوق بريد موحد لكل الحجوزات"],
  },
  {
    badge:"Zero Fees to Start", badgeAr:"بدون رسوم للبدء",
    title:"LIST FOR FREE.\nEARN FROM DAY ONE.", titleAr:"انشر مجاناً.\nاكسب من اليوم الأول.",
    sub:"No setup fees, no monthly subscription, no surprises. We take a small percentage only when you earn — every incentive we have is to grow your income.",
    subAr:"لا رسوم ولا اشتراك شهري ولا مفاجآت. نأخذ نسبة صغيرة فقط عندما تكسب — حافزنا نجاحك.",
    stat:"JD 0", statLabel:"to get started", statLabelAr:"للبدء",
    points:["No setup or monthly fees ever","Only a small % taken when you earn","Cancel or pause listings anytime, free"],
    pointsAr:["لا رسوم إعداد أو شهرية أبداً","نسبة صغيرة فقط عند كسبك","إلغاء أو إيقاف مؤقت مجاناً في أي وقت"],
  },
  {
    badge:"Superhost Program", badgeAr:"برنامج المتميزين",
    title:"JOIN OUR\nELITE HOST TIER", titleAr:"انضم إلى\nمستضيفينا المتميزين",
    sub:"Reach a 4.8+ rating and unlock priority placement at the top of search, exclusive Superhost badges, and 20% bonus earnings on every booking.",
    subAr:"احصل على تقييم 4.8 لتحصل على أولوية البحث وشارات حصرية وأرباح إضافية 20٪ على كل حجز.",
    stat:"20%", statLabel:"Superhost bonus", statLabelAr:"مكافأة المتميزين",
    points:["Priority placement in all search results","Exclusive gold Superhost badge on listing","20% earnings bonus on every booking"],
    pointsAr:["أولوية الظهور في كل نتائج البحث","شارة المضيف المتميز الذهبية","مكافأة 20٪ على كل حجز"],
  },
];

/* ═══════════════════════════════════════════════════════════════
   PAGE
═══════════════════════════════════════════════════════════════ */
export default function RentifyYourHome() {
  const { lang } = useAppStore();
  const t = (en: string, ar: string) => (lang === "ar" ? ar : en);

  const heroRef  = useRef<HTMLElement>(null);
  const rafRef   = useRef<number>(0);
  const [heroP, setHeroP]     = useState(0);
  const [visible, setVisible] = useState<Set<string>>(new Set());

  useEffect(() => {
    const onScroll = () => {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = requestAnimationFrame(() => {
        if (!heroRef.current) return;
        const rect = heroRef.current.getBoundingClientRect();
        const h    = heroRef.current.offsetHeight - window.innerHeight;
        const p    = Math.max(0, Math.min(1, -rect.top / (h * 0.68)));
        setHeroP(p);
      });
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => { window.removeEventListener("scroll", onScroll); cancelAnimationFrame(rafRef.current); };
  }, []);

  useEffect(() => {
    const obs = new IntersectionObserver(
      (entries) => entries.forEach((e) => {
        if (e.isIntersecting) {
          const id = e.target.getAttribute("data-reveal");
          if (id) setVisible((p) => new Set([...p, id]));
        }
      }),
      { threshold: 0.14 }
    );
    document.querySelectorAll("[data-reveal]").forEach((el) => obs.observe(el));
    return () => obs.disconnect();
  }, []);

  const scale  = 1 + (1 - heroP) * 0.24;
  const fade   = heroP > 0.88 ? Math.max(0, 1 - (heroP - 0.88) / 0.12) : 1;
  const subOp  = Math.max(0, Math.min(1, (heroP - 0.07) / 0.24));
  const ctaOp  = Math.max(0, Math.min(1, (heroP - 0.32) / 0.22));
  const hintOp = heroP < 0.1 ? 1 : Math.max(0, 1 - (heroP - 0.1) / 0.1);
  const shown  = (id: string) => visible.has(id);

  /* Floating card positions in the hero */
  const floaters = [
    { img: IMG.villa1,  top: "12%", left: "4%",  rotate: "-6deg",  w: 200 },
    { img: IMG.bed1,    top: "60%", left: "2%",  rotate: "5deg",   w: 170 },
    { img: IMG.kitchen, top: "15%", right: "4%", rotate: "7deg",   w: 195 },
    { img: IMG.rooftop, top: "58%", right: "3%", rotate: "-4deg",  w: 180 },
    { img: IMG.pool,    top: "80%", left: "22%", rotate: "3deg",   w: 155 },
    { img: IMG.hotel,   top: "78%", right: "20%",rotate: "-5deg",  w: 160 },
  ];

  return (
    <div style={{ background: "#0d0810", overflowX: "clip", color: CR }}>
      <Navbar searchBar={false} />

      {/* ════════════════════════════════════════════════════
          HERO — sticky, 290vh
      ═══════════════════════════════════════════════════════ */}
      <section ref={heroRef} style={{ height: "290vh", position: "relative" }}>
        <div className="sticky top-0 h-screen flex flex-col items-center justify-center overflow-hidden">

          {/* ── Full-bleed hero photo ── */}
          <div className="absolute inset-0">
            <img
              src={IMG.heroBg}
              alt=""
              className="w-full h-full object-cover"
              style={{ transform: `scale(${1 + (1 - heroP) * 0.08})`, transition: "transform 0.05s linear", filter: "brightness(0.24) saturate(0.55)" }}
            />
          </div>

          {/* ── Warm candle overlay ── */}
          <div className="absolute inset-0" style={{
            background: [
              "radial-gradient(ellipse 70% 60% at 50% 55%, rgba(186,0,54,0.35) 0%, rgba(140,0,45,0.18) 40%, transparent 68%)",
              "radial-gradient(ellipse 35% 45% at 22% 72%, rgba(160,80,10,0.2) 0%, transparent 55%)",
              "radial-gradient(ellipse 30% 40% at 78% 68%, rgba(170,90,15,0.18) 0%, transparent 52%)",
            ].join(","),
          }} />

          {/* ── Vignette ── */}
          <div className="absolute inset-0 pointer-events-none" style={{
            background: "radial-gradient(ellipse 110% 110% at 50% 50%, transparent 38%, rgba(4,2,8,0.82) 100%)",
          }} />

          {/* ── Floating photo cards ── */}
          {floaters.map((f, i) => (
            <div key={i}
              className="absolute hidden lg:block"
              style={{
                top: f.top, left: (f as any).left, right: (f as any).right,
                width: f.w, transform: `rotate(${f.rotate})`,
                opacity: heroP < 0.05 ? 0 : Math.min(0.55, heroP * 2.5),
                transition: "opacity 0.6s ease",
                borderRadius: 10, overflow: "hidden",
                boxShadow: "0 8px 32px rgba(0,0,0,0.6), 0 0 0 1px rgba(255,56,92,0.2)",
                aspectRatio: "4/3",
              }}>
              <img src={f.img} alt="" className="w-full h-full object-cover" style={{ filter: "brightness(0.75) saturate(0.8) sepia(0.2)" }} />
              {/* Candle warm tint */}
              <div className="absolute inset-0" style={{ background: "rgba(186,0,54,0.18)" }} />
            </div>
          ))}

          {/* ── Scroll hint ── */}
          <div className="absolute bottom-10 flex flex-col items-center gap-3 z-10"
            style={{ opacity: hintOp, transition: "opacity 0.3s" }}>
            <span style={{ fontSize: 9, letterSpacing: "0.38em", textTransform: "uppercase", fontWeight: 700, color: "rgba(255,56,92,0.45)" }}>
              {t("Scroll to explore", "مرر للاستكشاف")}
            </span>
            <div style={{ width: 1, height: 38, overflow: "hidden", position: "relative" }}>
              <div style={{ position: "absolute", top: 0, width: "100%", height: "42%", background: G, borderRadius: 99, animation: "scrollLine 1.7s ease-in-out infinite" }} />
            </div>
          </div>

          {/* ── Content ── */}
          <div className="relative z-10 text-center px-6 max-w-5xl mx-auto"
            style={{ transform: `scale(${scale})`, opacity: fade }}>

            {/* Ornamental eyebrow */}
            <div style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: "1rem", marginBottom: "1.4rem", opacity: subOp, transition: "opacity 0.5s ease" }}>
              <div style={{ height: 1, width: 44, background: `linear-gradient(90deg, transparent,${G})` }} />
              <span style={{ fontSize: 9, letterSpacing: "0.44em", textTransform: "uppercase", fontWeight: 800, color: G }}>
                {t("Jordan's most trusted rental platform", "منصة الإيجار الأكثر ثقةً في الأردن")}
              </span>
              <div style={{ height: 1, width: 44, background: `linear-gradient(90deg,${G},transparent)` }} />
            </div>

            {/* ★ RAINBOW TITLE ★ */}
            <h1 style={{
              fontSize: "clamp(3rem, 11vw, 10.5rem)",
              fontFamily: "var(--font-headline)",
              fontWeight: 900,
              letterSpacing: "-0.03em",
              lineHeight: 0.87,
              textTransform: "uppercase",
              whiteSpace: "pre-line",
              /* Rainbow gradient on text */
              background: "linear-gradient(90deg, #f59e0b, #f97316, #ef4444, #ec4899, #a855f7, #6366f1, #22d3ee, #10b981, #84cc16, #fbbf24, #f59e0b)",
              backgroundSize: "300% 100%",
              WebkitBackgroundClip: "text",
              WebkitTextFillColor: "transparent",
              backgroundClip: "text",
              animation: "rainbowFlow 5s linear infinite",
              textShadow: "none",
              filter: "drop-shadow(0 4px 40px rgba(186,0,54,0.4))",
            }}>
              {t("RENTIFY\nYOUR HOME", "أجّر\nمنزلك")}
            </h1>

            {/* Subtitle */}
            <p style={{
              marginTop: "1.8rem", maxWidth: 520, margin: "1.8rem auto 0",
              fontSize: "clamp(0.9rem, 1.4vw, 1.1rem)", lineHeight: 1.75,
              color: "rgba(248,240,242,0.52)",
              opacity: subOp, transition: "opacity 0.7s ease 0.1s",
            }}>
              {t(
                "Join 10,000+ Jordanian hosts earning more every month — with intelligent tools designed around your home.",
                "انضم إلى أكثر من 10,000 مضيف أردني يكسبون أكثر كل شهر — بأدوات ذكية مصمّمة حول منزلك."
              )}
            </p>

            {/* CTAs */}
            <div style={{
              marginTop: "2.4rem", display: "flex", flexWrap: "wrap", gap: "1rem", justifyContent: "center",
              opacity: ctaOp, transform: `translateY(${(1 - ctaOp) * 22}px)`,
              transition: "opacity 0.6s ease, transform 0.6s ease",
            }}>
              <Link href="/add" style={{
                padding: "1rem 2.8rem", borderRadius: 99, fontWeight: 900,
                fontSize: "0.75rem", letterSpacing: "0.16em", textTransform: "uppercase",
                fontFamily: "var(--font-headline)", color: "#0d0810",
                background: `linear-gradient(135deg,${GH},${G})`,
                boxShadow: `0 0 50px rgba(255,56,92,0.4), 0 6px 28px rgba(0,0,0,0.6)`,
                textDecoration: "none", display: "inline-block",
              }}>
                {t("Start Hosting Free", "ابدأ الاستضافة مجاناً")}
              </Link>
              <button
                onClick={() => document.getElementById("features")?.scrollIntoView({ behavior: "smooth" })}
                style={{
                  padding: "1rem 2.8rem", borderRadius: 99, fontWeight: 900,
                  fontSize: "0.75rem", letterSpacing: "0.16em", textTransform: "uppercase",
                  fontFamily: "var(--font-headline)",
                  border: "1px solid rgba(255,56,92,0.3)", color: "rgba(248,240,242,0.62)",
                  background: "rgba(255,56,92,0.07)", cursor: "pointer",
                }}>
                {t("See All Features", "استكشف المزايا")}
              </button>
            </div>
          </div>
        </div>
      </section>


      {/* ════════════════════════════════════════════════════
          FEATURES  — each is a full-screen cinematic scene
      ═══════════════════════════════════════════════════════ */}
      <div id="features">
        {FEATURES.map((feat, idx) => {
          const id      = `f${idx}`;
          const isShown = shown(id);
          const photo   = FEAT_PHOTOS[idx];

          return (
            <section
              key={idx}
              data-reveal={id}
              className="relative min-h-screen flex flex-col items-center justify-center overflow-hidden"
              style={{ borderBottom: "1px solid rgba(255,56,92,0.1)" }}
            >
              {/* ── Full-bleed property photo ── */}
              <div className="absolute inset-0">
                <img src={photo} alt="" className="w-full h-full object-cover"
                  style={{ filter: "brightness(0.22) saturate(0.55)" }} />
              </div>

              {/* ── Warm candle overlays (same as hero) ── */}
              <div className="absolute inset-0" style={{
                background: [
                  "radial-gradient(ellipse 70% 60% at 50% 55%, rgba(186,0,54,0.32) 0%, rgba(140,0,45,0.15) 42%, transparent 68%)",
                  "radial-gradient(ellipse 35% 45% at 20% 75%, rgba(160,0,50,0.18) 0%, transparent 55%)",
                ].join(","),
              }} />
              <div className="absolute inset-0" style={{
                background: "radial-gradient(ellipse 115% 115% at 50% 50%, transparent 36%, rgba(4,2,8,0.85) 100%)",
              }} />

              {/* ── Centered content ── */}
              <div
                className="relative z-10 w-full max-w-5xl mx-auto px-6 py-24 flex flex-col items-center text-center"
                style={{
                  opacity: isShown ? 1 : 0,
                  transform: isShown ? "translateY(0)" : "translateY(52px)",
                  transition: "opacity 0.9s ease, transform 0.9s ease",
                }}
              >
                {/* Ornamental badge */}
                <div style={{ display: "flex", alignItems: "center", gap: "0.9rem", marginBottom: "1.6rem" }}>
                  <div style={{ height: 1, width: 40, background: `linear-gradient(90deg,transparent,${G})` }} />
                  <div style={{ fontSize: 9, letterSpacing: "0.38em", textTransform: "uppercase", fontWeight: 900, padding: "0.3rem 1rem", borderRadius: 99, background: "rgba(255,56,92,0.12)", color: G, border: "1px solid rgba(255,56,92,0.3)" }}>
                    {t(feat.badge, feat.badgeAr)}
                  </div>
                  <div style={{ height: 1, width: 40, background: `linear-gradient(90deg,${G},transparent)` }} />
                </div>

                {/* Big heading — rainbow like the hero */}
                <h2 style={{
                  fontSize: "clamp(2.6rem, 7.5vw, 7.5rem)",
                  fontFamily: "var(--font-headline)", fontWeight: 900,
                  letterSpacing: "-0.03em", lineHeight: 0.88,
                  textTransform: "uppercase", whiteSpace: "pre-line",
                  marginBottom: "1.6rem",
                  background: "linear-gradient(90deg,#f59e0b,#f97316,#ef4444,#ec4899,#a855f7,#6366f1,#22d3ee,#10b981,#84cc16,#fbbf24,#f59e0b)",
                  backgroundSize: "300% 100%",
                  WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent", backgroundClip: "text",
                  animation: "rainbowFlow 5s linear infinite",
                  filter: "drop-shadow(0 4px 40px rgba(186,0,54,0.35))",
                }}>
                  {t(feat.title, feat.titleAr)}
                </h2>

                {/* Subtitle */}
                <p style={{
                  fontSize: "clamp(0.9rem, 1.4vw, 1.1rem)", lineHeight: 1.78,
                  color: "rgba(248,240,242,0.52)", maxWidth: 560, marginBottom: "2.8rem",
                }}>
                  {t(feat.sub, feat.subAr)}
                </p>

                {/* Feature points — floating, no box */}
                <div style={{
                  display: "flex", flexDirection: "column", gap: "0.75rem",
                  marginBottom: "2.8rem", width: "100%", maxWidth: 480,
                  opacity: isShown ? 1 : 0,
                  transform: isShown ? "translateY(0)" : "translateY(18px)",
                  transition: "opacity 0.85s ease 0.22s, transform 0.85s ease 0.22s",
                }}>
                  {/* Thin separator */}
                  <div style={{ height: 1, background: `linear-gradient(90deg, transparent, ${G}, transparent)`, marginBottom: "0.5rem", opacity: 0.45 }} />
                  {(lang === "ar" ? feat.pointsAr : feat.points).map((point, pi) => (
                    <div key={pi} style={{ display: "flex", alignItems: "center", gap: "0.9rem" }}>
                      <span style={{ color: G, fontSize: 11, flexShrink: 0, opacity: 0.8 }}>✦</span>
                      <span style={{ fontSize: "clamp(0.82rem, 1.1vw, 0.96rem)", color: "rgba(248,240,242,0.62)", fontWeight: 600, lineHeight: 1.5 }}>
                        {point}
                      </span>
                    </div>
                  ))}
                  <div style={{ height: 1, background: `linear-gradient(90deg, transparent, ${G}, transparent)`, marginTop: "0.5rem", opacity: 0.45 }} />
                </div>

                {/* Stat */}
                <div style={{ display: "flex", alignItems: "flex-end", gap: "0.9rem" }}>
                  <span style={{
                    fontSize: "clamp(2.4rem, 3.8vw, 4rem)", fontWeight: 900,
                    fontFamily: "var(--font-headline)", color: GH, lineHeight: 1,
                    textShadow: "0 0 32px rgba(255,143,163,0.5)",
                  }}>{feat.stat}</span>
                  <span style={{ fontSize: 10, fontWeight: 700, letterSpacing: "0.22em", textTransform: "uppercase", color: "rgba(248,240,242,0.32)", paddingBottom: "0.3rem" }}>
                    {t(feat.statLabel, feat.statLabelAr)}
                  </span>
                </div>
              </div>
            </section>
          );
        })}
      </div>

      {/* ════════════════════════════════════════════════════
          STATS — full-screen cinematic scene
      ═══════════════════════════════════════════════════════ */}
      <section data-reveal="stats" className="relative min-h-screen flex flex-col items-center justify-center overflow-hidden">
        {/* Photo bg */}
        <div className="absolute inset-0">
          <img src={IMG.villa2} alt="" className="w-full h-full object-cover"
            style={{ filter: "brightness(0.2) saturate(0.5)" }} />
        </div>
        <div className="absolute inset-0" style={{ background: "radial-gradient(ellipse 75% 65% at 50% 50%, rgba(186,0,54,0.28) 0%, rgba(120,50,8,0.12) 45%, transparent 70%)" }} />
        <div className="absolute inset-0" style={{ background: "radial-gradient(ellipse 115% 115% at 50% 50%, transparent 35%, rgba(4,2,8,0.88) 100%)" }} />

        <div className="relative z-10 w-full max-w-5xl mx-auto px-6 py-24 text-center"
          style={{ opacity: shown("stats") ? 1 : 0, transform: shown("stats") ? "translateY(0)" : "translateY(44px)", transition: "opacity 0.85s ease, transform 0.85s ease" }}>

          {/* Ornament */}
          <div style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: "1rem", marginBottom: "1.8rem" }}>
            <div style={{ height: 1, width: 44, background: `linear-gradient(90deg,transparent,${G})` }} />
            <span style={{ fontSize: 9, letterSpacing: "0.42em", textTransform: "uppercase", fontWeight: 800, color: G }}>
              {t("Rentify by the numbers", "رينتيفاي بالأرقام")}
            </span>
            <div style={{ height: 1, width: 44, background: `linear-gradient(90deg,${G},transparent)` }} />
          </div>

          {/* Mosaic strip */}
          <div style={{ display: "grid", gridTemplateColumns: "repeat(6,1fr)", height: 140, borderRadius: 16, overflow: "hidden", marginBottom: "3.5rem", border: "1px solid rgba(255,56,92,0.18)", boxShadow: "0 8px 40px rgba(0,0,0,0.6)" }}>
            {[IMG.apt1, IMG.bed1, IMG.pool, IMG.kitchen, IMG.rooftop, IMG.hotel].map((src, i) => (
              <div key={i} style={{ position: "relative", overflow: "hidden" }}>
                <img src={src} alt="" className="w-full h-full object-cover"
                  style={{ filter: "brightness(0.44) saturate(0.6)", transition: "filter 0.4s ease" }}
                  onMouseEnter={e => (e.currentTarget.style.filter = "brightness(0.68) saturate(0.88) sepia(0.14)")}
                  onMouseLeave={e => (e.currentTarget.style.filter = "brightness(0.48) saturate(0.72) sepia(0.28)")} />
                <div className="absolute inset-0" style={{ background: "rgba(80,0,28,0.22)" }} />
              </div>
            ))}
          </div>
          <div style={{ fontSize: "clamp(0.72rem,1.5vw,0.88rem)", fontFamily: "var(--font-headline)", fontWeight: 900, letterSpacing: "0.24em", textTransform: "uppercase", color: "rgba(248,240,242,0.4)", marginBottom: "3.5rem" }}>
            {t("Apartments · Villas · Chalets · Farms · Studios · Houses", "شقق · فيلل · شاليهات · مزارع · ستوديوهات · بيوت")}
          </div>

          {/* Numbers */}
          <div style={{ display: "grid", gridTemplateColumns: "repeat(2,1fr)", gap: "2.5rem" }} className="md:grid-cols-4">
            {[
              { num: "10K+", label: t("Active Hosts",        "مستضيف نشط")        },
              { num: "4.8★", label: t("Average Rating",      "متوسط التقييم")     },
              { num: "JD 0", label: t("To Get Started",      "للبدء")             },
              { num: "40%",  label: t("Avg. Earnings Boost", "متوسط زيادة الدخل") },
            ].map((s, i) => (
              <div key={i} style={{ textAlign: "center" }}>
                <div style={{ fontSize: "clamp(2.2rem,4vw,3.8rem)", fontWeight: 900, fontFamily: "var(--font-headline)", color: GH, marginBottom: "0.4rem", textShadow: "0 0 30px rgba(255,143,163,0.42)" }}>{s.num}</div>
                <div style={{ fontSize: 10, textTransform: "uppercase", letterSpacing: "0.22em", fontWeight: 700, color: "rgba(248,240,242,0.32)" }}>{s.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ════════════════════════════════════════════════════
          FINAL CTA
      ═══════════════════════════════════════════════════════ */}
      <section data-reveal="cta" className="relative min-h-screen flex flex-col items-center justify-center text-center px-6 py-28 overflow-hidden">
        {/* CTA hero photo */}
        <div className="absolute inset-0">
          <img src={IMG.villa2} alt="" className="w-full h-full object-cover" style={{ filter:"brightness(0.22) saturate(0.6) sepia(0.3)" }} />
        </div>
        <div className="absolute inset-0" style={{ background:"radial-gradient(ellipse 80% 60% at 50% 52%, rgba(190,100,15,0.28) 0%, rgba(21,11,5,0.88) 65%)" }} />
        <div className="absolute inset-0" style={{ background:"radial-gradient(ellipse 110% 110% at 50% 50%, transparent 35%, rgba(8,4,1,0.85) 100%)" }} />

        <div className="relative z-10" style={{ opacity:shown("cta")?1:0, transform:shown("cta")?"translateY(0)":"translateY(60px)", transition:"opacity 1s ease, transform 1s ease" }}>
          <div style={{ display:"flex", alignItems:"center", justifyContent:"center", gap:"1rem", marginBottom:"1.8rem" }}>
            <div style={{ height:1, width:48, background:`linear-gradient(90deg,transparent,${G})` }} />
            <span style={{ color:G, fontSize:9, letterSpacing:"0.42em", textTransform:"uppercase", fontWeight:800 }}>{t("Ready to start earning?","هل أنت مستعد للكسب؟")}</span>
            <div style={{ height:1, width:48, background:`linear-gradient(90deg,${G},transparent)` }} />
          </div>
          <h2 style={{ fontSize:"clamp(2.8rem,8vw,7.5rem)", fontWeight:900, fontFamily:"var(--font-headline)", letterSpacing:"-0.03em", lineHeight:0.87, textTransform:"uppercase", whiteSpace:"pre-line", marginBottom:"1.6rem",
            background:"linear-gradient(90deg,#f59e0b,#f97316,#ef4444,#ec4899,#a855f7,#6366f1,#22d3ee,#10b981,#84cc16,#fbbf24,#f59e0b)",
            backgroundSize:"300% 100%", WebkitBackgroundClip:"text", WebkitTextFillColor:"transparent", backgroundClip:"text",
            animation:"rainbowFlow 5s linear infinite", filter:"drop-shadow(0 4px 40px rgba(186,0,54,0.35))",
          }}>
            {t("YOUR FIRST\nGUEST IS WAITING","ضيفك الأول\nينتظرك")}
          </h2>
          <p style={{ maxWidth:500, margin:"0 auto 3rem", fontSize:"clamp(0.92rem,1.4vw,1.1rem)", lineHeight:1.75, color:"rgba(248,240,242,0.46)" }}>
            {t("Create your listing for free in under 30 minutes. No fees, no risk — just start earning.","أنشئ قائمتك مجاناً في أقل من 30 دقيقة. بدون رسوم وبدون مخاطر — ابدأ الكسب الآن.")}
          </p>
          <div style={{ display:"flex", flexWrap:"wrap", gap:"1rem", justifyContent:"center" }}>
            <Link href="/add" style={{ padding:"1.1rem 3.2rem", borderRadius:99, fontWeight:900, fontSize:"0.78rem", letterSpacing:"0.15em", textTransform:"uppercase", fontFamily:"var(--font-headline)", color:"#150b05", background:`linear-gradient(135deg,${GH},${G})`, boxShadow:`0 0 60px rgba(255,56,92,0.42), 0 10px 40px rgba(0,0,0,0.6)`, textDecoration:"none", display:"inline-block" }}>
              {t("Create Your Listing — Free","أنشئ قائمتك — مجاناً")}
            </Link>
            <Link href="/" style={{ padding:"1.1rem 3.2rem", borderRadius:99, fontWeight:900, fontSize:"0.78rem", letterSpacing:"0.15em", textTransform:"uppercase", fontFamily:"var(--font-headline)", textDecoration:"none", display:"inline-block", border:"1px solid rgba(255,56,92,0.24)", color:"rgba(248,240,242,0.52)", background:"rgba(255,56,92,0.06)" }}>
              {t("Browse Listings","تصفح العقارات")}
            </Link>
          </div>
          <p style={{ marginTop:"2.4rem", fontSize:10, letterSpacing:"0.22em", textTransform:"uppercase", fontWeight:700, color:"rgba(248,240,242,0.22)" }}>
            {t("Trusted by 10,000+ hosts across Jordan","موثوق من أكثر من 10,000 مستضيف في الأردن")}
          </p>
        </div>
      </section>

      {/* ── Keyframes ── */}
      <style>{`
        @keyframes scrollLine {
          0%   { transform: translateY(-100%); opacity: 0; }
          40%  { opacity: 1; }
          100% { transform: translateY(350%); opacity: 0; }
        }
        @keyframes scanLine {
          0%   { top: 0%; }
          100% { top: 100%; }
        }
        @keyframes rainbowFlow {
          0%   { background-position: 0% 50%; }
          100% { background-position: 300% 50%; }
        }
        @keyframes candlePulse {
          0%, 100% { opacity: 1; transform: scale(1); }
          50%       { opacity: 0.55; transform: scale(0.85); }
        }
      `}</style>
    </div>
  );
}
