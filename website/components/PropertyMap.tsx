"use client";

import { MapContainer, TileLayer, Marker, Circle, ZoomControl } from "react-leaflet";
import L from "leaflet";

/* Custom pin icon — no image files needed */
const pinIcon = L.divIcon({
  className: "",
  html: `
    <div style="position:relative;width:40px;height:40px;display:flex;align-items:center;justify-content:center;">
      <div style="width:36px;height:36px;background:linear-gradient(135deg,#ba0036,#FF385C);border-radius:50% 50% 50% 0;transform:rotate(-45deg);border:3px solid white;box-shadow:0 6px 20px rgba(186,0,54,0.55);"></div>
      <div style="position:absolute;width:10px;height:10px;background:white;border-radius:50%;top:50%;left:50%;transform:translate(-50%,-56%);"></div>
    </div>
  `,
  iconSize: [40, 48],
  iconAnchor: [20, 48],
  popupAnchor: [0, -50],
});

interface Props {
  lat: number;
  lng: number;
  title: string;
  location: string;
}

export default function PropertyMap({ lat, lng, title, location }: Props) {
  return (
    <div style={{ position: "relative", borderRadius: "1.25rem", overflow: "hidden", boxShadow: "0 8px 32px rgba(0,0,0,0.1)" }}>
      <MapContainer
        center={[lat, lng]}
        zoom={14}
        style={{ height: 320, width: "100%" }}
        zoomControl={false}
        scrollWheelZoom={true}
        attributionControl={false}
        preferCanvas={true}
      >
        <TileLayer
          url="https://tile.openstreetmap.org/{z}/{x}/{y}.png"
          maxZoom={19}
          keepBuffer={4}
          updateWhenIdle={false}
          updateWhenZooming={false}
          crossOrigin="anonymous"
        />

        {/* Soft radius circle */}
        <Circle
          center={[lat, lng]}
          radius={280}
          pathOptions={{
            color: "#FF385C",
            fillColor: "#FF385C",
            fillOpacity: 0.12,
            weight: 2,
            dashArray: "6 5",
          }}
        />

        <Marker position={[lat, lng]} icon={pinIcon} />
        <ZoomControl position="bottomright" />
      </MapContainer>

      {/* Location pill overlay */}
      <div style={{
        position: "absolute", top: 14, left: 14, zIndex: 800,
        display: "flex", alignItems: "center", gap: 6,
        background: "white", borderRadius: "999px", padding: "6px 14px 6px 8px",
        boxShadow: "0 4px 16px rgba(0,0,0,0.14)", pointerEvents: "none",
      }}>
        <div style={{
          width: 26, height: 26, borderRadius: "50%",
          background: "linear-gradient(135deg,#ba0036,#FF385C)",
          display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0,
        }}>
          <span className="material-symbols-outlined text-white" style={{ fontSize: 14, fontVariationSettings: "'FILL' 1" }}>
            location_on
          </span>
        </div>
        <div>
          <p style={{ fontSize: 11, fontWeight: 800, color: "#111", margin: 0, lineHeight: 1.1 }}>{title}</p>
          <p style={{ fontSize: 10, color: "#999", margin: 0, lineHeight: 1.2 }}>{location}</p>
        </div>
      </div>

      {/* Attribution */}
      <div style={{ position: "absolute", bottom: 6, left: 8, zIndex: 800, fontSize: 9, color: "#aaa", pointerEvents: "none" }}>
        © <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener noreferrer" style={{ color: "#aaa", pointerEvents: "auto" }}>OpenStreetMap</a>
      </div>
    </div>
  );
}
