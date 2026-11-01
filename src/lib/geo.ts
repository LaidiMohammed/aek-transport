import { CITIES } from "@/lib/constants";

export function getCityCoordinates(city: string) {
  const key = Object.keys(CITIES).find(
    (name) => name.toLowerCase() === city.trim().toLowerCase(),
  );
  return key ? CITIES[key] : null;
}

export function getRoute(cityA: string, cityB: string) {
  const a = getCityCoordinates(cityA);
  const b = getCityCoordinates(cityB);
  if (!a || !b) return null;
  return {
    from: { ...a, name: cityA },
    to: { ...b, name: cityB },
    center: {
      lat: (a.lat + b.lat) / 2,
      lng: (a.lng + b.lng) / 2,
    },
  };
}

export function haversineKm(
  a: { lat: number; lng: number },
  b: { lat: number; lng: number },
) {
  const earthRadius = 6371;
  const dLat = toRad(b.lat - a.lat);
  const dLng = toRad(b.lng - a.lng);
  const lat1 = toRad(a.lat);
  const lat2 = toRad(b.lat);
  const h =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(lat1) * Math.cos(lat2) * Math.sin(dLng / 2) ** 2;
  return Math.round(2 * earthRadius * Math.asin(Math.sqrt(h)));
}

export function estimateRoute(cityA: string, cityB: string) {
  const route = getRoute(cityA, cityB);
  if (!route) return null;
  const distance = haversineKm(route.from, route.to);
  const hours = Math.max(1, Math.round((distance / 75) * 10) / 10);
  return { distance, hours, ...route };
}

function toRad(degrees: number) {
  return (degrees * Math.PI) / 180;
}
