"use client";

import { useEffect, useRef } from "react";
import { useAppStore } from "@/store/useAppStore";
import type { Property } from "@/types";

interface Props {
  open: boolean;
  onClose: () => void;
  properties?: Property[];
}

export default function MapModal({ open, onClose, properties: STATIC_PROPERTIES = [] }: Props) {
  const lang = useAppStore((s) => s.lang);
  const t = (en: string, ar: string) => (lang === "ar" ? ar : en);
  const mapRef = useRef<import("leaflet").Map | null>(null);

  /* ── Build the Leaflet map once the modal is visible ── */
  useEffect(() => {
    if (!open) return;

    let cancelled = false;

    async function initMap() {
      if (mapRef.current) {
        mapRef.current.invalidateSize();
        return;
      }

      const L = (await import("leaflet")).default;
      if (cancelled) return;

      const el = document.getElementById("rf-leaflet-map");
      if (!el) return;

      const map = L.map(el, { zoomControl: false }).setView([31.9566, 35.9457], 10);
      mapRef.current = map;

      L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
        maxZoom: 19,
        keepBuffer: 4,
        updateWhenIdle: false,
        updateWhenZooming: false,
        crossOrigin: "anonymous",
      }).addTo(map);

      L.control.zoom({ position: "bottomright" }).addTo(map);

      /* ── Pre-filter properties with coordinates, then batch-add markers ── */
      const geoProperties = STATIC_PROPERTIES.filter((p) => p.lat && p.lng);
      const bounds: [number, number][] = [];

      for (const p of geoProperties) {
        const icon = L.divIcon({
          className: "",
          html: `<div style="
            display:inline-flex;align-items:center;justify-content:center;
            background:linear-gradient(135deg,#ba0036,#FF385C);
            color:white;font-weight:800;font-size:11px;font-family:'Plus Jakarta Sans',sans-serif;
            padding:5px 11px;border-radius:999px;
            white-space:nowrap;
            border:2.5px solid white;
            box-shadow:0 4px 14px rgba(186,0,54,0.45);
            cursor:pointer;
          ">${p.priceLabel}</div>`,
          iconSize: undefined as unknown as [number, number],
          iconAnchor: [0, 0],
          popupAnchor: [60, 0],
        });

        const pricePeriodAr = p.pricePeriod === "/ month" ? "/ شهر"
          : p.pricePeriod === "/ night" ? "/ ليلة"
          : "/ يوم";
        const displayPeriod = lang === "ar" ? pricePeriodAr : p.pricePeriod;
        const displayTitle  = lang === "ar" ? p.titleAr    : p.title;
        const displayLoc    = lang === "ar" ? p.locationAr : p.location;

        const popup = L.popup({
          maxWidth: 240,
          minWidth: 220,
          offset: [0, 0],
          className: "rentify-popup",
        }).setContent(`
          <a href="/details/${p.id}" style="display:block;text-decoration:none;color:inherit;">
            <img src="${p.img}" alt="" loading="lazy" style="width:100%;height:120px;object-fit:cover;border-radius:10px 10px 0 0;display:block;max-width:none;" />
            <div style="padding:10px 12px 12px;">
              <div style="font-weight:800;font-size:13px;color:#111;margin-bottom:2px;line-height:1.3;">${displayTitle}</div>
              <div style="font-size:11px;color:#888;margin-bottom:7px;">${displayLoc}</div>
              <div style="display:flex;align-items:center;justify-content:space-between;">
                <div>
                  <span style="font-weight:800;font-size:13px;color:#ba0036;">${p.priceLabel}</span>
                  <span style="font-size:10px;color:#aaa;"> ${displayPeriod}</span>
                </div>
                <div style="display:flex;align-items:center;gap:3px;">
                  <span class="material-symbols-outlined" style="font-size:12px;color:#FF385C;font-variation-settings:'FILL' 1;">star</span>
                  <span style="font-size:12px;font-weight:700;color:#333;">${(p.rating ?? 4.90).toFixed(2)}</span>
                </div>
              </div>
            </div>
          </a>
        `);

        L.marker([p.lat!, p.lng!], { icon }).bindPopup(popup).addTo(map);
        bounds.push([p.lat!, p.lng!]);
      }

      if (bounds.length) map.fitBounds(L.latLngBounds(bounds), { padding: [48, 48] });
    }

    const raf = requestAnimationFrame(() => initMap());
    return () => {
      cancelled = true;
      cancelAnimationFrame(raf);
    };
  }, [open, lang]);

  /* ── Lock body scroll when open ── */
  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    return () => { document.body.style.overflow = ""; };
  }, [open]);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-[200] flex items-center justify-center p-4">
      {/* Backdrop */}
      <div className="absolute inset-0 bg-black/50 backdrop-blur-sm" onClick={onClose} />

      {/* Panel */}
      <div className="relative bg-white rounded-3xl shadow-[0_24px_60px_rgba(0,0,0,0.22)] flex flex-col overflow-hidden w-full max-w-5xl h-[80vh]"
        style={{ animation: "modalIn .25s cubic-bezier(.34,1.56,.64,1) forwards" }}>

        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 bg-white border-b border-zinc-100 shrink-0 z-10">
          <div className="flex items-center gap-3">
            <div style={{
              width: 34, height: 34, borderRadius: "50%",
              background: "linear-gradient(135deg,#ba0036,#FF385C)",
              display: "flex", alignItems: "center", justifyContent: "center",
              boxShadow: "0 3px 10px rgba(186,0,54,0.35)",
            }}>
              <span className="material-symbols-outlined text-white" style={{ fontSize: 18, fontVariationSettings: "'FILL' 1" }}>map</span>
            </div>
            <div>
              <p className="font-extrabold text-sm text-zinc-900 leading-tight" style={{ fontFamily: "var(--font-headline)" }}>
                {t("Explore on Map", "استكشف على الخريطة")}
              </p>
              <p className="text-xs text-zinc-400">{STATIC_PROPERTIES.length} {t("properties across Jordan", "عقار في الأردن")}</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="w-9 h-9 rounded-full bg-zinc-100 hover:bg-zinc-200 transition-colors flex items-center justify-center"
          >
            <span className="material-symbols-outlined text-xl">close</span>
          </button>
        </div>

        {/* Map container */}
        <div id="rf-leaflet-map" className="flex-1 w-full" />

        {/* Attribution */}
        <div className="absolute bottom-3 left-4 z-[500] text-[9px] text-zinc-400 pointer-events-none">
          © <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener noreferrer" className="pointer-events-auto">OpenStreetMap</a>
        </div>
      </div>
    </div>
  );
}
