import { requireDriver } from "@/lib/auth/session";
import { getShipment } from "@/lib/data";
import { formatCurrency, formatDateTime } from "@/lib/utils";
import { notFound } from "next/navigation";
import { ShipmentStatusBadge } from "@/components/shipments/status-badge";
import { TrackingSteps } from "@/components/shipments/tracking-steps";
import { ShipmentTimeline } from "@/components/shipments/timeline";
import { DriverStatusButton } from "@/components/driver/status-button";
import { nextDriverStatus } from "@/lib/shipments/status";
import { SERVICE_STATIONS, SERVICE_STATION_TYPE_LABELS } from "@/lib/constants";
import { estimateRoute } from "@/lib/geo";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";

import { ShipmentMapLoader as ShipmentMap } from "@/components/tracking/shipment-map-loader";
import { WeatherAlert } from "@/components/weather/weather-alert";

export default async function DriverMissionPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const user = await requireDriver();
  const shipment = await getShipment(id);
  if (!shipment || shipment.driverId !== user.id) notFound();

  const next = nextDriverStatus(shipment.status);

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3">
        <Link href="/driver">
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

      <div className="glass rounded-3xl p-5">
        <h2 className="font-display text-lg font-semibold">Détails de la mission</h2>
        <div className="mt-4 grid gap-3 sm:grid-cols-2">
          <Info label="Destinataire" value={`${shipment.recipientName} · ${shipment.recipientPhone}`} />
          <Info label="Expéditeur" value={shipment.sender?.fullName ?? "—"} />
          <Info label="Poids" value={`${shipment.weightKg} kg`} />
          <Info label="Prix" value={formatCurrency(shipment.price)} />
          <Info label="Enlèvement" value={formatDateTime(shipment.pickupDate)} />
          <Info label="Véhicule" value={shipment.vehicle ? `${shipment.vehicle.model} · ${shipment.vehicle.registrationNumber}` : "—"} />
        </div>
        {shipment.notes && (
          <div className="mt-4 rounded-2xl border border-border/40 bg-white/[0.02] p-3 text-sm text-muted-foreground">
            {shipment.notes}
          </div>
        )}
      </div>

      {next && (
        <div className="glass rounded-3xl p-5">
          <h2 className="font-display text-lg font-semibold">Action</h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Prochaine étape : {next === "picked_up" ? "prise en charge" : next === "in_transit" ? "mise en transit" : "livraison"}
          </p>
          <div className="mt-4">
            <DriverStatusButton
              shipmentId={shipment.id}
              status={next}
              requiresSignature={next === "delivered"}
            />
          </div>
        </div>
      )}

      <div className="glass rounded-3xl p-5">
        <h2 className="font-display text-lg font-semibold">Carte</h2>
        <div className="mt-4">
          <ShipmentMap origin={shipment.origin} destination={shipment.destination} height={260} />
        </div>
      </div>

      <div className="glass rounded-3xl p-5">
        <h2 className="font-display text-lg font-semibold">Météo & conseils de conduite</h2>
        <div className="mt-4 grid gap-3 sm:grid-cols-2">
          <WeatherAlert city={shipment.origin} />
          <WeatherAlert city={shipment.destination} />
        </div>
      </div>

      <div className="glass rounded-3xl p-5">
        <h2 className="font-display text-lg font-semibold">Objectif & assistance</h2>
        {(() => {
          const route = estimateRoute(shipment.origin, shipment.destination);
          const stations = SERVICE_STATIONS.filter((s) =>
            [shipment.origin, shipment.destination].includes(s.city),
          );
          return (
            <div className="mt-4 space-y-4">
              <div className="grid gap-3 sm:grid-cols-3">
                <div className="rounded-2xl border border-border/40 bg-white/[0.02] p-3">
                  <p className="text-[11px] uppercase tracking-wider text-muted-foreground">Destination</p>
                  <p className="mt-1 text-sm font-medium">{shipment.destination}</p>
                </div>
                <div className="rounded-2xl border border-border/40 bg-white/[0.02] p-3">
                  <p className="text-[11px] uppercase tracking-wider text-muted-foreground">Distance</p>
                  <p className="mt-1 text-sm font-medium">{route ? `${route.distance} km` : "—"}</p>
                </div>
                <div className="rounded-2xl border border-border/40 bg-white/[0.02] p-3">
                  <p className="text-[11px] uppercase tracking-wider text-muted-foreground">Temps estimé</p>
                  <p className="mt-1 text-sm font-medium">{route ? `${route.hours} h` : "—"}</p>
                </div>
              </div>
              {stations.length > 0 && (
                <div>
                  <p className="text-xs font-medium uppercase tracking-widest text-muted-foreground">
                    Stations & mécaniciens à proximité
                  </p>
                  <div className="mt-2 space-y-2">
                    {stations.map((s) => (
                      <div key={s.id} className="flex items-center justify-between rounded-2xl border border-border/40 bg-white/[0.02] px-3 py-2 text-sm">
                        <div>
                          <p className="font-medium">{s.name}</p>
                          <p className="text-xs text-muted-foreground">
                            {SERVICE_STATION_TYPE_LABELS[s.type]} · {s.address}
                          </p>
                        </div>
                        <div className="text-right text-xs text-muted-foreground">
                          <p>{s.hours}</p>
                          <p>{s.phone}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          );
        })()}
      </div>

      <div className="glass rounded-3xl p-5">
        <h2 className="font-display text-lg font-semibold">Chronologie</h2>
        <div className="mt-4">
          <ShipmentTimeline events={shipment.events} />
        </div>
      </div>
    </div>
  );
}

function Info({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-2xl border border-border/40 bg-white/[0.02] p-3">
      <p className="text-[11px] uppercase tracking-wider text-muted-foreground">{label}</p>
      <p className="mt-1 text-sm font-medium">{value}</p>
    </div>
  );
}
