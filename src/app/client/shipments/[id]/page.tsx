import { requireClient } from "@/lib/auth/session";
import { getShipment } from "@/lib/data";
import { notFound } from "next/navigation";
import { ShipmentStatusBadge } from "@/components/shipments/status-badge";
import { TrackingSteps } from "@/components/shipments/tracking-steps";
import { ShipmentTimeline } from "@/components/shipments/timeline";
import { DocumentButtons } from "@/components/documents/document-buttons";
import { Button } from "@/components/ui/button";
import { ShipmentMapLoader as ShipmentMap } from "@/components/tracking/shipment-map-loader";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { formatCurrency, formatDateTime } from "@/lib/utils";



export default async function ClientShipmentPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const user = await requireClient();
  const shipment = await getShipment(id);
  if (!shipment || shipment.senderId !== user.id) notFound();

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3">
        <Link href="/client">
          <Button variant="ghost" size="icon">
            <ArrowLeft className="h-4 w-4" />
          </Button>
        </Link>
        <div>
          <div className="flex items-center gap-2">
            <h1 className="font-display text-2xl font-bold tracking-tight">{shipment.trackingNumber}</h1>
            <ShipmentStatusBadge status={shipment.status} />
          </div>
          <p className="text-sm text-muted-foreground">
            {shipment.origin} → {shipment.destination}
          </p>
        </div>
      </div>

      <TrackingSteps status={shipment.status} />

      <div className="grid gap-6 lg:grid-cols-2">
        <div className="glass rounded-3xl p-6">
          <h2 className="font-display text-lg font-semibold">Détails</h2>
          <div className="mt-4 space-y-3 text-sm">
            <Row label="Destinataire" value={`${shipment.recipientName} · ${shipment.recipientPhone}`} />
            <Row label="Poids" value={`${shipment.weightKg} kg`} />
            <Row label="Prix" value={formatCurrency(shipment.price)} />
            <Row label="Enlèvement" value={formatDateTime(shipment.pickupDate)} />
            <Row label="Livraison" value={shipment.deliveredAt ? formatDateTime(shipment.deliveredAt) : "—"} />
          </div>
          {shipment.notes && (
            <div className="mt-4 rounded-2xl border border-border/40 bg-white/[0.02] p-3 text-sm text-muted-foreground">
              {shipment.notes}
            </div>
          )}
        </div>

        <div className="glass rounded-3xl p-6">
          <h2 className="font-display text-lg font-semibold">Carte</h2>
          <div className="mt-4">
            <ShipmentMap origin={shipment.origin} destination={shipment.destination} height={240} />
          </div>
        </div>
      </div>

      <div className="glass rounded-3xl p-6">
        <h2 className="font-display text-lg font-semibold">Chronologie</h2>
        <div className="mt-4">
          <ShipmentTimeline events={shipment.events} />
        </div>
      </div>

      <div className="glass rounded-3xl p-6">
        <h2 className="font-display text-lg font-semibold">Documents</h2>
        <div className="mt-4 flex flex-wrap gap-2">
          <DocumentButtons type="contract" id={shipment.id} label="Contrat de transport" />
          <DocumentButtons type="delivery-note" id={shipment.id} label="Bordereau de livraison" />
          {shipment.invoice && <DocumentButtons type="invoice" id={shipment.invoice.id} label="Facture" />}
        </div>
      </div>
    </div>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-center justify-between rounded-2xl border border-border/40 bg-white/[0.02] px-3 py-2">
      <span className="text-muted-foreground">{label}</span>
      <span className="font-medium">{value}</span>
    </div>
  );
}
