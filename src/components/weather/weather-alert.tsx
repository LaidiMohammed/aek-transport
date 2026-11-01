"use client";

import { useEffect, useState } from "react";
import { CITIES, ALGERIA_WILAYAS } from "@/lib/constants";
import { CloudSnow, CloudRain, Wind, Sun, Cloud, AlertTriangle } from "lucide-react";

interface WeatherData {
  temperature: number;
  windSpeed: number;
  weatherCode: number;
}

const WMO: Record<number, string> = {
  0: "Ciel dégagé",
  1: "Plutôt dégagé",
  2: "Partiellement nuageux",
  3: "Couvert",
  45: "Brouillard",
  48: "Brouillard givrant",
  51: "Bruine légère",
  53: "Bruine modérée",
  55: "Bruine dense",
  61: "Pluie légère",
  63: "Pluie modérée",
  65: "Pluie forte",
  71: "Neige légère",
  73: "Neige modérée",
  75: "Neige forte",
  77: "Grains de neige",
  80: "Averses légères",
  81: "Averses modérées",
  82: "Averses violentes",
  85: "Averses de neige légères",
  86: "Averses de neige fortes",
  95: "Orage",
  96: "Orage avec grêle",
  99: "Orage violent",
};

function getCoords(city: string) {
  const c = Object.values(CITIES).find((x) => x.label.toLowerCase() === city.toLowerCase());
  if (c) return { lat: c.lat, lng: c.lng };
  const w = ALGERIA_WILAYAS.find((x) => x.name.toLowerCase() === city.toLowerCase());
  if (w) return { lat: w.lat, lng: w.lng };
  return null;
}

function isSnow(code: number) {
  return [71, 73, 75, 77, 85, 86].includes(code);
}
function isRain(code: number) {
  return [61, 63, 65, 80, 81, 82, 51, 53, 55].includes(code);
}
function isFog(code: number) {
  return [45, 48].includes(code);
}

export function WeatherAlert({ city }: { city: string }) {
  const [data, setData] = useState<WeatherData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const coords = getCoords(city);
    if (!coords) {
      setError("Coordonnées inconnues");
      setLoading(false);
      return;
    }
    let cancelled = false;
    async function load() {
      try {
        const url = `https://api.open-meteo.com/v1/forecast?latitude=${coords!.lat}&longitude=${coords!.lng}&current=temperature_2m,weather_code,wind_speed_10m`;
        const res = await fetch(url);
        if (!res.ok) throw new Error("Météo indisponible");
        const json = await res.json();
        if (cancelled) return;
        setData({
          temperature: json.current.temperature_2m,
          windSpeed: json.current.wind_speed_10m,
          weatherCode: json.current.weather_code,
        });
      } catch (e) {
        if (!cancelled) setError(e instanceof Error ? e.message : "Erreur");
      } finally {
        if (!cancelled) setLoading(false);
      }
    }
    load();
    return () => {
      cancelled = true;
    };
  }, [city]);

  if (loading) {
    return (
      <div className="rounded-2xl border border-border/60 bg-white/[0.02] p-3 text-xs text-muted-foreground">
        Chargement de la météo pour {city}…
      </div>
    );
  }
  if (error || !data) {
    return (
      <div className="rounded-2xl border border-border/60 bg-white/[0.02] p-3 text-xs text-muted-foreground">
        Météo indisponible pour {city}.
      </div>
    );
  }

  const snow = isSnow(data.weatherCode);
  const rain = isRain(data.weatherCode);
  const fog = isFog(data.weatherCode);
  const strongWind = data.windSpeed > 50;
  const warning = snow || rain || fog || strongWind;

  const Icon = snow ? CloudSnow : rain ? CloudRain : fog ? Cloud : strongWind ? Wind : data.weatherCode === 0 ? Sun : Cloud;

  const advice = snow
    ? "Neige : réduisez la vitesse, augmentez les distances, équipez les chaînes si nécessaire."
    : rain
      ? "Pluie : surfaces glissantes, freinage anticipé, visibilité réduite."
      : fog
        ? "Brouillard : feux de croisement + antibrouillard, vitesse très réduite."
        : strongWind
          ? "Vent fort : attention aux rafales, surtout à vide ou avec remorque."
          : "Conditions favorables. Bonne route.";

  return (
    <div
      className={`rounded-2xl border p-4 ${
        warning
          ? "border-amber-300/30 bg-amber-400/10"
          : "border-emerald-300/30 bg-emerald-400/10"
      }`}
    >
      <div className="flex items-center gap-3">
        <Icon className={`h-6 w-6 ${warning ? "text-amber-300" : "text-emerald-300"}`} />
        <div className="flex-1">
          <p className="text-sm font-semibold">
            {city} · {WMO[data.weatherCode] ?? "Conditions"} · {Math.round(data.temperature)}°C
          </p>
          <p className="text-xs text-muted-foreground">Vent : {Math.round(data.windSpeed)} km/h</p>
        </div>
        {warning && <AlertTriangle className="h-5 w-5 text-amber-300" />}
      </div>
      <p className={`mt-3 text-sm ${warning ? "text-amber-200" : "text-emerald-200"}`}>{advice}</p>
    </div>
  );
}
