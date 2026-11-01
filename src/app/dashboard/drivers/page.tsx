import { listDrivers, listShipments, listChecklists } from "@/lib/data";
import { Avatar } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Phone } from "lucide-react";
import { AddDriverDialogClient } from "@/components/fleet/add-driver-dialog";

export default async function DriversPage() {
  const [drivers, shipments, checklists] = await Promise.all([
    listDrivers(),
    listShipments(),
    listChecklists(),
  ]);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs font-medium uppercase tracking-widest text-primary">Équipe</p>
          <h1 className="mt-1 font-display text-3xl font-bold tracking-tight">Chauffeurs</h1>
          <p className="mt-1 text-sm text-muted-foreground">{drivers.length} chauffeurs actifs</p>
        </div>
        <AddDriverDialog />
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {drivers.map((driver) => {
          const driverShipments = shipments.filter((s) => s.driverId === driver.id);
          const delivered = driverShipments.filter((s) => s.status === "delivered").length;
          const active = driverShipments.filter((s) => s.status !== "delivered" && s.status !== "cancelled").length;
          const driverChecklists = checklists.filter((c) => c.driverId === driver.id).length;
          return (
            <div key={driver.id} className="glass rounded-3xl p-5">
              <div className="flex items-start gap-3">
                <Avatar name={driver.fullName} size="lg" />
                <div className="min-w-0 flex-1">
                  <p className="font-display text-lg font-semibold">{driver.fullName}</p>
                  <p className="truncate text-xs text-muted-foreground">{driver.email}</p>
                  <div className="mt-2 flex items-center gap-3 text-xs text-muted-foreground">
                    <span className="flex items-center gap-1">
                      <Phone className="h-3 w-3" /> {driver.phone}
                    </span>
                  </div>
                </div>
              </div>
              <div className="mt-5 grid grid-cols-3 gap-2">
                <Stat label="Missions" value={driverShipments.length} />
                <Stat label="Livrées" value={delivered} />
                <Stat label="En cours" value={active} />
              </div>
              <div className="mt-4 flex items-center justify-between">
                <Badge variant="muted">{driverChecklists} checklist{driverChecklists > 1 ? "s" : ""}</Badge>
                <span className="text-xs text-muted-foreground">
                  {active > 0 ? "En service" : "Disponible"}
                </span>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

function Stat({ label, value }: { label: string; value: number }) {
  return (
    <div className="rounded-2xl border border-border/40 bg-white/[0.02] p-3 text-center">
      <p className="font-display text-xl font-bold">{value}</p>
      <p className="text-[10px] uppercase tracking-wider text-muted-foreground">{label}</p>
    </div>
  );
}

function AddDriverDialog() {
  // client component wrapper
  return <AddDriverDialogClient />;
}
