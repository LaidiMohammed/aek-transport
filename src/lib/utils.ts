import { type ClassValue, clsx } from "clsx";
import { twMerge } from "tailwind-merge";
import { format, formatDistanceToNowStrict, isToday, isTomorrow } from "date-fns";
import { fr } from "date-fns/locale";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatCurrency(value: number, options?: { compact?: boolean }) {
  return new Intl.NumberFormat("fr-FR", {
    style: "currency",
    currency: "EUR",
    maximumFractionDigits: options?.compact ? 0 : 2,
    notation: options?.compact ? "compact" : "standard",
  }).format(value);
}

export function formatNumber(value: number) {
  return new Intl.NumberFormat("fr-FR").format(value);
}

export function formatDate(value: string | Date, pattern = "dd MMM yyyy") {
  const date = typeof value === "string" ? new Date(value) : value;
  if (Number.isNaN(date.getTime())) return "—";
  return format(date, pattern, { locale: fr });
}

export function formatDateTime(value: string | Date) {
  return formatDate(value, "dd MMM yyyy · HH:mm");
}

export function formatRelative(value: string | Date) {
  const date = typeof value === "string" ? new Date(value) : value;
  if (Number.isNaN(date.getTime())) return "—";
  if (isToday(date)) return "Aujourd’hui";
  if (isTomorrow(date)) return "Demain";
  return formatDistanceToNowStrict(date, { addSuffix: true, locale: fr });
}

export function initials(name: string) {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join("");
}

export function slugify(value: string) {
  return value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
}

export function absoluteUrl(path = "") {
  const base = process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";
  return `${base.replace(/\/$/, "")}${path.startsWith("/") ? path : `/${path}`}`;
}

export function getInitialsColor(seed: string) {
  const palettes = [
    "from-sky-400/30 to-blue-600/30 text-sky-200",
    "from-cyan-400/30 to-teal-600/30 text-cyan-200",
    "from-teal-400/30 to-emerald-600/30 text-teal-200",
    "from-emerald-400/30 to-green-600/30 text-emerald-200",
    "from-amber-400/30 to-orange-600/30 text-amber-200",
    "from-rose-400/30 to-pink-600/30 text-rose-200",
  ];
  let hash = 0;
  for (let i = 0; i < seed.length; i += 1) {
    hash = (hash * 31 + seed.charCodeAt(i)) % palettes.length;
  }
  return palettes[Math.abs(hash) % palettes.length];
}

export function clamp(value: number, min: number, max: number) {
  return Math.min(Math.max(value, min), max);
}
