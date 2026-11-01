import { getDriverLocations } from "@/lib/data";
import { FleetMapLoader as FleetMap } from "@/components/maps/fleet-map-loader";
import { ShipmentStatusBadge } from "@/components/shipments/status-badge";
import { MapPin, Radio } from "lucide-react";

export default async function FleetMapPage() {
  const locations = await getDriverLocations();

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs font-medium uppercase tracking-widest text-primary">Temps réel</p>
          <h1 className="mt-1 font-display text-3xl font-bold tracking-tight">Carte de la flotte</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            {locations.length} chauffeur{locations.length > 1 ? "s" : ""} en mission
          </p>
        </div>
        <div className="flex items-center gap-2">
          <span className="flex items-center gap-2 rounded-full border border-emerald-300/30 bg-emerald-400/10 px-3 py-1.5 text-xs text-emerald-200">
            <Radio className="h-3 w-3 animate-pulse" />
            Live
          </span>
        </div>
      </div>

      <FleetMap locations={locations} />

      <div className="glass rounded-3xl p-6">
        <h2 className="font-display text-lg font-semibold">Chauffeurs en mission</h2>
        {locations.length === 0 ? (
          <p className="mt-3 text-sm text-muted-foreground">Aucun chauffeur en mission pour le moment.</p>
        ) : (
          <div className="mt-4 grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
            {locations.map((loc) => (
              <div key={loc.driverId} className="rounded-2xl border border-border/40 bg-white/[0.02] p-4">
                <div className="flex items-center justify-between">
                  <p className="font-medium">{loc.driverName}</p>
                  <ShipmentStatusBadge status={loc.status} />
                </div>
                <p className="mt-1 text-xs text-muted-foreground">{loc.trackingNumber}</p>
                <p className="mt-2 flex items-center gap-2 text-sm">
                  <MapPin className="h-4 w-4 text-primary" />
                  {loc.origin} → {loc.destination}
                </p>
                <p className="mt-1 text-xs text-muted-foreground">{loc.vehicleLabel ?? "—"}</p>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
