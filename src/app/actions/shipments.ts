"use server";

import { revalidatePath } from "next/cache";
import { shipmentSchema, assignmentSchema } from "@/lib/validation/schemas";
import { requireUser, requireAdmin } from "@/lib/auth/session";
import {
  createShipment,
  updateShipment,
  assignShipment,
  updateShipmentStatus,
} from "@/lib/data";
import type { ShipmentStatus } from "@/lib/types";

export async function createShipmentAction(_prev: unknown, formData: FormData) {
  const user = await requireUser();
  if (user.role === "driver") {
    return { error: "Action non autorisée" };
  }
  const parsed = shipmentSchema.safeParse({
    senderId: formData.get("senderId") || undefined,
    recipientName: formData.get("recipientName"),
    recipientPhone: formData.get("recipientPhone"),
    origin: formData.get("origin"),
    destination: formData.get("destination"),
    weightKg: formData.get("weightKg"),
    price: formData.get("price"),
    pickupDate: formData.get("pickupDate"),
    vehicleId: formData.get("vehicleId") || undefined,
    driverId: formData.get("driverId") || undefined,
    notes: formData.get("notes") || undefined,
  });
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Données invalides" };
  }

  const senderId = user.role === "client" ? user.id : parsed.data.senderId;
  if (!senderId) return { error: "Expéditeur requis" };

  // L’affectation véhicule/chauffeur est réservée à l’administrateur.
  const vehicleId = user.role === "admin" ? parsed.data.vehicleId : undefined;
  const driverId = user.role === "admin" ? parsed.data.driverId : undefined;

  try {
    await createShipment(
      {
        senderId,
        recipientName: parsed.data.recipientName,
        recipientPhone: parsed.data.recipientPhone,
        origin: parsed.data.origin,
        destination: parsed.data.destination,
        weightKg: parsed.data.weightKg,
        price: parsed.data.price,
        pickupDate: parsed.data.pickupDate,
        vehicleId,
        driverId,
        notes: parsed.data.notes,
      },
      senderId,
    );
  } catch {
    return { error: "Création impossible" };
  }

  revalidatePath("/dashboard/shipments");
  revalidatePath("/dashboard");
  revalidatePath("/client");
  return { success: true };
}

export async function updateShipmentAction(_prev: unknown, formData: FormData) {
  await requireAdmin();
  const id = String(formData.get("id") || "");
  if (!id) return { error: "Mission introuvable" };
  const parsed = shipmentSchema.safeParse({
    recipientName: formData.get("recipientName"),
    recipientPhone: formData.get("recipientPhone"),
    origin: formData.get("origin"),
    destination: formData.get("destination"),
    weightKg: formData.get("weightKg"),
    price: formData.get("price"),
    pickupDate: formData.get("pickupDate"),
    vehicleId: formData.get("vehicleId") || undefined,
    driverId: formData.get("driverId") || undefined,
    notes: formData.get("notes") || undefined,
  });
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Données invalides" };
  }
  await updateShipment(id, {
    recipientName: parsed.data.recipientName,
    recipientPhone: parsed.data.recipientPhone,
    origin: parsed.data.origin,
    destination: parsed.data.destination,
    weightKg: parsed.data.weightKg,
    price: parsed.data.price,
    pickupDate: parsed.data.pickupDate,
    vehicleId: parsed.data.vehicleId ? parsed.data.vehicleId : null,
    driverId: parsed.data.driverId ? parsed.data.driverId : null,
    notes: parsed.data.notes,
  });
  revalidatePath(`/dashboard/shipments/${id}`);
  revalidatePath("/dashboard/shipments");
  return { success: true };
}

export async function assignShipmentAction(_prev: unknown, formData: FormData) {
  await requireAdmin();
  const parsed = assignmentSchema.safeParse({
    shipmentId: formData.get("shipmentId"),
    vehicleId: formData.get("vehicleId") || undefined,
    driverId: formData.get("driverId") || undefined,
  });
  if (!parsed.success) return { error: "Données invalides" };
  await assignShipment(
    parsed.data.shipmentId,
    parsed.data.vehicleId || null,
    parsed.data.driverId || null,
  );
  revalidatePath(`/dashboard/shipments/${parsed.data.shipmentId}`);
  revalidatePath("/dashboard/shipments");
  revalidatePath("/dashboard");
  return { success: true };
}

export async function adminUpdateStatusAction(formData: FormData) {
  const user = await requireAdmin();
  const id = String(formData.get("id") || "");
  const status = String(formData.get("status") || "") as ShipmentStatus;
  if (!id || !status) return;
  await updateShipmentStatus(id, status, "admin", user.id, {
    note: String(formData.get("note") || ""),
  });
  revalidatePath(`/dashboard/shipments/${id}`);
  revalidatePath("/dashboard/shipments");
  revalidatePath("/dashboard");
  revalidatePath("/client");
}

export async function findShipmentByTrackingAction(code: string) {
  const { getShipmentByTracking } = await import("@/lib/data");
  const shipment = await getShipmentByTracking(code);
  return shipment?.id ?? null;
}

export async function driverUpdateStatusAction(formData: FormData) {
  const user = await requireUser();
  const id = String(formData.get("id") || "");
  const status = String(formData.get("status") || "") as ShipmentStatus;
  const signatureDataUrl = String(formData.get("signatureDataUrl") || "");
  const note = String(formData.get("note") || "");
  if (!id || !status) return { error: "Données invalides" };
  const result = await updateShipmentStatus(id, status, "driver", user.id, {
    signatureDataUrl: signatureDataUrl || undefined,
    note: note || undefined,
  });
  if (!result.ok) return { error: result.error };
  revalidatePath(`/driver/missions/${id}`);
  revalidatePath("/driver");
  revalidatePath(`/client`);
  return { success: true };
}
