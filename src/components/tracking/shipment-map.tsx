"use client";

import "leaflet/dist/leaflet.css";
import { MapContainer, TileLayer, Marker, Polyline } from "react-leaflet";
import L from "leaflet";
import { getRoute } from "@/lib/geo";

export default function ShipmentMap({
  origin,
  destination,
  height = 240,
  interactive = true,
}: {
  origin: string;
  destination: string;
  height?: number;
  interactive?: boolean;
}) {
  const route = getRoute(origin, destination);
  if (!route) {
    return (
      <div className="flex items-center justify-center rounded-2xl border border-border/60 bg-white/[0.02] text-sm text-muted-foreground" style={{ height }}>
        Carte indisponible
      </div>
    );
  }

  const fromIcon = L.divIcon({
    html: '<div style="width:14px;height:14px;border-radius:999px;background:#34d399;border:2px solid #fff;box-shadow:0 0 12px rgba(52,211,153,0.6)"></div>',
    className: "",
    iconSize: [14, 14],
    iconAnchor: [7, 7],
  });
  const toIcon = L.divIcon({
    html: '<div style="width:14px;height:14px;border-radius:999px;background:#38bdf8;border:2px solid #fff;box-shadow:0 0 12px rgba(56,189,248,0.6)"></div>',
    className: "",
    iconSize: [14, 14],
    iconAnchor: [7, 7],
  });

  return (
    <div className="overflow-hidden rounded-2xl border border-border/60" style={{ height }}>
      <MapContainer
        center={[route.center.lat, route.center.lng]}
        zoom={6}
        scrollWheelZoom={interactive}
        dragging={interactive}
        className="h-full w-full"
      >
        <TileLayer
          url="https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png"
          attribution='&copy; OpenStreetMap &copy; CARTO'
        />
        <Marker position={[route.from.lat, route.from.lng]} icon={fromIcon} />
        <Marker position={[route.to.lat, route.to.lng]} icon={toIcon} />
        <Polyline
          positions={[
            [route.from.lat, route.from.lng],
            [route.to.lat, route.to.lng],
          ]}
          pathOptions={{ color: "#38bdf8", weight: 3, dashArray: "8 8", opacity: 0.8 }}
        />
      </MapContainer>
    </div>
  );
}
