import type { FuelLevel, InvoiceStatus, ShipmentStatus, UserRole, VehicleStatus } from "@/lib/types";

export const APP_NAME = "NexTrans";
export const APP_TAGLINE = "Transport & Logistics ERP";
export const VAT_RATE = 0.2;

export const DEMO_PASSWORD = "Demo1234!";

export const DEMO_ACCOUNTS = [
  { label: "Administrateur", email: "admin@nextrans.demo", role: "admin" as UserRole },
  { label: "Chauffeur", email: "driver@nextrans.demo", role: "driver" as UserRole },
  { label: "Client", email: "client@nextrans.demo", role: "client" as UserRole },
];

export const ROLE_LABELS: Record<UserRole, string> = {
  admin: "Administrateur",
  driver: "Chauffeur",
  client: "Client / Expéditeur",
};

export const ROLE_HOME: Record<UserRole, string> = {
  admin: "/dashboard",
  driver: "/driver",
  client: "/client",
};

export const SHIPMENT_STATUS_LABELS: Record<ShipmentStatus, string> = {
  pending: "En attente",
  picked_up: "Pris en charge",
  in_transit: "En transit",
  delivered: "Livré",
  cancelled: "Annulé",
};

export const SHIPMENT_STATUS_TONES: Record<ShipmentStatus, string> = {
  pending: "border-amber-300/25 bg-amber-400/10 text-amber-200",
  picked_up: "border-sky-300/25 bg-sky-400/10 text-sky-200",
  in_transit: "border-blue-300/25 bg-blue-500/10 text-blue-200",
  delivered: "border-emerald-300/25 bg-emerald-400/10 text-emerald-200",
  cancelled: "border-rose-300/25 bg-rose-400/10 text-rose-200",
};

export const VEHICLE_STATUS_LABELS: Record<VehicleStatus, string> = {
  available: "Disponible",
  in_transit: "En mission",
  maintenance: "Maintenance",
};

export const VEHICLE_STATUS_TONES: Record<VehicleStatus, string> = {
  available: "border-emerald-300/25 bg-emerald-400/10 text-emerald-200",
  in_transit: "border-sky-300/25 bg-sky-400/10 text-sky-200",
  maintenance: "border-amber-300/25 bg-amber-400/10 text-amber-200",
};

export const INVOICE_STATUS_LABELS: Record<InvoiceStatus, string> = {
  draft: "Brouillon",
  sent: "Envoyée",
  paid: "Payée",
  overdue: "En retard",
  cancelled: "Annulée",
};

export const INVOICE_STATUS_TONES: Record<InvoiceStatus, string> = {
  draft: "border-white/15 bg-white/5 text-white/60",
  sent: "border-sky-300/25 bg-sky-400/10 text-sky-200",
  paid: "border-emerald-300/25 bg-emerald-400/10 text-emerald-200",
  overdue: "border-rose-300/25 bg-rose-400/10 text-rose-200",
  cancelled: "border-white/10 bg-white/5 text-white/40",
};

export const FUEL_LEVEL_LABELS: Record<FuelLevel, string> = {
  empty: "Vide",
  quarter: "1/4",
  half: "1/2",
  three_quarters: "3/4",
  full: "Plein",
};

export const FUEL_LEVEL_VALUES: Record<FuelLevel, number> = {
  empty: 5,
  quarter: 25,
  half: 50,
  three_quarters: 75,
  full: 100,
};

export const CITIES: Record<string, { lat: number; lng: number; label: string }> = {
  Paris: { lat: 48.8566, lng: 2.3522, label: "Paris" },
  Lyon: { lat: 45.764, lng: 4.8357, label: "Lyon" },
  Marseille: { lat: 43.2965, lng: 5.3698, label: "Marseille" },
  Bordeaux: { lat: 44.8378, lng: -0.5792, label: "Bordeaux" },
  Lille: { lat: 50.6292, lng: 3.0573, label: "Lille" },
  Toulouse: { lat: 43.6047, lng: 1.4442, label: "Toulouse" },
  Nantes: { lat: 47.2184, lng: -1.5536, label: "Nantes" },
  Strasbourg: { lat: 48.5734, lng: 7.7521, label: "Strasbourg" },
  Rennes: { lat: 48.1173, lng: -1.6778, label: "Rennes" },
  Nice: { lat: 43.7102, lng: 7.262, label: "Nice" },
  Grenoble: { lat: 45.1885, lng: 5.7245, label: "Grenoble" },
  Dijon: { lat: 47.322, lng: 5.0415, label: "Dijon" },
};

