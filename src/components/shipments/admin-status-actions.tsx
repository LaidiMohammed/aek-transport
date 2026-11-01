"use client";

import { ALLOWED_TRANSITIONS } from "@/lib/shipments/status";
import { SHIPMENT_STATUS_LABELS } from "@/lib/constants";
import { Button } from "@/components/ui/button";
import { Select } from "@/components/ui/select";
import { adminUpdateStatusAction } from "@/app/actions/shipments";
import type { ShipmentStatus } from "@/lib/types";

export function AdminStatusActions({
  shipmentId,
  currentStatus,
}: {
  shipmentId: string;
  currentStatus: ShipmentStatus;
}) {
  const next = ALLOWED_TRANSITIONS[currentStatus];
  if (next.length === 0) return null;
  return (
    <form action={adminUpdateStatusAction} className="flex items-center gap-2">
      <input type="hidden" name="id" value={shipmentId} />
      <Select name="status" defaultValue={next[0]} className="h-9 w-44 text-xs">
        {next.map((s) => (
          <option key={s} value={s}>
            {SHIPMENT_STATUS_LABELS[s]}
          </option>
        ))}
      </Select>
      <Button type="submit" size="sm" variant="secondary">
        Mettre à jour
      </Button>
    </form>
  );
}
