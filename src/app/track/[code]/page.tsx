import { getPublicTracking } from "@/lib/data";
import { formatDateTime } from "@/lib/utils";
import { SHIPMENT_STATUS_LABELS, SHIPMENT_STATUS_TONES } from "@/lib/constants";
import { TrackingSteps } from "@/components/shipments/tracking-steps";
import { DocumentButtons } from "@/components/documents/document-buttons";
import { Badge } from "@/components/ui/badge";
import { TrackingSearch } from "@/components/tracking/tracking-search";
import { ShipmentMapLoader as ShipmentMap } from "@/components/tracking/shipment-map-loader";
import Link from "next/link";
import { Package, Calendar, Truck } from "lucide-react";



export default async function PublicTrackingPage({ params }: { params: Promise<{ code: string }> }) {
  const { code } = await params;
  const tracking = await getPublicTracking(code);

  if (!tracking) {
    return (
      <div className="relative min-h-screen overflow-hidden">
        <div className="grid-bg absolute inset-0 opacity-40" />
        <div className="relative mx-auto max-w-2xl px-4 py-24 text-center">
          <div className="glass rounded-3xl p-10">
            <Package className="mx-auto h-12 w-12 text-muted-foreground" />
            <h1 className="mt-4 font-display text-2xl font-bold">Colis introuvable</h1>
            <p className="mt-2 text-sm text-muted-foreground">
              Aucune mission ne correspond au code <span className="font-mono">{code}</span>.
            </p>
            <div className="mt-6 flex justify-center">
              <TrackingSearch defaultValue={code} />
            </div>
            <Link href="/track" className="mt-4 inline-block text-sm text-primary hover:underline">
              Retour au suivi
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="relative min-h-screen overflow-hidden">
      <div className="grid-bg absolute inset-0 opacity-40" />
      <div className="relative mx-auto max-w-4xl px-4 py-12">
        <div className="mb-6 flex items-center justify-between">
          <Link href="/track" className="text-sm text-muted-foreground hover:text-foreground">
            ← Retour
          </Link>
          <TrackingSearch compact />
        </div>

        <div className="glass rounded-3xl p-6 sm:p-8">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <p className="text-xs font-medium uppercase tracking-widest text-muted-foreground">Suivi de colis</p>
              <h1 className="mt-1 font-display text-3xl font-bold tracking-tight">{tracking.trackingNumber}</h1>
              <p className="mt-1 text-sm text-muted-foreground">
                {tracking.origin} → {tracking.destination}
              </p>
            </div>
            <span className={`inline-flex items-center rounded-full border px-3 py-1 text-sm font-medium ${SHIPMENT_STATUS_TONES[tracking.status]}`}>
              {SHIPMENT_STATUS_LABELS[tracking.status]}
            </span>
          </div>

          <div className="mt-6 grid gap-4 sm:grid-cols-3">
            <Info icon={Package} label="Destinataire" value={tracking.recipientName} />
            <Info icon={Truck} label="Véhicule" value={tracking.vehicleLabel ?? "—"} />
            <Info icon={Calendar} label="Enlèvement" value={formatDateTime(tracking.pickupDate)} />
          </div>

          <div className="mt-6">
            <TrackingSteps status={tracking.status} />
          </div>
        </div>

        <div className="mt-6 grid gap-6 lg:grid-cols-2">
          <div className="glass rounded-3xl p-6">
            <h2 className="font-display text-lg font-semibold">Carte</h2>
            <div className="mt-4">
              <ShipmentMap origin={tracking.origin} destination={tracking.destination} height={280} />
            </div>
          </div>

          <div className="glass rounded-3xl p-6">
            <h2 className="font-display text-lg font-semibold">Chronologie</h2>
            <ol className="mt-4 space-y-4 border-l border-border/60 pl-6">
              {tracking.events.map((event, index) => (
                <li key={index} className="relative">
                  <span className="absolute -left-[29px] top-1.5 h-3 w-3 rounded-full border-2 border-background bg-primary" />
                  <div className="flex flex-wrap items-center gap-2">
                    <Badge className={SHIPMENT_STATUS_TONES[event.status]}>{SHIPMENT_STATUS_LABELS[event.status]}</Badge>
                    <span className="text-xs text-muted-foreground">{formatDateTime(event.createdAt)}</span>
                  </div>
                  <p className="mt-1 text-sm font-medium">{event.note}</p>
                  <p className="text-xs text-muted-foreground">{event.location}</p>
                </li>
              ))}
            </ol>
          </div>
        </div>

        <div className="mt-6 glass rounded-3xl p-6">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <h2 className="font-display text-lg font-semibold">Justificatif</h2>
              <p className="mt-1 text-sm text-muted-foreground">
                Téléchargez un récapitulatif de suivi au format PDF.
              </p>
            </div>
            <DocumentButtons type="tracking" id={tracking.trackingNumber} label="Télécharger le justificatif" />
          </div>
        </div>
      </div>
    </div>
  );
}

function Info({ icon: Icon, label, value }: { icon: React.ComponentType<{ className?: string }>; label: string; value: string }) {
  return (
    <div className="rounded-2xl border border-border/40 bg-white/[0.02] p-3">
      <div className="flex items-center gap-2">
        <Icon className="h-4 w-4 text-primary" />
        <p className="text-[11px] uppercase tracking-wider text-muted-foreground">{label}</p>
      </div>
      <p className="mt-1 truncate text-sm font-medium">{value}</p>
    </div>
  );
}
