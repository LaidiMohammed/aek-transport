"use client";

import { useActionState } from "react";
import { assignShipmentAction } from "@/app/actions/shipments";
import { Button } from "@/components/ui/button";
import { Select } from "@/components/ui/select";

export function AssignmentForm({
  shipmentId,
  vehicles,
  drivers,
  currentVehicleId,
  currentDriverId,
}: {
  shipmentId: string;
  vehicles: { id: string; registrationNumber: string; model: string }[];
  drivers: { id: string; fullName: string }[];
  currentVehicleId: string | null;
  currentDriverId: string | null;
}) {
  const [state, formAction] = useActionState(assignShipmentAction, null);
  return (
    <form action={formAction} className="space-y-3">
      <input type="hidden" name="shipmentId" value={shipmentId} />
      <div className="space-y-2">
        <label className="text-xs font-medium text-muted-foreground">Véhicule</label>
        <Select name="vehicleId" defaultValue={currentVehicleId ?? ""}>
          <option value="">Non affecté</option>
          {vehicles.map((v) => (
            <option key={v.id} value={v.id}>
              {v.registrationNumber} · {v.model}
            </option>
          ))}
        </Select>
      </div>
      <div className="space-y-2">
        <label className="text-xs font-medium text-muted-foreground">Chauffeur</label>
        <Select name="driverId" defaultValue={currentDriverId ?? ""}>
          <option value="">Non affecté</option>
          {drivers.map((d) => (
            <option key={d.id} value={d.id}>
              {d.fullName}
            </option>
          ))}
        </Select>
      </div>
      {state?.error && <p className="text-xs text-rose-300">{state.error}</p>}
      {state?.success && <p className="text-xs text-emerald-300">Affectation mise à jour</p>}
      <Button type="submit" size="sm" className="w-full">
        Enregistrer l’affectation
      </Button>
    </form>
  );
}
