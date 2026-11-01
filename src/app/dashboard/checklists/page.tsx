import { listChecklists, listDrivers, listVehicles } from "@/lib/data";
import { formatDate } from "@/lib/utils";
import { FUEL_LEVEL_LABELS } from "@/lib/constants";
import { CheckCircle2, AlertTriangle } from "lucide-react";

export default async function ChecklistsPage() {
  const [checklists, drivers, vehicles] = await Promise.all([
    listChecklists(),
    listDrivers(),
    listVehicles(),
  ]);

  return (
    <div className="space-y-6">
      <div>
        <p className="text-xs font-medium uppercase tracking-widest text-primary">Contrôles</p>
        <h1 className="mt-1 font-display text-3xl font-bold tracking-tight">Checklists de sécurité</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          {checklists.length} contrôles enregistrés
        </p>
      </div>

      <div className="glass overflow-hidden rounded-3xl">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-border/60 bg-white/[0.02] text-left text-xs uppercase tracking-wider text-muted-foreground">
                <th className="px-4 py-3">Date</th>
                <th className="px-4 py-3">Chauffeur</th>
                <th className="px-4 py-3">Véhicule</th>
                <th className="px-4 py-3">Freins</th>
                <th className="px-4 py-3">Pneus</th>
                <th className="px-4 py-3">Feux</th>
                <th className="px-4 py-3">Fluides</th>
                <th className="px-4 py-3">Carburant</th>
                <th className="px-4 py-3">Commentaires</th>
              </tr>
            </thead>
            <tbody>
              {checklists.map((c) => {
                const driver = drivers.find((d) => d.id === c.driverId);
                const vehicle = vehicles.find((v) => v.id === c.vehicleId);
                return (
                  <tr key={c.id} className="border-b border-border/40 transition-colors hover:bg-white/[0.03]">
                    <td className="px-4 py-3 text-xs text-muted-foreground">{formatDate(c.checkedAt, "dd MMM · HH:mm")}</td>
                    <td className="px-4 py-3 font-medium">{driver?.fullName ?? "—"}</td>
                    <td className="px-4 py-3 text-muted-foreground">{vehicle?.registrationNumber ?? "—"}</td>
                    <td className="px-4 py-3">{c.brakesOk ? <CheckCircle2 className="h-4 w-4 text-emerald-400" /> : <AlertTriangle className="h-4 w-4 text-rose-400" />}</td>
                    <td className="px-4 py-3">{c.tiresOk ? <CheckCircle2 className="h-4 w-4 text-emerald-400" /> : <AlertTriangle className="h-4 w-4 text-rose-400" />}</td>
                    <td className="px-4 py-3">{c.lightsOk ? <CheckCircle2 className="h-4 w-4 text-emerald-400" /> : <AlertTriangle className="h-4 w-4 text-rose-400" />}</td>
                    <td className="px-4 py-3">{c.fluidsOk ? <CheckCircle2 className="h-4 w-4 text-emerald-400" /> : <AlertTriangle className="h-4 w-4 text-rose-400" />}</td>
                    <td className="px-4 py-3 text-muted-foreground">{FUEL_LEVEL_LABELS[c.fuelLevel]}</td>
                    <td className="px-4 py-3 text-xs text-muted-foreground">{c.comments || "—"}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
