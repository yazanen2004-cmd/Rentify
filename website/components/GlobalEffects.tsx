"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";
import { useAppStore } from "@/store/useAppStore";

export default function GlobalEffects() {
  const pathname = usePathname();
  const lang = useAppStore((s) => s.lang);
  const darkMode = useAppStore((s) => s.darkMode);

  /* ── Sync lang → <html> dir / lang attributes ────────────────── */
  useEffect(() => {
    const html = document.documentElement;
    if (lang === "ar") {
      html.setAttribute("dir", "rtl");
      html.setAttribute("lang", "ar");
    } else {
      html.setAttribute("dir", "ltr");
      html.setAttribute("lang", "en");
    }
  }, [lang]);

  /* ── Sync darkMode → <html> class ────────────────────────────── */
  useEffect(() => {
    const html = document.documentElement;
    if (darkMode) {
      html.classList.add("dark");
    } else {
      html.classList.remove("dark");
    }
  }, [darkMode]);

  useEffect(() => {
    /* ── 1. Page entrance ──────────────────────────────────────── */
    document.documentElement.classList.add("rf-loading");
    requestAnimationFrame(() =>
      requestAnimationFrame(() =>
        document.documentElement.classList.remove("rf-loading")
      )
    );

    /* ── Scroll progress bar (throttled via rAF) ─────────────────── */
    let bar = document.getElementById("rf-scroll-bar");
    if (!bar) {
      bar = document.createElement("div");
      bar.id = "rf-scroll-bar";
      document.body.prepend(bar);
    }
    let scrollRaf = 0;
    const onScroll = () => {
      if (scrollRaf) return;
      scrollRaf = requestAnimationFrame(() => {
        const total =
          document.documentElement.scrollHeight - window.innerHeight;
        if (total > 0 && bar)
          bar.style.width = (window.scrollY / total) * 100 + "%";
        scrollRaf = 0;
      });
    };
    window.addEventListener("scroll", onScroll, { passive: true });

    /* ── 2. Logo sparkles ───────────────────────────────────────── */
    const LOGO_COLORS = ["#FF385C","#fbbf24","#c084fc","#34d399","#f9a8d4"];
    const GLYPHS = ["★","✦","✸","◆","✿","⬡","✷"];

    function spawnLogoSparkles() {
      if (document.hidden) return; // skip when tab is not visible
      const icon = document.querySelector(
        ".rf-logo-icon, .rf-li-home, header .rf-logo-link .material-symbols-outlined"
      );
      if (!icon) return;
      const r = icon.getBoundingClientRect();
      const cx = r.left + r.width / 2;
      const cy = r.top + r.height / 2;

      // Build all sparkle elements in a document fragment (single DOM insert)
      const frag = document.createDocumentFragment();
      const els: HTMLSpanElement[] = [];
      for (let i = 0; i < 6; i++) {
        const el = document.createElement("span");
        el.className = "rf-sparkle-el";
        const angle = Math.random() * Math.PI * 2;
        const dist = 20 + Math.random() * 24;
        el.style.cssText = `
          left:${cx + (Math.random() - 0.5) * 22}px;
          top:${cy + (Math.random() - 0.5) * 22}px;
          color:${LOGO_COLORS[i % LOGO_COLORS.length]};
          font-size:${7 + Math.random() * 9}px;
          --tx:${Math.cos(angle) * dist}px;
          --ty:${Math.sin(angle) * dist - 12}px;
          animation-delay:${i * 0.09}s;
        `;
        el.textContent = GLYPHS[Math.floor(Math.random() * GLYPHS.length)];
        frag.appendChild(el);
        els.push(el);
      }
      document.body.appendChild(frag); // single reflow
      setTimeout(() => els.forEach((el) => el.remove()), 1000);
    }

    const sparkleTimer1 = setTimeout(spawnLogoSparkles, 1100);
    const sparkleTimer2 = setInterval(spawnLogoSparkles, 20000);

    /* ── Sparkle burst on logo hover ────────────────────────────── */
    function attachLogoHover() {
      document
        .querySelectorAll<HTMLElement>("header .rf-logo-link, header .rf-logo-icon, header .rf-li-home")
        .forEach((el) => {
          if (el.dataset.rfSparkleAttached) return;
          el.dataset.rfSparkleAttached = "1";
          el.addEventListener("mouseenter", spawnLogoSparkles);
        });
    }
    attachLogoHover();
    // Only watch direct children of header, not entire subtree
    const headerObs = new MutationObserver(attachLogoHover);
    const headerEl = document.querySelector("header");
    if (headerEl) headerObs.observe(headerEl, { childList: true });

    /* ── 3. Unified reveal observer (replaces 3 separate ones) ─── */
    const revealObs = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (!e.isIntersecting) continue;
          const el = e.target as HTMLElement;

          // Prop-card stagger
          if (el.classList.contains("prop-card")) {
            const delay = Number(el.dataset.rfDelay) || 0;
            if (delay) setTimeout(() => el.classList.add("rf-vis"), delay);
            else el.classList.add("rf-vis");
          }
          // Stagger containers
          else if (el.hasAttribute("data-rf-stagger")) {
            el.classList.add("rf-vis");
            Array.from(el.children).forEach((child, i) => {
              (child as HTMLElement).style.transitionDelay = i * 0.072 + "s";
            });
          }
          // Generic reveals
          else {
            el.classList.add("rf-vis");
          }

          revealObs.unobserve(el);
        }
      },
      { threshold: 0.06, rootMargin: "0px 0px -36px 0px" }
    );

    // Observe all reveal targets in one pass
    document
      .querySelectorAll(".rf-reveal, .rf-reveal-left, .rf-reveal-scale")
      .forEach((el) => revealObs.observe(el));
    document
      .querySelectorAll("[data-rf-stagger]")
      .forEach((el) => revealObs.observe(el));

    // Observe prop-cards
    const observeCards = () => {
      document.querySelectorAll<HTMLElement>(".prop-card:not([data-rf-observed])").forEach((el, i) => {
        el.dataset.rfObserved = "1";
        el.dataset.rfDelay = String(i * 55);
        revealObs.observe(el);
      });
    };
    observeCards();

    // Debounced MutationObserver for grid changes (not subtree — just direct children)
    let gridMutTimer: ReturnType<typeof setTimeout>;
    const gridMutObs = new MutationObserver(() => {
      clearTimeout(gridMutTimer);
      gridMutTimer = setTimeout(observeCards, 150);
    });
    const mainEl = document.querySelector("main");
    if (mainEl) gridMutObs.observe(mainEl, { childList: true, subtree: true });

    /* ── 4. Button ripple ───────────────────────────────────────── */
    const onButtonClick = (e: MouseEvent) => {
      const btn = (e.target as Element).closest("button");
      if (!btn || btn.disabled) return;
      const bg = getComputedStyle(btn).backgroundColor;
      if (bg === "rgba(0, 0, 0, 0)" || bg === "transparent") return;
      if (getComputedStyle(btn).position === "static")
        btn.style.position = "relative";
      btn.style.overflow = "hidden";
      const spot = document.createElement("span");
      spot.className = "rf-ripple-spot";
      const d = Math.max(btn.clientWidth, btn.clientHeight);
      const rect = btn.getBoundingClientRect();
      spot.style.cssText = `width:${d}px;height:${d}px;left:${
        e.clientX - rect.left - d / 2
      }px;top:${e.clientY - rect.top - d / 2}px;`;
      btn.appendChild(spot);
      spot.addEventListener("animationend", () => spot.remove());
    };
    document.addEventListener("click", onButtonClick);

    /* ── 5. Shimmer on primary buttons (deferred to idle) ─────── */
    const shimmerIdle = requestIdleCallback(() => {
      document.querySelectorAll<HTMLElement>("button, a").forEach((el) => {
        const bg = getComputedStyle(el).backgroundColor;
        if (bg === "rgb(186, 0, 54)" || bg === "rgb(27, 28, 28)") {
          el.classList.add("rf-shimmer");
        }
      });
    });

    /* ── 8. Number count-up ─────────────────────────────────────── */
    const countObs = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (!e.isIntersecting) return;
          const el = e.target as HTMLElement;
          const target = Number(el.dataset.rfCount);
          const dur = Number(el.dataset.rfCountDuration || 1600);
          const suffix = el.dataset.rfCountSuffix || "";
          const t0 = performance.now();
          const step = (now: number) => {
            const p = Math.min((now - t0) / dur, 1);
            const v = Math.round((1 - Math.pow(1 - p, 3)) * target);
            el.textContent = v.toLocaleString() + suffix;
            if (p < 1) requestAnimationFrame(step);
          };
          requestAnimationFrame(step);
          countObs.unobserve(el);
        });
      },
      { threshold: 0.5 }
    );
    document.querySelectorAll("[data-rf-count]").forEach((el) =>
      countObs.observe(el)
    );

    /* ── Portal section reveals ─────────────────────────────────── */
    const isCorePage = ["/", "/search", "/add", "/details", "/login", "/myown", "/favourite", "/edit"].some(
      (p) => pathname === p || pathname.startsWith(p + "/")
    );

    let sectionObs: IntersectionObserver | null = null;
    if (!isCorePage) {
      sectionObs = new IntersectionObserver(
        (entries) => {
          entries.forEach((e) => {
            if (!e.isIntersecting) return;
            e.target.classList.add("rf-vis");
            const kids = e.target.querySelectorAll(
              ":scope > .grid > *, :scope > .space-y-4 > *, :scope > .space-y-5 > *, :scope > .space-y-6 > *, :scope > .space-y-8 > *"
            );
            kids.forEach((kid, i) => {
              (kid as HTMLElement).style.opacity = "0";
              (kid as HTMLElement).style.transform = "translateY(20px)";
              (kid as HTMLElement).style.transition = `opacity .5s cubic-bezier(.22,1,.36,1) ${
                80 + i * 75
              }ms, transform .5s cubic-bezier(.22,1,.36,1) ${80 + i * 75}ms`;
              requestAnimationFrame(() =>
                requestAnimationFrame(() => {
                  (kid as HTMLElement).style.opacity = "1";
                  (kid as HTMLElement).style.transform = "none";
                })
              );
            });
            sectionObs!.unobserve(e.target);
          });
        },
        { threshold: 0.06, rootMargin: "0px 0px -30px 0px" }
      );
      document.querySelectorAll("main section").forEach((sec) => {
        sec.classList.add("rf-section-hide");
        sectionObs!.observe(sec);
      });
    }

    /* ── Cleanup ─────────────────────────────────────────────────── */
    return () => {
      clearTimeout(sparkleTimer1);
      clearInterval(sparkleTimer2);
      headerObs.disconnect();
      if (scrollRaf) cancelAnimationFrame(scrollRaf);
      window.removeEventListener("scroll", onScroll);
      document.removeEventListener("click", onButtonClick);
      cancelIdleCallback(shimmerIdle);
      clearTimeout(gridMutTimer);
      revealObs.disconnect();
      gridMutObs.disconnect();
      countObs.disconnect();
      sectionObs?.disconnect();
    };
  }, [pathname]);

  return null;
}
