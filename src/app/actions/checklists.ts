"use server";

import { revalidatePath } from "next/cache";
import { checklistSchema } from "@/lib/validation/schemas";
import { requireUser } from "@/lib/auth/session";
import { createChecklist } from "@/lib/data";

export async function createChecklistAction(formData: FormData) {
  const user = await requireUser();
  const parsed = checklistSchema.safeParse({
    vehicleId: formData.get("vehicleId"),
    shipmentId: formData.get("shipmentId") || undefined,
    brakesOk: formData.get("brakesOk") === "on",
    tiresOk: formData.get("tiresOk") === "on",
    lightsOk: formData.get("lightsOk") === "on",
    fluidsOk: formData.get("fluidsOk") === "on",
    fuelLevel: formData.get("fuelLevel"),
    comments: formData.get("comments") || undefined,
  });
  if (!parsed.success) return { error: parsed.error.issues[0]?.message ?? "Données invalides" };
  await createChecklist({
    driverId: user.id,
    vehicleId: parsed.data.vehicleId,
    shipmentId: parsed.data.shipmentId,
    brakesOk: parsed.data.brakesOk,
    tiresOk: parsed.data.tiresOk,
    lightsOk: parsed.data.lightsOk,
    fluidsOk: parsed.data.fluidsOk,
    fuelLevel: parsed.data.fuelLevel,
    comments: parsed.data.comments,
  });
  revalidatePath("/driver");
  revalidatePath("/dashboard/checklists");
  return { success: true };
}
