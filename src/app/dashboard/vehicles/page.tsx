import { listVehicles, listMaintenance } from "@/lib/data";
import { formatNumber } from "@/lib/utils";
import { VehicleFormDialog } from "@/components/fleet/vehicle-form-dialog";
import { VEHICLE_STATUS_LABELS, VEHICLE_STATUS_TONES } from "@/lib/constants";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Truck, Plus, Wrench } from "lucide-react";

export default async function VehiclesPage() {
  const [vehicles, maintenance] = await Promise.all([listVehicles(), listMaintenance()]);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs font-medium uppercase tracking-widest text-primary">Flotte</p>
          <h1 className="mt-1 font-display text-3xl font-bold tracking-tight">Véhicules</h1>
          <p className="mt-1 text-sm text-muted-foreground">{vehicles.length} véhicules dans la flotte</p>
        </div>
        <VehicleFormDialog
          trigger={
            <Button>
              <Plus className="h-4 w-4" />
              Nouveau véhicule
            </Button>
          }
        />
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {vehicles.map((v) => (
          <div key={v.id} className="glass group relative overflow-hidden rounded-3xl p-5 transition-all hover:border-primary/40">
            <div className="flex items-start justify-between">
              <div className="flex items-center gap-3">
                <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-primary/15 text-primary">
                  <Truck className="h-5 w-5" />
                </div>
                <div>
                  <p className="font-display text-lg font-semibold">{v.registrationNumber}</p>
                  <p className="text-xs text-muted-foreground">{v.model}</p>
                </div>
              </div>
              <Badge className={VEHICLE_STATUS_TONES[v.status]}>{VEHICLE_STATUS_LABELS[v.status]}</Badge>
            </div>
            <div className="mt-5 grid grid-cols-2 gap-3 text-sm">
              <div className="rounded-2xl border border-border/40 bg-white/[0.02] p-3">
                <p className="text-[11px] uppercase tracking-wider text-muted-foreground">Capacité</p>
                <p className="mt-1 font-medium">{formatNumber(v.capacityKg)} kg</p>
              </div>
              <div className="rounded-2xl border border-border/40 bg-white/[0.02] p-3">
                <p className="text-[11px] uppercase tracking-wider text-muted-foreground">Kilométrage</p>
                <p className="mt-1 font-medium">{formatNumber(v.odometerKm)} km</p>
              </div>
            </div>
            <div className="mt-4 flex items-center justify-between">
              <p className="text-xs text-muted-foreground">
                Prochaine maintenance :{" "}
                {v.nextMaintenanceAt ? new Date(v.nextMaintenanceAt).toLocaleDateString("fr-FR") : "—"}
              </p>
              <VehicleFormDialog
                mode="edit"
                vehicle={v}
                trigger={
                  <Button variant="ghost" size="sm">
                    Modifier
                  </Button>
                }
              />
            </div>
          </div>
        ))}
      </div>

      <div className="glass rounded-3xl p-6">
        <div className="mb-4 flex items-center gap-2">
          <Wrench className="h-5 w-5 text-amber-400" />
          <h2 className="font-display text-lg font-semibold">Entretiens planifiés</h2>
        </div>
        <div className="space-y-2">
          {maintenance.map((m) => {
            const vehicle = vehicles.find((v) => v.id === m.vehicleId);
            return (
              <div key={m.id} className="flex items-center justify-between rounded-2xl border border-border/40 bg-white/[0.02] px-4 py-3 text-sm">
                <div>
                  <p className="font-medium">{m.type}</p>
                  <p className="text-xs text-muted-foreground">
                    {vehicle?.registrationNumber ?? "—"} · {m.description}
                  </p>
                </div>
                <div className="text-right">
                  <p className="text-xs text-muted-foreground">{new Date(m.scheduledAt).toLocaleDateString("fr-FR")}</p>
                  <Badge variant={m.status === "completed" ? "success" : m.status === "in_progress" ? "warning" : "muted"}>
                    {m.status}
                  </Badge>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
