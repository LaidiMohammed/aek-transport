"use client";

import { useEffect, useState } from "react";
import "leaflet/dist/leaflet.css";
import { MapContainer, TileLayer, Marker, Popup, useMap } from "react-leaflet";
import L from "leaflet";
import { ALGERIA_WILAYAS } from "@/lib/constants";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Select } from "@/components/ui/select";
import { Search } from "lucide-react";

interface MapMarker {
  id: string;
  lat: number;
  lng: number;
  label: string;
  type: "wilaya" | "search" | "station" | "bridge";
}

const wilayaIcon = L.divIcon({
  html: '<div style="width:12px;height:12px;border-radius:999px;background:#2563eb;border:2px solid #fff;box-shadow:0 0 10px rgba(37,99,235,0.6)"></div>',
  className: "",
  iconSize: [12, 12],
  iconAnchor: [6, 6],
});

const searchIcon = L.divIcon({
  html: '<div style="width:14px;height:14px;border-radius:999px;background:#f59e0b;border:2px solid #fff;box-shadow:0 0 10px rgba(245,158,11,0.6)"></div>',
  className: "",
  iconSize: [14, 14],
  iconAnchor: [7, 7],
});

const stationIcon = L.divIcon({
  html: '<div style="width:12px;height:12px;border-radius:4px;background:#10b981;border:2px solid #fff"></div>',
  className: "",
  iconSize: [12, 12],
  iconAnchor: [6, 6],
});

const bridgeIcon = L.divIcon({
  html: '<div style="width:12px;height:12px;border-radius:4px;background:#a855f7;border:2px solid #fff"></div>',
  className: "",
  iconSize: [12, 12],
  iconAnchor: [6, 6],
});

function FlyTo({ center, zoom }: { center: [number, number]; zoom: number }) {
  const map = useMap();
  useEffect(() => {
    map.flyTo(center, zoom, { duration: 1.2 });
  }, [center, zoom, map]);
  return null;
}

