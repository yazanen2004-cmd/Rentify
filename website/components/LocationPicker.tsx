"use client";

import { useState, useEffect, useRef } from "react";
import { MapContainer, TileLayer, Marker, useMapEvents, useMap } from "react-leaflet";
import L from "leaflet";
import "leaflet/dist/leaflet.css";

// Fix default marker icon
const markerIcon = new L.Icon({
  iconUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png",
  iconRetinaUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png",
  shadowUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png",
  iconSize: [25, 41],
  iconAnchor: [12, 41],
});

// Jordan city centers for quick navigation
const CITY_CENTERS: Record<string, [number, number]> = {
  Amman: [31.9539, 35.9106],
  Irbid: [32.5568, 35.8469],
  Zarqa: [32.0728, 36.0880],
  Aqaba: [29.5267, 35.0078],
  Madaba: [31.7160, 35.7939],
  Salt: [32.0392, 35.7272],
  Jerash: [32.2747, 35.8961],
  Ajloun: [32.3326, 35.7516],
  Karak: [31.1853, 35.7048],
  Tafilah: [30.8375, 35.6044],
  "Ma'an": [30.1962, 35.7341],
  Mafraq: [32.3422, 36.2080],
};

function MapClickHandler({ onLocationSelect }: { onLocationSelect: (lat: number, lng: number) => void }) {
  useMapEvents({
    click(e) {
      onLocationSelect(e.latlng.lat, e.latlng.lng);
    },
  });
  return null;
}

function FlyToCity({ city, skip }: { city: string; skip: boolean }) {
  const map = useMap();
  const prevCity = useRef(city);

  useEffect(() => {
    if (!skip && city && city !== prevCity.current && CITY_CENTERS[city]) {
      map.flyTo(CITY_CENTERS[city], 13, { duration: 1 });
    }
    prevCity.current = city;
  }, [city, skip, map]);

  return null;
}

function FlyToPoint({ lat, lng }: { lat: number | null; lng: number | null }) {
  const map = useMap();
  const prev = useRef<string>("");

  useEffect(() => {
    const key = `${lat},${lng}`;
    if (lat && lng && key !== prev.current) {
      map.flyTo([lat, lng], 16, { duration: 1 });
      prev.current = key;
    }
  }, [lat, lng, map]);

  return null;
}

interface LocationPickerProps {
  lat: number | null;
  lng: number | null;
  city: string;
  onLocationSelect: (lat: number, lng: number) => void;
  onAddressResolved?: (city: string, street: string) => void;
  lang: string;
}

// Map Nominatim city names to our city options
const CITY_NAME_MAP: Record<string, string> = {
  amman: "Amman", "عمان": "Amman",
  irbid: "Irbid", "إربد": "Irbid",
  zarqa: "Zarqa", "الزرقاء": "Zarqa",
  aqaba: "Aqaba", "العقبة": "Aqaba",
  madaba: "Madaba", "مادبا": "Madaba",
  salt: "Salt", "السلط": "Salt", "as-salt": "Salt",
  jerash: "Jerash", "جرش": "Jerash",
  ajloun: "Ajloun", "عجلون": "Ajloun",
  karak: "Karak", "الكرك": "Karak", "al-karak": "Karak",
  tafilah: "Tafilah", "الطفيلة": "Tafilah", tafila: "Tafilah",
  "ma'an": "Ma'an", "معان": "Ma'an", maan: "Ma'an",
  mafraq: "Mafraq", "المفرق": "Mafraq", "al-mafraq": "Mafraq",
};

async function reverseGeocode(lat: number, lng: number, lang: string): Promise<{ city: string; street: string } | null> {
  try {
    const res = await fetch(
      `https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lng}&accept-language=${lang}&addressdetails=1`,
      { headers: { "User-Agent": "Rentify/1.0" } }
    );
    if (!res.ok) return null;
    const data = await res.json();
    const addr = data.address || {};

    // Build street name from available fields
    const streetParts = [addr.road, addr.neighbourhood, addr.suburb, addr.quarter].filter(Boolean);
    const street = streetParts.join(", ") || addr.display_name?.split(",")[0] || "";

    // Match city — try multiple address fields
    const candidates = [addr.city, addr.town, addr.state, addr.state_district, addr.county]
      .filter(Boolean)
      .map((s: string) => s.toLowerCase());

    let city = "";
    for (const candidate of candidates) {
      // Direct match
      if (CITY_NAME_MAP[candidate]) { city = CITY_NAME_MAP[candidate]; break; }
      // Strip "al ", "al-", "as-" prefix
      const stripped = candidate.replace(/^(al[- ]|as[- ])/, "");
      if (CITY_NAME_MAP[stripped]) { city = CITY_NAME_MAP[stripped]; break; }
      // Check if any key is contained in the candidate
      for (const [key, val] of Object.entries(CITY_NAME_MAP)) {
        if (candidate.includes(key) || key.includes(candidate)) { city = val; break; }
      }
      if (city) break;
    }

    return { city, street };
  } catch {
    return null;
  }
}

