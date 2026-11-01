"use server";

import { revalidatePath } from "next/cache";
import { requireAdmin } from "@/lib/auth/session";
import { createInvoiceForShipment, updateInvoiceStatus } from "@/lib/data";
import type { InvoiceStatus } from "@/lib/types";

export async function createInvoiceAction(formData: FormData) {
  await requireAdmin();
  const shipmentId = String(formData.get("shipmentId") || "");
  if (!shipmentId) return;
  await createInvoiceForShipment(shipmentId);
  revalidatePath("/dashboard/invoices");
}

export async function updateInvoiceStatusAction(formData: FormData) {
  await requireAdmin();
  const id = String(formData.get("id") || "");
  const status = String(formData.get("status") || "") as InvoiceStatus;
  if (!id || !status) return;
  await updateInvoiceStatus(id, status);
  revalidatePath("/dashboard/invoices");
}