export function AlgeriaExplorer() {
  const [selectedWilaya, setSelectedWilaya] = useState(ALGERIA_WILAYAS[15].name); // Alger
  const [center, setCenter] = useState<[number, number]>([36.753, 3.059]);
  const [zoom, setZoom] = useState(6);
  const [markers, setMarkers] = useState<MapMarker[]>(() =>
    ALGERIA_WILAYAS.map((w) => ({ id: `w-${w.code}`, lat: w.lat, lng: w.lng, label: w.name, type: "wilaya" })),
  );
  const [query, setQuery] = useState("");
  const [searching, setSearching] = useState(false);
  const [loadingPois, setLoadingPois] = useState(false);

  function selectWilaya(name: string) {
    setSelectedWilaya(name);
    const w = ALGERIA_WILAYAS.find((x) => x.name === name);
    if (w) {
      setCenter([w.lat, w.lng]);
      setZoom(9);
    }
  }

  async function searchPlaces() {
    if (!query.trim()) return;
    setSearching(true);
    try {
      const url = `https://nominatim.openstreetmap.org/search?q=${encodeURIComponent(query + " Algérie")}&format=json&countrycodes=dz&limit=8`;
      const res = await fetch(url, { headers: { "Accept-Language": "fr" } });
      const data = await res.json();
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const newMarkers: MapMarker[] = data.map((d: any, i: number) => ({
        id: `s-${i}-${d.place_id}`,
        lat: parseFloat(d.lat),
        lng: parseFloat(d.lon),
        label: d.display_name,
        type: "search",
      }));
      setMarkers((prev) => [...prev.filter((m) => m.type !== "search"), ...newMarkers]);
      if (newMarkers.length > 0) {
        setCenter([newMarkers[0].lat, newMarkers[0].lng]);
        setZoom(12);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setSearching(false);
    }
  }

  async function loadPois() {
    setLoadingPois(true);
    try {
      const [lat, lng] = center;
      const queryStr = `[out:json][timeout:25];(node["amenity"~"fuel|mechanic|parking|hospital"](around:8000,${lat},${lng});way["bridge"](around:8000,${lat},${lng});node["highway"="bus_stop"](around:8000,${lat},${lng}););out center;`;
      const res = await fetch("https://overpass-api.de/api/interpreter", {
        method: "POST",
        body: queryStr,
      });
      const data = await res.json();
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const newMarkers: MapMarker[] = (data.elements || []).map((el: any, i: number) => {
        const la = el.lat ?? el.center?.lat;
        const lo = el.lon ?? el.center?.lon;
        const isBridge = el.tags?.bridge === "yes" || el.type === "way";
        const isFuel = el.tags?.amenity === "fuel";
        const isMechanic = el.tags?.amenity === "mechanic";
        const type: MapMarker["type"] = isBridge ? "bridge" : "station";
        const label = el.tags?.name || (isFuel ? "Station-service" : isMechanic ? "Mécanicien" : isBridge ? "Pont" : "Point d'intérêt");
        return { id: `poi-${i}-${el.id}`, lat: la, lng: lo, label, type };
      }).filter((m: MapMarker) => Number.isFinite(m.lat) && Number.isFinite(m.lng));
      setMarkers((prev) => [...prev.filter((m) => m.type === "wilaya"), ...newMarkers]);
    } catch (e) {
      console.error(e);
    } finally {
      setLoadingPois(false);
    }
  }

  function iconFor(type: MapMarker["type"]) {
    switch (type) {
      case "search":
        return searchIcon;
      case "station":
        return stationIcon;
      case "bridge":
        return bridgeIcon;
      default:
        return wilayaIcon;
    }
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-end gap-3">
        <div className="min-w-[200px] flex-1">
          <label className="text-xs font-medium text-muted-foreground">Wilaya</label>
          <Select value={selectedWilaya} onChange={(e) => selectWilaya(e.target.value)} className="mt-1">
            {ALGERIA_WILAYAS.map((w) => (
              <option key={w.code} value={w.name}>
                {w.code} — {w.name}
              </option>
            ))}
          </Select>
        </div>
        <div className="min-w-[240px] flex-1">
          <label className="text-xs font-medium text-muted-foreground">Rechercher un lieu / commune</label>
          <div className="mt-1 flex gap-2">
            <Input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Alger, Oran, Constantine…"
              onKeyDown={(e) => e.key === "Enter" && searchPlaces()}
            />
            <Button size="sm" onClick={searchPlaces} disabled={searching}>
              <Search className="h-4 w-4" />
            </Button>
          </div>
        </div>
        <Button variant="secondary" size="sm" onClick={loadPois} disabled={loadingPois}>
          {loadingPois ? "Chargement…" : "Ponts & stations à proximité"}
        </Button>
      </div>

      <div className="overflow-hidden rounded-2xl border border-border/60" style={{ height: 520 }}>
        <MapContainer center={center} zoom={zoom} scrollWheelZoom className="h-full w-full">
          <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" attribution="&copy; OpenStreetMap" />
          <FlyTo center={center} zoom={zoom} />
          {markers.map((m) => (
            <Marker key={m.id} position={[m.lat, m.lng]} icon={iconFor(m.type)}>
              <Popup>
                <div style={{ minWidth: 160 }}>
                  <strong>{m.label}</strong>
                  <br />
                  <span style={{ fontSize: 11, color: "#666" }}>
                    {m.type === "wilaya" ? "Chef-lieu de wilaya" : m.type === "bridge" ? "Pont" : m.type === "station" ? "Station / service" : "Résultat de recherche"}
                  </span>
                </div>
              </Popup>
            </Marker>
          ))}
        </MapContainer>
      </div>

      <div className="grid gap-3 sm:grid-cols-3">
        <Legend color="#2563eb" label="Wilayas (58)" />
        <Legend color="#f59e0b" label="Recherche" />
        <Legend color="#10b981" label="Stations / services" />
        <Legend color="#a855f7" label="Ponts" />
      </div>
    </div>
  );
}

function Legend({ color, label }: { color: string; label: string }) {
  return (
    <div className="flex items-center gap-2 text-sm text-muted-foreground">
      <span className="h-3 w-3 rounded-full" style={{ background: color }} />
      {label}
    </div>
  );
}
