"use client";

import { useActionState, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { createShipmentAction, updateShipmentAction } from "@/app/actions/shipments";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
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
import { CITY_NAMES } from "@/lib/constants";
import type { ShipmentWithRelations } from "@/lib/types";

export function ShipmentFormDialog({
  mode = "create",
  shipment,
  clients = [],
  vehicles = [],
  drivers = [],
  lockedSenderId,
  trigger,
}: {
  mode?: "create" | "edit";
  shipment?: ShipmentWithRelations | null;
  clients?: { id: string; fullName: string; email: string }[];
  vehicles?: { id: string; registrationNumber: string; model: string }[];
  drivers?: { id: string; fullName: string }[];
  lockedSenderId?: string;
  trigger: React.ReactNode;
}) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const action = mode === "create" ? createShipmentAction : updateShipmentAction;
  const [state, formAction] = useActionState(action, null);

  useEffect(() => {
    if (state?.success) {
      setOpen(false);
      router.refresh();
    }
  }, [state, router]);

  const isEdit = mode === "edit" && shipment;

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>{trigger}</DialogTrigger>
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-2xl">
        <DialogHeader>
          <DialogTitle>{isEdit ? "Modifier la mission" : "Nouvelle mission"}</DialogTitle>
          <DialogDescription>
            {isEdit ? "Mettez à jour les informations de l’expédition." : "Créez une nouvelle mission de transport."}
          </DialogDescription>
        </DialogHeader>

        <form action={formAction} className="space-y-4">
          {isEdit && <input type="hidden" name="id" value={shipment!.id} />}
          {lockedSenderId && <input type="hidden" name="senderId" value={lockedSenderId} />}

          {!lockedSenderId && (
            <div className="space-y-2">
              <Label htmlFor="senderId">Expéditeur</Label>
              <Select name="senderId" defaultValue={shipment?.senderId ?? clients[0]?.id} required>
                {clients.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.fullName} · {c.email}
                  </option>
                ))}
              </Select>
            </div>
          )}

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="recipientName">Destinataire</Label>
              <Input name="recipientName" defaultValue={shipment?.recipientName ?? ""} required />
            </div>
            <div className="space-y-2">
              <Label htmlFor="recipientPhone">Téléphone destinataire</Label>
              <Input name="recipientPhone" defaultValue={shipment?.recipientPhone ?? ""} required />
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="origin">Ville de départ</Label>
              <Select name="origin" defaultValue={shipment?.origin ?? CITY_NAMES[0]} required>
                {CITY_NAMES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </Select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="destination">Ville d’arrivée</Label>
              <Select name="destination" defaultValue={shipment?.destination ?? CITY_NAMES[1]} required>
                {CITY_NAMES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </Select>
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-3">
            <div className="space-y-2">
              <Label htmlFor="weightKg">Poids (kg)</Label>
              <Input name="weightKg" type="number" min={1} defaultValue={shipment?.weightKg ?? 100} required />
            </div>
            <div className="space-y-2">
              <Label htmlFor="price">Prix (€)</Label>
              <Input name="price" type="number" min={0} step="0.01" defaultValue={shipment?.price ?? 250} required />
            </div>
            <div className="space-y-2">
              <Label htmlFor="pickupDate">Date d’enlèvement</Label>
              <Input
                name="pickupDate"
                type="datetime-local"
                defaultValue={
                  shipment?.pickupDate
                    ? new Date(shipment.pickupDate).toISOString().slice(0, 16)
                    : new Date().toISOString().slice(0, 16)
                }
                required
              />
            </div>
          </div>

          {!lockedSenderId && (
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="vehicleId">Véhicule</Label>
                <Select name="vehicleId" defaultValue={shipment?.vehicleId ?? ""}>
                  <option value="">Non affecté</option>
                  {vehicles.map((v) => (
                    <option key={v.id} value={v.id}>
                      {v.registrationNumber} · {v.model}
                    </option>
                  ))}
                </Select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="driverId">Chauffeur</Label>
                <Select name="driverId" defaultValue={shipment?.driverId ?? ""}>
                  <option value="">Non affecté</option>
                  {drivers.map((d) => (
                    <option key={d.id} value={d.id}>
                      {d.fullName}
                    </option>
                  ))}
                </Select>
              </div>
            </div>
          )}

          <div className="space-y-2">
            <Label htmlFor="notes">Notes</Label>
            <Textarea name="notes" defaultValue={shipment?.notes ?? ""} />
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
            <Button type="submit">{isEdit ? "Enregistrer" : "Créer la mission"}</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

