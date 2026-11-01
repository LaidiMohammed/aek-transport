import { requireClient } from "@/lib/auth/session";
import { listShipments, listInvoices } from "@/lib/data";
import { formatCurrency, formatRelative } from "@/lib/utils";
import { ShipmentStatusBadge } from "@/components/shipments/status-badge";
import { ShipmentFormDialog } from "@/components/shipments/form-dialog";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import Link from "next/link";
import { Package, Plus, Truck, FileText } from "lucide-react";

export default async function ClientPage() {
  const user = await requireClient();
  const [shipments, invoices] = await Promise.all([
    listShipments({ clientId: user.id }),
    listInvoices(user.id),
  ]);

  const active = shipments.filter((s) => s.status !== "delivered" && s.status !== "cancelled");
  const delivered = shipments.filter((s) => s.status === "delivered");

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs font-medium uppercase tracking-widest text-primary">Portail client</p>
          <h1 className="mt-1 font-display text-3xl font-bold tracking-tight">Bonjour, {user.fullName.split(" ")[0]}.</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            {active.length} colis en cours · {delivered.length} livré{delivered.length > 1 ? "s" : ""}
          </p>
        </div>
        <ShipmentFormDialog
          lockedSenderId={user.id}
          trigger={
            <Button>
              <Plus className="h-4 w-4" />
              Nouvelle expédition
            </Button>
          }
        />
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        <StatCard label="Expéditions actives" value={active.length} icon={Package} />
        <StatCard label="Livrées" value={delivered.length} icon={Truck} />
        <StatCard label="Factures en attente" value={invoices.filter((i) => i.status !== "paid").length} icon={FileText} />
      </div>

      <div className="glass rounded-3xl p-6">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="font-display text-lg font-semibold">Mes expéditions</h2>
        </div>
        {shipments.length === 0 ? (
          <div className="py-10 text-center text-sm text-muted-foreground">Aucune expédition pour le moment.</div>
        ) : (
          <div className="space-y-2">
            {shipments.map((s) => (
              <Link
                key={s.id}
                href={`/client/shipments/${s.id}`}
                className="flex items-center gap-3 rounded-2xl border border-border/40 bg-white/[0.02] px-4 py-3 transition-colors hover:bg-white/[0.05]"
              >
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-xs text-primary">{s.trackingNumber}</span>
                    <ShipmentStatusBadge status={s.status} />
                  </div>
                  <p className="mt-0.5 text-sm text-muted-foreground">
                    {s.origin} → {s.destination} · {s.recipientName}
                  </p>
                </div>
                <div className="text-right">
                  <p className="text-sm font-medium">{formatCurrency(s.price)}</p>
                  <p className="text-xs text-muted-foreground">{formatRelative(s.updatedAt)}</p>
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>

      {invoices.length > 0 && (
        <div className="glass rounded-3xl p-6">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="font-display text-lg font-semibold">Factures récentes</h2>
            <Link href="/client/invoices" className="text-xs font-medium text-primary hover:underline">
              Voir tout
            </Link>
          </div>
          <div className="space-y-2">
            {invoices.slice(0, 4).map((inv) => (
              <div key={inv.id} className="flex items-center justify-between rounded-2xl border border-border/40 bg-white/[0.02] px-4 py-3">
                <div>
                  <p className="font-mono text-xs text-primary">{inv.invoiceNumber}</p>
                  <p className="text-xs text-muted-foreground">{formatRelative(inv.issuedAt)}</p>
                </div>
                <div className="flex items-center gap-3">
                  <Badge className={inv.status === "paid" ? "border-emerald-300/25 bg-emerald-400/10 text-emerald-200" : "border-amber-300/25 bg-amber-400/10 text-amber-200"}>
                    {inv.status === "paid" ? "Payée" : "En attente"}
                  </Badge>
                  <span className="font-medium">{formatCurrency(inv.amount + inv.tax)}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

function StatCard({ label, value, icon: Icon }: { label: string; value: number; icon: React.ComponentType<{ className?: string }> }) {
  return (
    <div className="glass rounded-3xl p-5">
      <div className="flex items-center justify-between">
        <span className="text-xs text-muted-foreground">{label}</span>
        <Icon className="h-4 w-4 text-primary" />
      </div>
      <p className="mt-3 font-display text-4xl font-bold">{value}</p>
    </div>
  );
}
