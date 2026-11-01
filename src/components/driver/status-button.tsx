"use client";

import { useState } from "react";
import { driverUpdateStatusAction } from "@/app/actions/shipments";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { SignaturePad } from "@/components/driver/signature-pad";
import { DRIVER_ACTION_LABELS } from "@/lib/shipments/status";
import type { ShipmentStatus } from "@/lib/types";

export function DriverStatusButton({
  shipmentId,
  status,
  requiresSignature,
}: {
  shipmentId: string;
  status: ShipmentStatus;
  requiresSignature: boolean;
}) {
  const [open, setOpen] = useState(false);
  const [signature, setSignature] = useState<string | null>(null);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const label = DRIVER_ACTION_LABELS[status as keyof typeof DRIVER_ACTION_LABELS] ?? "Mettre à jour";

  async function submit() {
    setPending(true);
    setError(null);
    const formData = new FormData();
    formData.set("id", shipmentId);
    formData.set("status", status);
    if (signature) formData.set("signatureDataUrl", signature);
    const result = await driverUpdateStatusAction(formData);
    setPending(false);
    if (result?.error) setError(result.error);
    else setOpen(false);
  }

  if (!requiresSignature) {
    return (
      <form
        action={async (formData) => {
          formData.set("id", shipmentId);
          formData.set("status", status);
          await driverUpdateStatusAction(formData);
        }}
      >
        <Button type="submit" size="sm">
          {label}
        </Button>
      </form>
    );
  }

  return (
    <>
      <Button size="sm" onClick={() => setOpen(true)}>
        {label}
      </Button>
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Confirmer la livraison</DialogTitle>
            <DialogDescription>
              Recueillez la signature du destinataire et ajoutez une note si besoin.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <SignaturePad onChange={setSignature} />
            <div className="space-y-2">
              <Label htmlFor="note">Note (optionnel)</Label>
              <Textarea id="note" placeholder="Remis en main propre…" />
            </div>
            {error && (
              <div className="rounded-xl border border-rose-300/30 bg-rose-400/10 px-3 py-2 text-sm text-rose-200">
                {error}
              </div>
            )}
          </div>
          <DialogFooter>
            <Button variant="ghost" onClick={() => setOpen(false)} disabled={pending}>
              Annuler
            </Button>
            <Button onClick={submit} disabled={pending || !signature}>
              {pending ? "Enregistrement…" : "Confirmer la livraison"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
