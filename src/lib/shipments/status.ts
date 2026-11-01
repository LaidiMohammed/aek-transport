import type { ShipmentStatus } from "@/lib/types";

export const STATUS_FLOW: ShipmentStatus[] = [
  "pending",
  "picked_up",
  "in_transit",
  "delivered",
];

export const ALLOWED_TRANSITIONS: Record<ShipmentStatus, ShipmentStatus[]> = {
  pending: ["picked_up", "cancelled"],
  picked_up: ["in_transit", "cancelled"],
  in_transit: ["delivered", "cancelled"],
  delivered: [],
  cancelled: [],
};

export const DRIVER_TRANSITIONS: Record<ShipmentStatus, ShipmentStatus[]> = {
  pending: ["picked_up"],
  picked_up: ["in_transit"],
  in_transit: ["delivered"],
  delivered: [],
  cancelled: [],
};

export function canTransition(
  from: ShipmentStatus,
  to: ShipmentStatus,
  actor: "admin" | "driver" = "admin",
) {
  const allowed = actor === "driver" ? DRIVER_TRANSITIONS[from] : ALLOWED_TRANSITIONS[from];
  return allowed.includes(to);
}

export function nextDriverStatus(status: ShipmentStatus): ShipmentStatus | null {
  return DRIVER_TRANSITIONS[status][0] ?? null;
}

export function statusProgress(status: ShipmentStatus) {
  if (status === "cancelled") return 0;
  const index = STATUS_FLOW.indexOf(status);
  return index < 0 ? 0 : Math.round(((index + 1) / STATUS_FLOW.length) * 100);
}

export function isActiveStatus(status: ShipmentStatus) {
  return status === "pending" || status === "picked_up" || status === "in_transit";
}

export const DRIVER_ACTION_LABELS: Record<Exclude<ShipmentStatus, "delivered" | "cancelled">, string> = {
  pending: "Démarrer la prise en charge",
  picked_up: "Marquer en transit",
  in_transit: "Confirmer la livraison",
};