export const CITY_NAMES = Object.keys(CITIES);

export const VEHICLE_TYPES = [
  "tracteur",
  "porteur",
  "utilitaire",
  "frigorifique",
  "citerne",
] as const;

// ---------------------------------------------------------------------------
// Assistance routière
// ---------------------------------------------------------------------------
export interface ServiceStation {
  id: string;
  city: string;
  name: string;
  type: "mecanicien" | "carburant" | "pneus" | "remorquage";
  address: string;
  phone: string;
  hours: string;
}

export const SERVICE_STATIONS: ServiceStation[] = [
  { id: "st_paris_1", city: "Paris", name: "Garage du périphérique", type: "mecanicien", address: "Porte de la Chapelle, 75018 Paris", phone: "+33 1 42 00 11 22", hours: "24/7" },
  { id: "st_paris_2", city: "Paris", name: "TotalEnergies A1", type: "carburant", address: "A1, 93000 Bobigny", phone: "+33 1 48 00 22 33", hours: "24/7" },
  { id: "st_lyon_1", city: "Lyon", name: "Renault Trucks Service", type: "mecanicien", address: "Rue Marietton, 69009 Lyon", phone: "+33 4 72 00 33 44", hours: "07:00-20:00" },
  { id: "st_lyon_2", city: "Lyon", name: "Shell Autoroute A7", type: "carburant", address: "A7, 69200 Vénissieux", phone: "+33 4 78 00 44 55", hours: "24/7" },
  { id: "st_marseille_1", city: "Marseille", name: "Iveco Service Méditerranée", type: "mecanicien", address: "Rue de Lyon, 13015 Marseille", phone: "+33 4 91 00 55 66", hours: "08:00-19:00" },
  { id: "st_marseille_2", city: "Marseille", name: "BP A50", type: "carburant", address: "A50, 13011 Marseille", phone: "+33 4 91 00 66 77", hours: "24/7" },
];

export const SERVICE_STATION_TYPE_LABELS: Record<ServiceStation["type"], string> = {
  mecanicien: "Mécanicien",
  carburant: "Carburant",
  pneus: "Pneumatiques",
  remorquage: "Remorquage",
};

// ---------------------------------------------------------------------------
// Algérie — 58 wilayas
// ---------------------------------------------------------------------------
export interface AlgeriaWilaya {
  code: string;
  name: string;
  lat: number;
  lng: number;
}

