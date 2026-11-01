/* eslint-disable @typescript-eslint/no-explicit-any */
import {
  Document,
  Page,
  Text,
  View,
  Image as PdfImage,
  StyleSheet,
} from "@react-pdf/renderer";

const colors = {
  ink: "#0b1220",
  slate: "#475569",
  muted: "#94a3b8",
  primary: "#2563eb",
  accent: "#06b6d4",
  line: "#e2e8f0",
  soft: "#f1f5f9",
  success: "#059669",
};

const styles = StyleSheet.create({
  page: {
    padding: 40,
    fontSize: 10,
    fontFamily: "Helvetica",
    color: colors.ink,
    backgroundColor: "#ffffff",
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    marginBottom: 24,
    paddingBottom: 16,
    borderBottomWidth: 1,
    borderBottomColor: colors.line,
  },
  brand: {
    fontSize: 16,
    fontFamily: "Helvetica-Bold",
    color: colors.primary,
  },
  brandSub: {
    fontSize: 8,
    color: colors.muted,
    marginTop: 2,
    letterSpacing: 1.5,
    textTransform: "uppercase",
  },
  docTitle: {
    fontSize: 18,
    fontFamily: "Helvetica-Bold",
    textAlign: "right",
  },
  docRef: {
    fontSize: 9,
    color: colors.slate,
    textAlign: "right",
    marginTop: 4,
  },
  section: {
    marginTop: 16,
    marginBottom: 8,
  },
  sectionTitle: {
    fontSize: 11,
    fontFamily: "Helvetica-Bold",
    color: colors.primary,
    marginBottom: 8,
    textTransform: "uppercase",
    letterSpacing: 1,
  },
  row: {
    flexDirection: "row",
    justifyContent: "space-between",
    paddingVertical: 4,
    borderBottomWidth: 1,
    borderBottomColor: colors.soft,
  },
  label: {
    color: colors.slate,
    width: "40%",
  },
  value: {
    width: "60%",
    fontFamily: "Helvetica-Bold",
    textAlign: "right",
  },
  tableHeader: {
    flexDirection: "row",
    backgroundColor: colors.soft,
    paddingVertical: 6,
    paddingHorizontal: 8,
    borderTopLeftRadius: 4,
    borderTopRightRadius: 4,
  },
  tableRow: {
    flexDirection: "row",
    paddingVertical: 6,
    paddingHorizontal: 8,
    borderBottomWidth: 1,
    borderBottomColor: colors.soft,
  },
  th: {
    fontSize: 9,
    fontFamily: "Helvetica-Bold",
    color: colors.slate,
    textTransform: "uppercase",
  },
  td: {
    fontSize: 9,
  },
  footer: {
    position: "absolute",
    bottom: 24,
    left: 40,
    right: 40,
    flexDirection: "row",
    justifyContent: "space-between",
    fontSize: 8,
    color: colors.muted,
    borderTopWidth: 1,
    borderTopColor: colors.line,
    paddingTop: 8,
  },
  badge: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 4,
    fontSize: 8,
    fontFamily: "Helvetica-Bold",
    backgroundColor: colors.soft,
    color: colors.primary,
  },
  qr: {
    width: 70,
    height: 70,
  },
  signature: {
    marginTop: 24,
    flexDirection: "row",
    justifyContent: "space-between",
  },
  signatureBox: {
    width: "45%",
    borderTopWidth: 1,
    borderTopColor: colors.ink,
    paddingTop: 6,
    fontSize: 8,
    color: colors.slate,
  },
  note: {
    fontSize: 8,
    color: colors.muted,
    marginTop: 12,
    lineHeight: 1.4,
  },
});

function Header({ title, reference, date }: { title: string; reference: string; date: string }) {
  return (
    <View style={styles.header}>
      <View>
        <Text style={styles.brand}>NexTrans</Text>
        <Text style={styles.brandSub}>Transport & Logistics ERP</Text>
      </View>
      <View>
        <Text style={styles.docTitle}>{title}</Text>
        <Text style={styles.docRef}>Réf. {reference}</Text>
        <Text style={styles.docRef}>Date : {date}</Text>
      </View>
    </View>
  );
}

function Footer() {
  return (
    <View style={styles.footer} fixed>
      <Text>NexTrans — Document généré automatiquement</Text>
      <Text
        render={({ pageNumber, totalPages }) => `Page ${pageNumber} / ${totalPages}`}
      />
    </View>
  );
}

function InfoRow({ label, value }: { label: string; value: string }) {
  return (
    <View style={styles.row}>
      <Text style={styles.label}>{label}</Text>
      <Text style={styles.value}>{value}</Text>
    </View>
  );
}

