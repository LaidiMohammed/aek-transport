"use client";

import "leaflet/dist/leaflet.css";
import { MapContainer, TileLayer, Marker, Popup } from "react-leaflet";
import L from "leaflet";
import type { DriverLocation } from "@/lib/data";

const driverIcon = L.divIcon({
  html: '<div style="width:16px;height:16px;border-radius:999px;background:#38bdf8;border:2px solid #fff;box-shadow:0 0 14px rgba(56,189,248,0.7)"></div>',
  className: "",
  iconSize: [16, 16],
  iconAnchor: [8, 8],
});

export default function FleetMap({ locations }: { locations: DriverLocation[] }) {
  const center =
    locations.length > 0
      ? { lat: locations.reduce((s, l) => s + l.lat, 0) / locations.length, lng: locations.reduce((s, l) => s + l.lng, 0) / locations.length }
      : { lat: 46.6, lng: 2.2 };

  return (
    <div className="overflow-hidden rounded-2xl border border-border/60" style={{ height: 420 }}>
      <MapContainer center={[center.lat, center.lng]} zoom={5.5} scrollWheelZoom className="h-full w-full">
        <TileLayer url="https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png" attribution="&copy; OpenStreetMap &copy; CARTO" />
        {locations.map((loc) => (
          <Marker key={loc.driverId} position={[loc.lat, loc.lng]} icon={driverIcon}>
            <Popup>
              <div style={{ minWidth: 180 }}>
                <strong>{loc.driverName}</strong>
                <br />
                {loc.trackingNumber}
                <br />
                {loc.origin} → {loc.destination}
                <br />
                {loc.vehicleLabel ?? "—"}
              </div>
            </Popup>
          </Marker>
        ))}
      </MapContainer>
    </div>
  );
}