export const ALGERIA_WILAYAS: AlgeriaWilaya[] = [
  { code: "01", name: "Adrar", lat: 27.874, lng: -0.294 },
  { code: "02", name: "Chlef", lat: 36.165, lng: 1.335 },
  { code: "03", name: "Laghouat", lat: 33.8, lng: 2.865 },
  { code: "04", name: "Oum El Bouaghi", lat: 35.875, lng: 7.114 },
  { code: "05", name: "Batna", lat: 35.556, lng: 6.174 },
  { code: "06", name: "Béjaïa", lat: 36.751, lng: 5.056 },
  { code: "07", name: "Biskra", lat: 34.85, lng: 5.733 },
  { code: "08", name: "Béchar", lat: 31.617, lng: -2.217 },
  { code: "09", name: "Blida", lat: 36.47, lng: 2.828 },
  { code: "10", name: "Bouira", lat: 36.375, lng: 3.902 },
  { code: "11", name: "Tamanrasset", lat: 22.785, lng: 5.523 },
  { code: "12", name: "Tébessa", lat: 35.4, lng: 8.117 },
  { code: "13", name: "Tlemcen", lat: 34.883, lng: -1.317 },
  { code: "14", name: "Tiaret", lat: 35.371, lng: 1.317 },
  { code: "15", name: "Tizi Ouzou", lat: 36.712, lng: 4.046 },
  { code: "16", name: "Alger", lat: 36.753, lng: 3.059 },
  { code: "17", name: "Djelfa", lat: 34.673, lng: 3.263 },
  { code: "18", name: "Jijel", lat: 36.821, lng: 5.767 },
  { code: "19", name: "Sétif", lat: 36.19, lng: 5.409 },
  { code: "20", name: "Saïda", lat: 34.83, lng: 0.152 },
  { code: "21", name: "Skikda", lat: 36.876, lng: 6.909 },
  { code: "22", name: "Sidi Bel Abbès", lat: 35.19, lng: -0.631 },
  { code: "23", name: "Annaba", lat: 36.9, lng: 7.767 },
  { code: "24", name: "Guelma", lat: 36.462, lng: 7.426 },
  { code: "25", name: "Constantine", lat: 36.365, lng: 6.615 },
  { code: "26", name: "Médéa", lat: 36.264, lng: 2.754 },
  { code: "27", name: "Mostaganem", lat: 35.931, lng: 0.089 },
  { code: "28", name: "M'Sila", lat: 35.556, lng: 4.542 },
  { code: "29", name: "Mascara", lat: 35.397, lng: 0.14 },
  { code: "30", name: "Ouargla", lat: 31.949, lng: 5.325 },
  { code: "31", name: "Oran", lat: 35.697, lng: -0.633 },
  { code: "32", name: "El Bayadh", lat: 33.683, lng: 1.019 },
  { code: "33", name: "Illizi", lat: 26.483, lng: 8.467 },
  { code: "34", name: "Bordj Bou Arréridj", lat: 36.073, lng: 4.761 },
  { code: "35", name: "Boumerdès", lat: 36.756, lng: 3.477 },
  { code: "36", name: "El Tarf", lat: 36.767, lng: 8.317 },
  { code: "37", name: "Tindouf", lat: 27.671, lng: -8.148 },
  { code: "38", name: "Tissemsilt", lat: 35.607, lng: 1.811 },
  { code: "39", name: "El Oued", lat: 33.357, lng: 6.863 },
  { code: "40", name: "Khenchela", lat: 35.436, lng: 7.143 },
  { code: "41", name: "Souk Ahras", lat: 36.286, lng: 7.951 },
  { code: "42", name: "Tipaza", lat: 36.594, lng: 2.448 },
  { code: "43", name: "Mila", lat: 36.45, lng: 6.267 },
  { code: "44", name: "Aïn Defla", lat: 36.264, lng: 1.967 },
  { code: "45", name: "Naâma", lat: 33.267, lng: -0.317 },
  { code: "46", name: "Aïn Témouchent", lat: 35.3, lng: -1.133 },
  { code: "47", name: "Ghardaïa", lat: 32.491, lng: 3.673 },
  { code: "48", name: "Relizane", lat: 35.737, lng: 0.556 },
  { code: "49", name: "Timimoun", lat: 29.264, lng: 0.231 },
  { code: "50", name: "Bordj Badji Mokhtar", lat: 21.326, lng: 0.951 },
  { code: "51", name: "Ouled Djellal", lat: 34.42, lng: 5.067 },
  { code: "52", name: "Béni Abbès", lat: 30.133, lng: -2.167 },
  { code: "53", name: "In Salah", lat: 27.197, lng: 2.461 },
  { code: "54", name: "In Guezzam", lat: 19.567, lng: 5.767 },
  { code: "55", name: "Touggourt", lat: 33.106, lng: 6.058 },
  { code: "56", name: "Djanet", lat: 24.554, lng: 9.485 },
  { code: "57", name: "El M'Ghair", lat: 33.95, lng: 5.917 },
  { code: "58", name: "El Meniaa", lat: 30.583, lng: 2.883 },
];
