import { listInvoices, listShipments, listClients } from "@/lib/data";
import { formatCurrency, formatDate } from "@/lib/utils";
import { updateInvoiceStatusAction, createInvoiceAction } from "@/app/actions/invoices";
import { INVOICE_STATUS_LABELS, INVOICE_STATUS_TONES } from "@/lib/constants";
import { Button } from "@/components/ui/button";
import { Select } from "@/components/ui/select";
import { DocumentButtons } from "@/components/documents/document-buttons";
import { Badge } from "@/components/ui/badge";
import { Plus } from "lucide-react";

export default async function InvoicesPage() {
  const [invoices, shipments, clients] = await Promise.all([
    listInvoices(),
    listShipments(),
    listClients(),
  ]);
  const clientMap = new Map(clients.map((c) => [c.id, c]));
  const shipmentMap = new Map(shipments.map((s) => [s.id, s]));
  const deliveredWithoutInvoice = shipments.filter(
    (s) => s.status === "delivered" && !invoices.some((i) => i.shipmentId === s.id),
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs font-medium uppercase tracking-widest text-primary">Facturation</p>
          <h1 className="mt-1 font-display text-3xl font-bold tracking-tight">Factures</h1>
          <p className="mt-1 text-sm text-muted-foreground">{invoices.length} factures émises</p>
        </div>
        {deliveredWithoutInvoice.length > 0 && (
          <form action={createInvoiceAction} className="flex items-center gap-2">
            <Select name="shipmentId" className="w-64">
              {deliveredWithoutInvoice.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.trackingNumber} · {s.recipientName}
                </option>
              ))}
            </Select>
            <Button type="submit" size="sm">
              <Plus className="h-4 w-4" />
              Générer
            </Button>
          </form>
        )}
      </div>

      <div className="glass overflow-hidden rounded-3xl">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-border/60 bg-white/[0.02] text-left text-xs uppercase tracking-wider text-muted-foreground">
                <th className="px-4 py-3">Numéro</th>
                <th className="px-4 py-3">Client</th>
                <th className="px-4 py-3">Mission</th>
                <th className="px-4 py-3">Montant HT</th>
                <th className="px-4 py-3">TVA</th>
                <th className="px-4 py-3">Total TTC</th>
                <th className="px-4 py-3">Statut</th>
                <th className="px-4 py-3">Échéance</th>
                <th className="px-4 py-3" />
              </tr>
            </thead>
            <tbody>
              {invoices.map((inv) => {
                const client = clientMap.get(inv.clientId);
                const shipment = shipmentMap.get(inv.shipmentId);
                return (
                  <tr key={inv.id} className="border-b border-border/40 transition-colors hover:bg-white/[0.03]">
                    <td className="px-4 py-3 font-mono text-xs text-primary">{inv.invoiceNumber}</td>
                    <td className="px-4 py-3">{client?.fullName ?? "—"}</td>
                    <td className="px-4 py-3 text-muted-foreground">{shipment?.trackingNumber ?? "—"}</td>
                    <td className="px-4 py-3">{formatCurrency(inv.amount)}</td>
                    <td className="px-4 py-3 text-muted-foreground">{formatCurrency(inv.tax)}</td>
                    <td className="px-4 py-3 font-medium">{formatCurrency(inv.amount + inv.tax)}</td>
                    <td className="px-4 py-3">
                      <Badge className={INVOICE_STATUS_TONES[inv.status]}>{INVOICE_STATUS_LABELS[inv.status]}</Badge>
                    </td>
                    <td className="px-4 py-3 text-xs text-muted-foreground">{formatDate(inv.dueDate)}</td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2">
                        <DocumentButtons type="invoice" id={inv.id} label="PDF" />
                        <form action={updateInvoiceStatusAction}>
                          <input type="hidden" name="id" value={inv.id} />
                          <select
                            name="status"
                            defaultValue={inv.status}
                            onChange={(e) => {
                              const form = e.currentTarget.form;
                              if (form) form.requestSubmit();
                            }}
                            className="h-8 rounded-lg border border-border/60 bg-white/[0.03] px-2 text-xs"
                          >
                            {Object.entries(INVOICE_STATUS_LABELS).map(([value, label]) => (
                              <option key={value} value={value}>
                                {label}
                              </option>
                            ))}
                          </select>
                        </form>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