export function ContractDocument({
  shipment,
  qrDataUrl,
}: {
  shipment: any;
  qrDataUrl: string;
}) {
  const date = new Date().toLocaleDateString("fr-FR");
  return (
    <Document>
      <Page size="A4" style={styles.page}>
        <Header title="Contrat de transport" reference={shipment.trackingNumber} date={date} />
        <View style={{ flexDirection: "row", gap: 16 }}>
          <View style={{ flex: 1 }}>
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Parties</Text>
              <InfoRow label="Transporteur" value="NexTrans SAS" />
              <InfoRow label="Expéditeur" value={shipment.sender?.fullName ?? "—"} />
              <InfoRow label="Destinataire" value={shipment.recipientName} />
              <InfoRow label="Tél. destinataire" value={shipment.recipientPhone} />
            </View>
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Itinéraire</Text>
              <InfoRow label="Origine" value={shipment.origin} />
              <InfoRow label="Destination" value={shipment.destination} />
              <InfoRow label="Date d’enlèvement" value={new Date(shipment.pickupDate).toLocaleString("fr-FR")} />
              <InfoRow label="Livraison prévue" value={shipment.deliveredAt ? new Date(shipment.deliveredAt).toLocaleString("fr-FR") : "À confirmer"} />
            </View>
          </View>
          <View style={{ width: 90, alignItems: "center" }}>
            <PdfImage src={qrDataUrl} style={styles.qr} />
            <Text style={{ fontSize: 7, color: colors.muted, marginTop: 4, textAlign: "center" }}>
              {shipment.trackingNumber}
            </Text>
          </View>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Marchandise</Text>
          <InfoRow label="Description" value={shipment.notes || "Marchandise générale"} />
          <InfoRow label="Poids" value={`${shipment.weightKg} kg`} />
          <InfoRow label="Véhicule" value={shipment.vehicle ? `${shipment.vehicle.model} (${shipment.vehicle.registrationNumber})` : "—"} />
          <InfoRow label="Chauffeur" value={shipment.driver?.fullName ?? "—"} />
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Conditions financières</Text>
          <InfoRow label="Prix HT" value={`${shipment.price.toFixed(2)} €`} />
          <InfoRow label="TVA (20%)" value={`${(shipment.price * 0.2).toFixed(2)} €`} />
          <InfoRow label="Total TTC" value={`${(shipment.price * 1.2).toFixed(2)} €`} />
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Conditions générales</Text>
          <Text style={styles.note}>
            Le transporteur s’engage à acheminer la marchandise dans les délais convenus. Toute réserve doit être
            formulée à la livraison. La responsabilité du transporteur est limitée conformément à la convention CMR.
            Ce document fait office de contrat de transport entre les parties.
          </Text>
        </View>

        <View style={styles.signature}>
          <View style={styles.signatureBox}>
            <Text>Signature de l’expéditeur</Text>
          </View>
          <View style={styles.signatureBox}>
            <Text>Signature du transporteur</Text>
          </View>
        </View>

        <Footer />
      </Page>
    </Document>
  );
}

export function DeliveryNoteDocument({
  shipment,
  qrDataUrl,
}: {
  shipment: any;
  qrDataUrl: string;
}) {
  const date = new Date().toLocaleDateString("fr-FR");
  return (
    <Document>
      <Page size="A4" style={styles.page}>
        <Header title="Bordereau de livraison" reference={shipment.trackingNumber} date={date} />
        <View style={{ flexDirection: "row", gap: 16 }}>
          <View style={{ flex: 1 }}>
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Expédition</Text>
              <InfoRow label="Tracking" value={shipment.trackingNumber} />
              <InfoRow label="Statut" value={shipment.status} />
              <InfoRow label="Origine" value={shipment.origin} />
              <InfoRow label="Destination" value={shipment.destination} />
              <InfoRow label="Poids" value={`${shipment.weightKg} kg`} />
            </View>
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Parties</Text>
              <InfoRow label="Expéditeur" value={shipment.sender?.fullName ?? "—"} />
              <InfoRow label="Destinataire" value={shipment.recipientName} />
              <InfoRow label="Tél." value={shipment.recipientPhone} />
              <InfoRow label="Chauffeur" value={shipment.driver?.fullName ?? "—"} />
            </View>
          </View>
          <View style={{ width: 90, alignItems: "center" }}>
            <PdfImage src={qrDataUrl} style={styles.qr} />
          </View>
        </View>

        {shipment.checklists?.length > 0 && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Contrôle sécurité</Text>
            {shipment.checklists.map((c: any) => (
              <View key={c.id} style={styles.row}>
                <Text style={styles.label}>{new Date(c.checkedAt).toLocaleDateString("fr-FR")}</Text>
                <Text style={styles.value}>
                  Freins {c.brakesOk ? "✓" : "✗"} · Pneus {c.tiresOk ? "✓" : "✗"} · Feux {c.lightsOk ? "✓" : "✗"} · Fluides {c.fluidsOk ? "✓" : "✗"} · {c.fuelLevel}
                </Text>
              </View>
            ))}
          </View>
        )}

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Signature de réception</Text>
          {shipment.signatureUrl ? (
            <PdfImage src={shipment.signatureUrl} style={{ width: 180, height: 60, objectFit: "contain" }} />
          ) : (
            <View style={{ height: 60, borderBottomWidth: 1, borderBottomColor: colors.ink }} />
          )}
          <Text style={styles.note}>
            Je soussigné(e) confirme avoir reçu la marchandise en bon état, sous réserve de contrôle.
          </Text>
        </View>

        <Footer />
      </Page>
    </Document>
  );
}

