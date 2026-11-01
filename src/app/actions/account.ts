"use server";

import { revalidatePath } from "next/cache";
import { requireAdmin } from "@/lib/auth/session";
import { resetDemoData } from "@/lib/data";

export async function resetDemoDataAction() {
  await requireAdmin();
  await resetDemoData();
  revalidatePath("/", "layout");
}
