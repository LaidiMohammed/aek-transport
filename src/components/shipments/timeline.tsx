import { formatDateTime } from "@/lib/utils";
import { ShipmentStatusBadge } from "@/components/shipments/status-badge";
import type { ShipmentEvent } from "@/lib/types";

export function ShipmentTimeline({ events }: { events: ShipmentEvent[] }) {
  if (events.length === 0) {
    return <p className="text-sm text-muted-foreground">Aucun événement pour le moment.</p>;
  }
  return (
    <ol className="relative space-y-4 border-l border-border/60 pl-6">
      {[...events].reverse().map((event) => (
        <li key={event.id} className="relative">
          <span className="absolute -left-[29px] top-1.5 h-3 w-3 rounded-full border-2 border-background bg-primary" />
          <div className="flex flex-wrap items-center gap-2">
            <ShipmentStatusBadge status={event.status} />
            <span className="text-xs text-muted-foreground">{formatDateTime(event.createdAt)}</span>
          </div>
          <p className="mt-1 text-sm font-medium">{event.note}</p>
          <p className="text-xs text-muted-foreground">{event.location}</p>
        </li>
      ))}
    </ol>
  );
}