export default function LocationPicker({ lat, lng, city, onLocationSelect, onAddressResolved, lang }: LocationPickerProps) {
  const [locating, setLocating] = useState(false);
  const skipCityFlyRef = useRef(false);
  const t = (en: string, ar: string) => (lang === "ar" ? ar : en);

  const defaultCenter: [number, number] = city && CITY_CENTERS[city]
    ? CITY_CENTERS[city]
    : [31.9539, 35.9106]; // Default: Amman

  const resolveAddress = async (latitude: number, longitude: number) => {
    if (!onAddressResolved) return;
    const result = await reverseGeocode(latitude, longitude, lang);
    if (result) {
      skipCityFlyRef.current = true;
      onAddressResolved(result.city, result.street);
      // Reset flag after a short delay so manual dropdown changes still work
      setTimeout(() => { skipCityFlyRef.current = false; }, 500);
    }
  };

  const handleLocationSelected = (latitude: number, longitude: number) => {
    onLocationSelect(latitude, longitude);
    resolveAddress(latitude, longitude);
  };

  const handleGetCurrentLocation = () => {
    if (!navigator.geolocation) {
      alert(t("Geolocation is not supported by your browser.", "المتصفح لا يدعم تحديد الموقع."));
      return;
    }

    setLocating(true);
    navigator.geolocation.getCurrentPosition(
      (position) => {
        handleLocationSelected(position.coords.latitude, position.coords.longitude);
        setLocating(false);
      },
      (error) => {
        setLocating(false);
        if (error.code === error.PERMISSION_DENIED) {
          alert(t("Location access denied. Please enable location in your browser settings.", "تم رفض الوصول للموقع. يرجى تفعيل الموقع في إعدادات المتصفح."));
        } else {
          alert(t("Could not get your location. Please try again or select on the map.", "تعذر تحديد موقعك. حاول مرة أخرى أو اختر على الخريطة."));
        }
      },
      { enableHighAccuracy: true, timeout: 10000, maximumAge: 0 }
    );
  };

  return (
    <div className="flex flex-col gap-3">
      {/* GPS Button */}
      <button
        type="button"
        onClick={handleGetCurrentLocation}
        disabled={locating}
        className="flex items-center justify-center gap-2 border border-zinc-300 rounded-xl px-4 py-3 text-sm font-semibold hover:border-[#ba0036] hover:text-[#ba0036] transition-colors disabled:opacity-50"
      >
        {locating ? (
          <>
            <span className="w-4 h-4 border-2 border-zinc-400 border-t-transparent rounded-full animate-spin" />
            {t("Getting your location...", "جارٍ تحديد موقعك...")}
          </>
        ) : (
          <>
            <span className="material-symbols-outlined text-lg">my_location</span>
            {t("Use my current location", "استخدم موقعي الحالي")}
          </>
        )}
      </button>

      {/* Map */}
      <div className="rounded-xl overflow-hidden border border-zinc-200 shadow-sm" style={{ height: 300 }}>
        <MapContainer
          center={lat && lng ? [lat, lng] : defaultCenter}
          zoom={lat && lng ? 16 : 12}
          style={{ height: "100%", width: "100%" }}
          scrollWheelZoom={true}
        >
          <TileLayer
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          />
          <MapClickHandler onLocationSelect={handleLocationSelected} />
          <FlyToCity city={city} skip={skipCityFlyRef.current} />
          <FlyToPoint lat={lat} lng={lng} />
          {lat && lng && <Marker position={[lat, lng]} icon={markerIcon} />}
        </MapContainer>
      </div>

      {/* Coordinates display */}
      {lat && lng && (
        <p className="text-xs text-zinc-400 flex items-center gap-1">
          <span className="material-symbols-outlined text-sm">pin_drop</span>
          {lat.toFixed(6)}, {lng.toFixed(6)}
        </p>
      )}

      <p className="text-xs text-zinc-400">
        {t("Click on the map to set the exact location, or use GPS.", "انقر على الخريطة لتحديد الموقع الدقيق، أو استخدم GPS.")}
      </p>
    </div>
  );
}
