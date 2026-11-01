"use server";

import { revalidatePath } from "next/cache";
import { vehicleSchema, driverSchema, profileSchema } from "@/lib/validation/schemas";
import { requireUser, requireAdmin } from "@/lib/auth/session";
import { createVehicle, updateVehicle, createUser, updateProfile } from "@/lib/data";

export async function createVehicleAction(_prev: unknown, formData: FormData) {
  await requireAdmin();
  const parsed = vehicleSchema.safeParse({
    registrationNumber: formData.get("registrationNumber"),
    model: formData.get("model"),
    type: formData.get("type"),
    status: formData.get("status"),
    capacityKg: formData.get("capacityKg"),
    odometerKm: formData.get("odometerKm") || 0,
    nextMaintenanceAt: formData.get("nextMaintenanceAt") || undefined,
  });
  if (!parsed.success) return { error: parsed.error.issues[0]?.message ?? "Données invalides" };
  await createVehicle(parsed.data);
  revalidatePath("/dashboard/vehicles");
  revalidatePath("/dashboard");
  return { success: true };
}

export async function updateVehicleAction(_prev: unknown, formData: FormData) {
  await requireAdmin();
  const id = String(formData.get("id") || "");
  if (!id) return { error: "Véhicule introuvable" };
  const parsed = vehicleSchema.safeParse({
    registrationNumber: formData.get("registrationNumber"),
    model: formData.get("model"),
    type: formData.get("type"),
    status: formData.get("status"),
    capacityKg: formData.get("capacityKg"),
    odometerKm: formData.get("odometerKm") || 0,
    nextMaintenanceAt: formData.get("nextMaintenanceAt") || undefined,
  });
  if (!parsed.success) return { error: parsed.error.issues[0]?.message ?? "Données invalides" };
  await updateVehicle(id, parsed.data);
  revalidatePath("/dashboard/vehicles");
  revalidatePath("/dashboard");
  return { success: true };
}

export async function createDriverAction(_prev: unknown, formData: FormData) {
  await requireAdmin();
  const parsed = driverSchema.safeParse({
    fullName: formData.get("fullName"),
    email: formData.get("email"),
    phone: formData.get("phone"),
    password: formData.get("password") || undefined,
  });
  if (!parsed.success) return { error: parsed.error.issues[0]?.message ?? "Données invalides" };
  try {
    await createUser({
      fullName: parsed.data.fullName,
      email: parsed.data.email,
      phone: parsed.data.phone,
      password: parsed.data.password || "Demo1234!",
      role: "driver",
    });
  } catch (error) {
    if (error instanceof Error && error.message === "EMAIL_EXISTS") {
      return { error: "Cette adresse e-mail est déjà utilisée" };
    }
    return { error: "Création impossible" };
  }
  revalidatePath("/dashboard/drivers");
  return { success: true };
}

export async function updateProfileAction(_prev: unknown, formData: FormData) {
  const user = await requireUser();
  const parsed = profileSchema.safeParse({
    fullName: formData.get("fullName"),
    phone: formData.get("phone"),
  });
  if (!parsed.success) return { error: parsed.error.issues[0]?.message ?? "Données invalides" };
  await updateProfile(user.id, parsed.data);
  revalidatePath("/dashboard/settings");
  revalidatePath("/driver/profile");
  revalidatePath("/client");
  return { success: true };
}
