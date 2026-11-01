"use client";

import { useActionState, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { createVehicleAction, updateVehicleAction } from "@/app/actions/fleet";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select } from "@/components/ui/select";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { VEHICLE_TYPES } from "@/lib/constants";
import type { Vehicle } from "@/lib/types";

export function VehicleFormDialog({
  mode = "create",
  vehicle,
  trigger,
}: {
  mode?: "create" | "edit";
  vehicle?: Vehicle | null;
  trigger: React.ReactNode;
}) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const action = mode === "create" ? createVehicleAction : updateVehicleAction;
  const [state, formAction] = useActionState(action, null);

  useEffect(() => {
    if (state?.success) {
      setOpen(false);
      router.refresh();
    }
  }, [state, router]);

  const isEdit = mode === "edit" && vehicle;

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>{trigger}</DialogTrigger>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>{isEdit ? "Modifier le véhicule" : "Nouveau véhicule"}</DialogTitle>
          <DialogDescription>Informations techniques et statut.</DialogDescription>
        </DialogHeader>
        <form action={formAction} className="space-y-4">
          {isEdit && <input type="hidden" name="id" value={vehicle!.id} />}
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="registrationNumber">Immatriculation</Label>
              <Input name="registrationNumber" defaultValue={vehicle?.registrationNumber ?? ""} required />
            </div>
            <div className="space-y-2">
              <Label htmlFor="model">Modèle</Label>
              <Input name="model" defaultValue={vehicle?.model ?? ""} required />
            </div>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="type">Type</Label>
              <Select name="type" defaultValue={vehicle?.type ?? "tracteur"} required>
                {VEHICLE_TYPES.map((t) => (
                  <option key={t} value={t}>
                    {t}
                  </option>
                ))}
              </Select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="status">Statut</Label>
              <Select name="status" defaultValue={vehicle?.status ?? "available"} required>
                <option value="available">Disponible</option>
                <option value="in_transit">En mission</option>
                <option value="maintenance">Maintenance</option>
              </Select>
            </div>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="capacityKg">Capacité (kg)</Label>
              <Input name="capacityKg" type="number" min={1} defaultValue={vehicle?.capacityKg ?? 24000} required />
            </div>
            <div className="space-y-2">
              <Label htmlFor="odometerKm">Kilométrage</Label>
              <Input name="odometerKm" type="number" min={0} defaultValue={vehicle?.odometerKm ?? 0} />
            </div>
          </div>
          <div className="space-y-2">
            <Label htmlFor="nextMaintenanceAt">Prochaine maintenance</Label>
            <Input
              name="nextMaintenanceAt"
              type="date"
              defaultValue={vehicle?.nextMaintenanceAt ? vehicle.nextMaintenanceAt.slice(0, 10) : ""}
            />
          </div>
          {state?.error && (
            <div className="rounded-xl border border-rose-300/30 bg-rose-400/10 px-3 py-2 text-sm text-rose-200">
              {state.error}
            </div>
          )}
          <DialogFooter>
            <Button type="button" variant="ghost" onClick={() => setOpen(false)}>
              Annuler
            </Button>
            <Button type="submit">{isEdit ? "Enregistrer" : "Créer"}</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
