import { requireDriver } from "@/lib/auth/session";
import { listVehicles, listShipments } from "@/lib/data";
import { createChecklistAction } from "@/app/actions/checklists";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select } from "@/components/ui/select";
import { FUEL_LEVEL_LABELS } from "@/lib/constants";

export default async function ChecklistPage({
  searchParams,
}: {
  searchParams: Promise<{ vehicle?: string; shipment?: string }>;
}) {
  const user = await requireDriver();
  const params = await searchParams;
  const [vehicles, shipments] = await Promise.all([listVehicles(), listShipments({ driverId: user.id })]);
  const activeShipments = shipments.filter((s) => s.status !== "delivered" && s.status !== "cancelled");

  return (
    <div className="space-y-6">
      <div>
        <p className="text-xs font-medium uppercase tracking-widest text-primary">Contrôle</p>
        <h1 className="mt-1 font-display text-3xl font-bold tracking-tight">Checklist de sécurité</h1>
        <p className="mt-1 text-sm text-muted-foreground">Vérification avant départ, horodatée.</p>
      </div>

      <form action={async (formData) => { await createChecklistAction(formData); }} className="glass space-y-5 rounded-3xl p-6">
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-2">
            <Label htmlFor="vehicleId">Véhicule</Label>
            <Select name="vehicleId" defaultValue={params.vehicle ?? vehicles[0]?.id} required>
              {vehicles.map((v) => (
                <option key={v.id} value={v.id}>
                  {v.registrationNumber} · {v.model}
                </option>
              ))}
            </Select>
          </div>
          <div className="space-y-2">
            <Label htmlFor="fuelLevel">Niveau carburant</Label>
            <Select name="fuelLevel" defaultValue="full" required>
              {Object.entries(FUEL_LEVEL_LABELS).map(([value, label]) => (
                <option key={value} value={value}>
                  {label}
                </option>
              ))}
            </Select>
          </div>
        </div>

        {activeShipments.length > 0 && (
          <div className="space-y-2">
            <Label>Mission associée (optionnel)</Label>
            <Select name="shipmentId" defaultValue={params.shipment ?? ""}>
              <option value="">Aucune</option>
              {activeShipments.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.trackingNumber} · {s.origin} → {s.destination}
                </option>
              ))}
            </Select>
          </div>
        )}

        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          {[
            { name: "brakesOk", label: "Freins" },
            { name: "tiresOk", label: "Pneus" },
            { name: "lightsOk", label: "Feux" },
            { name: "fluidsOk", label: "Fluides" },
          ].map((item) => (
            <label
              key={item.name}
              className="flex cursor-pointer items-center gap-3 rounded-2xl border border-border/60 bg-white/[0.02] p-4 transition-colors hover:bg-white/[0.05]"
            >
              <input
                type="checkbox"
                name={item.name}
                defaultChecked
                className="h-4 w-4 rounded border-border/60 text-primary focus:ring-primary/50"
              />
              <span className="text-sm font-medium">{item.label}</span>
            </label>
          ))}
        </div>

        <div className="space-y-2">
          <Label htmlFor="comments">Commentaires</Label>
          <Textarea name="comments" placeholder="Anomalies constatées…" />
        </div>

        <div className="flex justify-end">
          <Button type="submit">Enregistrer le contrôle</Button>
        </div>
      </form>
    </div>
  );
}
