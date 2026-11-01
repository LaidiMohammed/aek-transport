import { getDashboardData } from "@/lib/data";
import { formatCurrency, formatRelative } from "@/lib/utils";
import { AnimatedNumber } from "@/components/motion/animated-number";
import { ScrollReveal } from "@/components/motion/scroll-reveal";
import { TiltCard } from "@/components/motion/tilt-card";
import { ActivityChart } from "@/components/dashboard/activity-chart";
import { FleetDonut } from "@/components/dashboard/fleet-donut";
import { ShipmentStatusBadge } from "@/components/shipments/status-badge";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import { ArrowRight, Truck, Package, Users, Banknote, AlertTriangle, CheckCircle2 } from "lucide-react";

export default async function DashboardPage() {
  const data = await getDashboardData();

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs font-medium uppercase tracking-widest text-primary">Vue d’ensemble</p>
          <h1 className="mt-1 font-display text-3xl font-bold tracking-tight">Bonjour, Nadia.</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            {data.stats.activeShipments} missions actives · {data.stats.availableVehicles} véhicules disponibles
          </p>
        </div>
        <Link href="/dashboard/shipments">
          <Button>
            Nouvelle expédition
            <ArrowRight className="h-4 w-4" />
          </Button>
        </Link>
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-12">
        <ScrollReveal className="md:col-span-3">
          <TiltCard>
            <div className="glass relative overflow-hidden rounded-3xl p-5">
              <div className="flex items-center justify-between">
                <span className="text-xs text-muted-foreground">Missions actives</span>
                <Package className="h-4 w-4 text-primary" />
              </div>
              <p className="mt-3 font-display text-4xl font-bold">
                <AnimatedNumber value={data.stats.activeShipments} />
              </p>
              <p className="mt-1 text-xs text-muted-foreground">
                {data.stats.deliveredThisMonth} livrées ce mois
              </p>
            </div>
          </TiltCard>
        </ScrollReveal>

        <ScrollReveal delay={0.05} className="md:col-span-3">
          <TiltCard>
            <div className="glass relative overflow-hidden rounded-3xl p-5">
              <div className="flex items-center justify-between">
                <span className="text-xs text-muted-foreground">Véhicules disponibles</span>
                <Truck className="h-4 w-4 text-emerald-400" />
              </div>
              <p className="mt-3 font-display text-4xl font-bold">
                <AnimatedNumber value={data.stats.availableVehicles} />
                <span className="text-xl text-muted-foreground">/{data.stats.totalVehicles}</span>
              </p>
              <p className="mt-1 text-xs text-muted-foreground">Prêts à partir</p>
            </div>
          </TiltCard>
        </ScrollReveal>

        <ScrollReveal delay={0.1} className="md:col-span-3">
          <TiltCard>
            <div className="glass relative overflow-hidden rounded-3xl p-5">
              <div className="flex items-center justify-between">
                <span className="text-xs text-muted-foreground">Chauffeurs actifs</span>
                <Users className="h-4 w-4 text-accent" />
              </div>
              <p className="mt-3 font-display text-4xl font-bold">
                <AnimatedNumber value={data.stats.activeDrivers} />
              </p>
              <p className="mt-1 text-xs text-muted-foreground">En service</p>
            </div>
          </TiltCard>
        </ScrollReveal>

        <ScrollReveal delay={0.15} className="md:col-span-3">
          <TiltCard>
            <div className="glass relative overflow-hidden rounded-3xl p-5">
              <div className="flex items-center justify-between">
                <span className="text-xs text-muted-foreground">Chiffre d’affaires</span>
                <Banknote className="h-4 w-4 text-amber-400" />
              </div>
              <p className="mt-3 font-display text-3xl font-bold">
                {formatCurrency(data.stats.revenue, { compact: true })}
              </p>
              <p className="mt-1 text-xs text-muted-foreground">
                {data.stats.pendingInvoices} factures en attente
              </p>
            </div>
          </TiltCard>
        </ScrollReveal>

        <ScrollReveal delay={0.2} className="md:col-span-7">
          <div className="glass rounded-3xl p-6">
            <div className="mb-4 flex items-center justify-between">
              <div>
                <p className="text-xs font-medium uppercase tracking-widest text-muted-foreground">Activité</p>
                <h3 className="font-display text-lg font-semibold">7 derniers jours</h3>
              </div>
            </div>
            <ActivityChart data={data.activity} />
          </div>
        </ScrollReveal>

        <ScrollReveal delay={0.25} className="md:col-span-5">
          <div className="glass rounded-3xl p-6">
            <p className="text-xs font-medium uppercase tracking-widest text-muted-foreground">Flotte</p>
            <h3 className="font-display text-lg font-semibold">Répartition</h3>
            <div className="mt-4">
              <FleetDonut fleet={data.fleet} />
            </div>
          </div>
        </ScrollReveal>

        <ScrollReveal delay={0.3} className="md:col-span-7">
          <div className="glass rounded-3xl p-6">
            <div className="mb-4 flex items-center justify-between">
              <div>
                <p className="text-xs font-medium uppercase tracking-widest text-muted-foreground">Missions récentes</p>
                <h3 className="font-display text-lg font-semibold">Dernières expéditions</h3>
              </div>
              <Link href="/dashboard/shipments" className="text-xs font-medium text-primary hover:underline">
                Voir tout
              </Link>
            </div>
            <div className="space-y-2">
              {data.recentShipments.slice(0, 6).map((s) => (
                <Link
                  key={s.id}
                  href={`/dashboard/shipments/${s.id}`}
                  className="flex items-center gap-3 rounded-2xl border border-border/40 bg-white/[0.02] px-3 py-2.5 transition-colors hover:bg-white/[0.05]"
                >
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-xs text-primary">{s.trackingNumber}</span>
                      <ShipmentStatusBadge status={s.status} />
                    </div>
                    <p className="mt-0.5 truncate text-sm text-muted-foreground">
                      {s.origin} → {s.destination} · {s.recipientName}
                    </p>
                  </div>
                  <span className="text-xs text-muted-foreground">{formatRelative(s.updatedAt)}</span>
                </Link>
              ))}
            </div>
          </div>
        </ScrollReveal>

        <ScrollReveal delay={0.35} className="md:col-span-5">
          <div className="glass rounded-3xl p-6">
            <div className="mb-4 flex items-center justify-between">
              <div>
                <p className="text-xs font-medium uppercase tracking-widest text-muted-foreground">Alertes</p>
                <h3 className="font-display text-lg font-semibold">À surveiller</h3>
              </div>
              {data.alerts.length > 0 && <Badge variant="danger">{data.alerts.length}</Badge>}
            </div>
            {data.alerts.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-8 text-center">
                <CheckCircle2 className="h-10 w-10 text-emerald-400" />
                <p className="mt-3 text-sm text-muted-foreground">Aucune alerte pour le moment</p>
              </div>
            ) : (
              <div className="space-y-2">
                {data.alerts.map((alert) => (
                  <Link
                    key={alert.id}
                    href={alert.href}
                    className="flex items-start gap-3 rounded-2xl border border-border/40 bg-white/[0.02] px-3 py-2.5 transition-colors hover:bg-white/[0.05]"
                  >
                    <AlertTriangle
                      className={`mt-0.5 h-4 w-4 shrink-0 ${
                        alert.tone === "danger" ? "text-rose-400" : "text-amber-400"
                      }`}
                    />
                    <div className="min-w-0">
                      <p className="text-sm font-medium">{alert.title}</p>
                      <p className="truncate text-xs text-muted-foreground">{alert.description}</p>
                    </div>
                  </Link>
                ))}
              </div>
            )}
          </div>
        </ScrollReveal>
      </div>
    </div>
  );
}