export function InvoiceDocument({
  invoice,
  shipment,
}: {
  invoice: any;
  shipment: any;
}) {
  const date = new Date(invoice.issuedAt).toLocaleDateString("fr-FR");
  const clientName = shipment?.sender?.fullName ?? "Client";
  const total = invoice.amount + invoice.tax;
  return (
    <Document>
      <Page size="A4" style={styles.page}>
        <Header title="Facture" reference={invoice.invoiceNumber} date={date} />
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Client</Text>
          <InfoRow label="Nom" value={clientName} />
          <InfoRow label="E-mail" value={shipment?.sender?.email ?? "—"} />
          <InfoRow label="Tél." value={shipment?.sender?.phone ?? "—"} />
        </View>
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Prestation</Text>
          <View style={styles.tableHeader}>
            <Text style={[styles.th, { flex: 3 }]}>Description</Text>
            <Text style={[styles.th, { flex: 1, textAlign: "right" }]}>HT</Text>
          </View>
          <View style={styles.tableRow}>
            <Text style={[styles.td, { flex: 3 }]}>
              Transport {shipment?.origin} → {shipment?.destination} · {shipment?.trackingNumber}
            </Text>
            <Text style={[styles.td, { flex: 1, textAlign: "right" }]}>{invoice.amount.toFixed(2)} €</Text>
          </View>
        </View>
        <View style={styles.section}>
          <InfoRow label="Montant HT" value={`${invoice.amount.toFixed(2)} €`} />
          <InfoRow label="TVA (20%)" value={`${invoice.tax.toFixed(2)} €`} />
          <InfoRow label="Total TTC" value={`${total.toFixed(2)} €`} />
          <InfoRow label="Statut" value={invoice.status} />
          <InfoRow label="Échéance" value={new Date(invoice.dueDate).toLocaleDateString("fr-FR")} />
        </View>
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Coordonnées bancaires</Text>
          <Text style={styles.note}>IBAN : FR76 3000 6000 0112 3456 7890 189 · BIC : BNPAFRPPXXX</Text>
          <Text style={styles.note}>Merci de mentionner le numéro de facture lors du virement.</Text>
        </View>
        <Footer />
      </Page>
    </Document>
  );
}

export function TrackingDocument({
  tracking,
  qrDataUrl,
}: {
  tracking: any;
  qrDataUrl: string;
}) {
  const date = new Date().toLocaleDateString("fr-FR");
  return (
    <Document>
      <Page size="A4" style={styles.page}>
        <Header title="Justificatif de suivi" reference={tracking.trackingNumber} date={date} />
        <View style={{ flexDirection: "row", gap: 16 }}>
          <View style={{ flex: 1 }}>
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Expédition</Text>
              <InfoRow label="Tracking" value={tracking.trackingNumber} />
              <InfoRow label="Statut" value={tracking.status} />
              <InfoRow label="Origine" value={tracking.origin} />
              <InfoRow label="Destination" value={tracking.destination} />
              <InfoRow label="Destinataire" value={tracking.recipientName} />
              <InfoRow label="Poids" value={`${tracking.weightKg} kg`} />
              <InfoRow label="Enlèvement" value={new Date(tracking.pickupDate).toLocaleString("fr-FR")} />
            </View>
          </View>
          <View style={{ width: 90, alignItems: "center" }}>
            <PdfImage src={qrDataUrl} style={styles.qr} />
          </View>
        </View>
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Chronologie</Text>
          {tracking.events.map((e: any, i: number) => (
            <View key={i} style={styles.row}>
              <Text style={styles.label}>{new Date(e.createdAt).toLocaleString("fr-FR")}</Text>
              <Text style={styles.value}>
                {e.status} · {e.location}
              </Text>
            </View>
          ))}
        </View>
        <Text style={styles.note}>
          Ce document est un justificatif de suivi. Pour les documents contractuels, connectez-vous à votre espace NexTrans.
        </Text>
        <Footer />
      </Page>
    </Document>
  );
}
