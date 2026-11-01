import { requireDriver } from "@/lib/auth/session";
import { listShipments, listChecklists } from "@/lib/data";
import { formatRelative } from "@/lib/utils";
import { ShipmentStatusBadge } from "@/components/shipments/status-badge";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { DriverStatusButton } from "@/components/driver/status-button";
import Link from "next/link";
import { Package, MapPin, Clock, AlertTriangle } from "lucide-react";

export default async function DriverPage() {
  const user = await requireDriver();
  const [shipments, checklists] = await Promise.all([
    listShipments({ driverId: user.id }),
    listChecklists(user.id),
  ]);

  const active = shipments.filter((s) => s.status !== "delivered" && s.status !== "cancelled");
  const delivered = shipments.filter((s) => s.status === "delivered");
  const todayChecklistIds = new Set(checklists.map((c) => c.vehicleId));

  return (
    <div className="space-y-6">
      <div>
        <p className="text-xs font-medium uppercase tracking-widest text-primary">Espace chauffeur</p>
        <h1 className="mt-1 font-display text-3xl font-bold tracking-tight">
          Bonjour, {user.fullName.split(" ")[0]}.
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">
          {active.length} mission{active.length > 1 ? "s" : ""} en cours · {delivered.length} livrée{delivered.length > 1 ? "s" : ""}
        </p>
      </div>

      {active.length === 0 ? (
        <div className="glass flex flex-col items-center justify-center rounded-3xl py-16 text-center">
          <Package className="h-10 w-10 text-muted-foreground" />
          <p className="mt-3 font-display text-lg font-semibold">Aucune mission en cours</p>
          <p className="mt-1 text-sm text-muted-foreground">Profitez de la pause.</p>
        </div>
      ) : (
        <div className="space-y-4">
          {active.map((s) => {
            const next = s.status === "pending" ? "picked_up" : s.status === "picked_up" ? "in_transit" : s.status === "in_transit" ? "delivered" : null;
            const needsChecklist = Boolean(s.vehicleId && !todayChecklistIds.has(s.vehicleId));
            return (
              <div key={s.id} className="glass rounded-3xl p-5">
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-xs text-primary">{s.trackingNumber}</span>
                      <ShipmentStatusBadge status={s.status} />
                    </div>
                    <p className="mt-2 font-display text-lg font-semibold">
                      {s.origin} → {s.destination}
                    </p>
                    <p className="text-sm text-muted-foreground">{s.recipientName}</p>
                  </div>
                  <Badge variant="muted">{s.weightKg} kg</Badge>
                </div>

                <div className="mt-4 grid gap-2 text-sm text-muted-foreground sm:grid-cols-2">
                  <span className="flex items-center gap-2">
                    <MapPin className="h-4 w-4 text-primary" /> {s.origin} → {s.destination}
                  </span>
                  <span className="flex items-center gap-2">
                    <Clock className="h-4 w-4 text-primary" /> {formatRelative(s.pickupDate)}
                  </span>
                </div>

                {needsChecklist && (
                  <div className="mt-4 flex items-center gap-2 rounded-2xl border border-amber-300/30 bg-amber-400/10 px-3 py-2 text-sm text-amber-200">
                    <AlertTriangle className="h-4 w-4" />
                    Checklist de sécurité requise avant départ.
                    <Link
                      href={`/driver/checklist?vehicle=${s.vehicleId}&shipment=${s.id}`}
                      className="ml-auto font-medium underline"
                    >
                      Remplir
                    </Link>
                  </div>
                )}

                <div className="mt-4 flex flex-wrap items-center gap-2">
                  <Link href={`/driver/missions/${s.id}`}>
                    <Button variant="secondary" size="sm">Détails</Button>
                  </Link>
                  {next && (
                    <DriverStatusButton
                      shipmentId={s.id}
                      status={next as "picked_up" | "in_transit" | "delivered"}
                      requiresSignature={next === "delivered"}
                    />
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
