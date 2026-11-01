import { getShipment, listVehicles, listDrivers } from "@/lib/data";
import { formatCurrency, formatDate, formatDateTime } from "@/lib/utils";
import { notFound } from "next/navigation";
import { ShipmentStatusBadge } from "@/components/shipments/status-badge";
import { AssignmentForm } from "@/components/shipments/assignment-form";
import { AdminStatusActions } from "@/components/shipments/admin-status-actions";
import { ShipmentFormDialog } from "@/components/shipments/form-dialog";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { TrackingSteps } from "@/components/shipments/tracking-steps";
import { ShipmentTimeline } from "@/components/shipments/timeline";
import { DocumentButtons } from "@/components/documents/document-buttons";
import { ShipmentMapLoader as ShipmentMap } from "@/components/tracking/shipment-map-loader";
import Link from "next/link";
import { ArrowLeft, MapPin, User, Calendar, Weight, Banknote } from "lucide-react";


export default async function ShipmentDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const [shipment, vehicles, drivers] = await Promise.all([
    getShipment(id),
    listVehicles(),
    listDrivers(),
  ]);
  if (!shipment) notFound();

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <Link href="/dashboard/shipments">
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
              {shipment.origin} → {shipment.destination} · {shipment.recipientName}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <DocumentButtons type="contract" id={shipment.id} label="Contrat" />
          <DocumentButtons type="delivery-note" id={shipment.id} label="Bordereau" />
          {shipment.invoice && <DocumentButtons type="invoice" id={shipment.invoice.id} label="Facture" />}
          <ShipmentFormDialog
            mode="edit"
            shipment={shipment}
            clients={shipment.sender ? [{ id: shipment.sender.id, fullName: shipment.sender.fullName, email: shipment.sender.email }] : []}
            vehicles={vehicles.map((v) => ({ id: v.id, registrationNumber: v.registrationNumber, model: v.model }))}
            drivers={drivers.map((d) => ({ id: d.id, fullName: d.fullName }))}
            trigger={<Button variant="secondary" size="sm">Modifier</Button>}
          />
        </div>
      </div>

      <TrackingSteps status={shipment.status} />

      <div className="grid gap-6 lg:grid-cols-12">
        <div className="space-y-6 lg:col-span-7">
          <div className="glass rounded-3xl p-6">
            <h2 className="font-display text-lg font-semibold">Informations</h2>
            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              <InfoRow icon={User} label="Expéditeur" value={shipment.sender?.fullName ?? "—"} />
              <InfoRow icon={User} label="Destinataire" value={`${shipment.recipientName} · ${shipment.recipientPhone}`} />
              <InfoRow icon={MapPin} label="Départ" value={shipment.origin} />
              <InfoRow icon={MapPin} label="Arrivée" value={shipment.destination} />
              <InfoRow icon={Weight} label="Poids" value={`${shipment.weightKg} kg`} />
              <InfoRow icon={Banknote} label="Prix" value={formatCurrency(shipment.price)} />
              <InfoRow icon={Calendar} label="Enlèvement" value={formatDateTime(shipment.pickupDate)} />
              <InfoRow icon={Calendar} label="Livraison" value={shipment.deliveredAt ? formatDateTime(shipment.deliveredAt) : "—"} />
            </div>
            {shipment.notes && (
              <div className="mt-4 rounded-2xl border border-border/60 bg-white/[0.02] p-4 text-sm text-muted-foreground">
                {shipment.notes}
              </div>
            )}
          </div>

          <div className="glass rounded-3xl p-6">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="font-display text-lg font-semibold">Chronologie</h2>
              <AdminStatusActions shipmentId={shipment.id} currentStatus={shipment.status} />
            </div>
            <ShipmentTimeline events={shipment.events} />
          </div>

          {shipment.checklists.length > 0 && (
            <div className="glass rounded-3xl p-6">
              <h2 className="font-display text-lg font-semibold">Checklists liées</h2>
              <div className="mt-4 space-y-3">
                {shipment.checklists.map((c) => (
                  <div key={c.id} className="rounded-2xl border border-border/60 bg-white/[0.02] p-4 text-sm">
                    <div className="flex items-center justify-between">
                      <span className="font-medium">Contrôle du {formatDate(c.checkedAt)}</span>
                      <Badge variant={c.brakesOk && c.tiresOk && c.lightsOk && c.fluidsOk ? "success" : "warning"}>
                        {c.brakesOk && c.tiresOk && c.lightsOk && c.fluidsOk ? "Conforme" : "Anomalie"}
                      </Badge>
                    </div>
                    <p className="mt-1 text-xs text-muted-foreground">
                      Carburant : {c.fuelLevel} · {c.comments || "RAS"}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        <div className="space-y-6 lg:col-span-5">
          <div className="glass rounded-3xl p-6">
            <h2 className="font-display text-lg font-semibold">Affectation</h2>
            <p className="mt-1 text-xs text-muted-foreground">
              {shipment.vehicle ? `${shipment.vehicle.model} · ${shipment.vehicle.registrationNumber}` : "Aucun véhicule"}
              {" · "}
              {shipment.driver?.fullName ?? "Aucun chauffeur"}
            </p>
            <div className="mt-4">
              <AssignmentForm
                shipmentId={shipment.id}
                vehicles={vehicles.map((v) => ({ id: v.id, registrationNumber: v.registrationNumber, model: v.model }))}
                drivers={drivers.map((d) => ({ id: d.id, fullName: d.fullName }))}
                currentVehicleId={shipment.vehicleId}
                currentDriverId={shipment.driverId}
              />
            </div>
          </div>

          <div className="glass rounded-3xl p-6">
            <h2 className="font-display text-lg font-semibold">Documents</h2>
            <p className="mt-1 text-xs text-muted-foreground">Génération PDF à la demande.</p>
            <div className="mt-4 flex flex-wrap gap-2">
              <DocumentButtons type="contract" id={shipment.id} label="Contrat de transport" />
              <DocumentButtons type="delivery-note" id={shipment.id} label="Bordereau de livraison" />
              {shipment.invoice && (
                <DocumentButtons type="invoice" id={shipment.invoice.id} label="Facture" />
              )}
            </div>
            {shipment.signatureUrl && (
              <div className="mt-4 rounded-2xl border border-border/60 bg-white/[0.02] p-3">
                <p className="text-xs text-muted-foreground">Signature recueillie</p>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={shipment.signatureUrl} alt="Signature" className="mt-2 h-16 w-auto" />
              </div>
            )}
          </div>

          <div className="glass rounded-3xl p-6">
            <h2 className="font-display text-lg font-semibold">Carte</h2>
            <div className="mt-4">
              <ShipmentMap origin={shipment.origin} destination={shipment.destination} />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function InfoRow({
  icon: Icon,
  label,
  value,
}: {
  icon: React.ComponentType<{ className?: string }>;
  label: string;
  value: string;
}) {
  return (
    <div className="flex items-start gap-3 rounded-2xl border border-border/40 bg-white/[0.02] p-3">
      <Icon className="mt-0.5 h-4 w-4 text-primary" />
      <div className="min-w-0">
        <p className="text-[11px] uppercase tracking-wider text-muted-foreground">{label}</p>
        <p className="truncate text-sm font-medium">{value}</p>
      </div>
    </div>
  );
}


