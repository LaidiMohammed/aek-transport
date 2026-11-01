import { SHIPMENT_STATUS_LABELS, SHIPMENT_STATUS_TONES } from "@/lib/constants";
import type { ShipmentStatus } from "@/lib/types";

export function ShipmentStatusBadge({ status }: { status: ShipmentStatus }) {
  return (
    <span
      className={`inline-flex items-center rounded-full border px-2 py-0.5 text-[11px] font-medium ${SHIPMENT_STATUS_TONES[status]}`}
    >
      {SHIPMENT_STATUS_LABELS[status]}
    </span>
  );
}
