import { listShipments, listClients, listVehicles, listDrivers } from "@/lib/data";
import { formatCurrency, formatRelative } from "@/lib/utils";
import { ShipmentFilters } from "@/components/shipments/filters";
import { ShipmentFormDialog } from "@/components/shipments/form-dialog";
import { ShipmentStatusBadge } from "@/components/shipments/status-badge";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import { Plus, Package } from "lucide-react";

export default async function ShipmentsPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; status?: string }>;
}) {
  const params = await searchParams;
  const [shipments, clients, vehicles, drivers] = await Promise.all([
    listShipments({ q: params.q, status: params.status }),
    listClients(),
    listVehicles(),
    listDrivers(),
  ]);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs font-medium uppercase tracking-widest text-primary">Expéditions</p>
          <h1 className="mt-1 font-display text-3xl font-bold tracking-tight">Missions de transport</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            {shipments.length} mission{shipments.length > 1 ? "s" : ""} trouvée{shipments.length > 1 ? "s" : ""}
          </p>
        </div>
        <ShipmentFormDialog
          clients={clients.map((c) => ({ id: c.id, fullName: c.fullName, email: c.email }))}
          vehicles={vehicles.map((v) => ({ id: v.id, registrationNumber: v.registrationNumber, model: v.model }))}
          drivers={drivers.map((d) => ({ id: d.id, fullName: d.fullName }))}
          trigger={
            <Button>
              <Plus className="h-4 w-4" />
              Nouvelle mission
            </Button>
          }
        />
      </div>

      <ShipmentFilters />

      {shipments.length === 0 ? (
        <div className="glass flex flex-col items-center justify-center rounded-3xl py-16 text-center">
          <Package className="h-10 w-10 text-muted-foreground" />
          <p className="mt-3 font-display text-lg font-semibold">Aucune mission</p>
          <p className="mt-1 text-sm text-muted-foreground">Ajustez les filtres ou créez une nouvelle mission.</p>
        </div>
      ) : (
        <div className="glass overflow-hidden rounded-3xl">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-border/60 bg-white/[0.02] text-left text-xs uppercase tracking-wider text-muted-foreground">
                  <th className="px-4 py-3">Tracking</th>
                  <th className="px-4 py-3">Itinéraire</th>
                  <th className="px-4 py-3">Destinataire</th>
                  <th className="px-4 py-3">Statut</th>
                  <th className="px-4 py-3">Chauffeur</th>
                  <th className="px-4 py-3">Prix</th>
                  <th className="px-4 py-3">Mise à jour</th>
                  <th className="px-4 py-3" />
                </tr>
              </thead>
              <tbody>
                {shipments.map((s) => (
                  <tr key={s.id} className="border-b border-border/40 transition-colors hover:bg-white/[0.03]">
                    <td className="px-4 py-3 font-mono text-xs text-primary">{s.trackingNumber}</td>
                    <td className="px-4 py-3">
                      <span className="font-medium">{s.origin}</span>
                      <span className="mx-1 text-muted-foreground">→</span>
                      <span className="font-medium">{s.destination}</span>
                    </td>
                    <td className="px-4 py-3 text-muted-foreground">{s.recipientName}</td>
                    <td className="px-4 py-3">
                      <ShipmentStatusBadge status={s.status} />
                    </td>
                    <td className="px-4 py-3 text-muted-foreground">{s.driver?.fullName ?? "—"}</td>
                    <td className="px-4 py-3 font-medium">{formatCurrency(s.price)}</td>
                    <td className="px-4 py-3 text-xs text-muted-foreground">{formatRelative(s.updatedAt)}</td>
                    <td className="px-4 py-3">
                      <Link href={`/dashboard/shipments/${s.id}`}>
                        <Button variant="ghost" size="sm">
                          Ouvrir
                        </Button>
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
