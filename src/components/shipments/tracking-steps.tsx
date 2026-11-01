import { SHIPMENT_STATUS_LABELS } from "@/lib/constants";
import type { ShipmentStatus } from "@/lib/types";
import { cn } from "@/lib/utils";

const STEPS: ShipmentStatus[] = ["pending", "picked_up", "in_transit", "delivered"];

export function TrackingSteps({ status }: { status: ShipmentStatus }) {
  const cancelled = status === "cancelled";
  const currentIndex = cancelled ? -1 : STEPS.indexOf(status);
  return (
    <div className="glass rounded-3xl p-6">
      <div className="flex flex-wrap items-center gap-2">
        {STEPS.map((step, index) => {
          const done = !cancelled && index <= currentIndex;
          const active = !cancelled && index === currentIndex;
          return (
            <div key={step} className="flex items-center gap-2">
              <div
                className={cn(
                  "flex h-9 w-9 items-center justify-center rounded-full border text-sm font-semibold transition-all",
                  done
                    ? "border-primary/40 bg-primary/20 text-primary"
                    : "border-border/60 bg-white/[0.03] text-muted-foreground",
                  active && "ring-2 ring-primary/40",
                )}
              >
                {done ? "✓" : index + 1}
              </div>
              <span className={cn("text-sm font-medium", done ? "text-foreground" : "text-muted-foreground")}>
                {SHIPMENT_STATUS_LABELS[step]}
              </span>
              {index < STEPS.length - 1 && <div className="mx-2 h-px w-8 bg-border/60" />}
            </div>
          );
        })}
        {cancelled && (
          <span className="ml-2 rounded-full border border-rose-300/30 bg-rose-400/10 px-3 py-1 text-xs font-medium text-rose-200">
            Annulée
          </span>
        )}
      </div>
    </div>
  );
}
