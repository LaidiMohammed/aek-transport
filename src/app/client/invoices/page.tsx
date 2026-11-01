import { requireClient } from "@/lib/auth/session";
import { listInvoices } from "@/lib/data";
import { formatCurrency, formatDate } from "@/lib/utils";
import { INVOICE_STATUS_LABELS, INVOICE_STATUS_TONES } from "@/lib/constants";
import { DocumentButtons } from "@/components/documents/document-buttons";
import { Badge } from "@/components/ui/badge";

export default async function ClientInvoicesPage() {
  const user = await requireClient();
  const invoices = await listInvoices(user.id);

  return (
    <div className="space-y-6">
      <div>
        <p className="text-xs font-medium uppercase tracking-widest text-primary">Facturation</p>
        <h1 className="mt-1 font-display text-3xl font-bold tracking-tight">Mes factures</h1>
        <p className="mt-1 text-sm text-muted-foreground">{invoices.length} facture{invoices.length > 1 ? "s" : ""}</p>
      </div>

      <div className="glass overflow-hidden rounded-3xl">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-border/60 bg-white/[0.02] text-left text-xs uppercase tracking-wider text-muted-foreground">
                <th className="px-4 py-3">Numéro</th>
                <th className="px-4 py-3">Émission</th>
                <th className="px-4 py-3">Échéance</th>
                <th className="px-4 py-3">Montant</th>
                <th className="px-4 py-3">Statut</th>
                <th className="px-4 py-3" />
              </tr>
            </thead>
            <tbody>
              {invoices.map((inv) => (
                <tr key={inv.id} className="border-b border-border/40 transition-colors hover:bg-white/[0.03]">
                  <td className="px-4 py-3 font-mono text-xs text-primary">{inv.invoiceNumber}</td>
                  <td className="px-4 py-3 text-muted-foreground">{formatDate(inv.issuedAt)}</td>
                  <td className="px-4 py-3 text-muted-foreground">{formatDate(inv.dueDate)}</td>
                  <td className="px-4 py-3 font-medium">{formatCurrency(inv.amount + inv.tax)}</td>
                  <td className="px-4 py-3">
                    <Badge className={INVOICE_STATUS_TONES[inv.status]}>{INVOICE_STATUS_LABELS[inv.status]}</Badge>
                  </td>
                  <td className="px-4 py-3">
                    <DocumentButtons type="invoice" id={inv.id} label="PDF" />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
