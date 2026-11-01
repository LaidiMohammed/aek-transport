import { NextResponse } from "next/server";
import { renderToBuffer } from "@react-pdf/renderer";
import QRCode from "qrcode";
import { getSessionUser } from "@/lib/auth/session";
import { getShipment, getInvoice, getPublicTracking } from "@/lib/data";
import {
  ContractDocument,
  DeliveryNoteDocument,
  InvoiceDocument,
  TrackingDocument,
} from "@/lib/pdf/documents";

export const runtime = "nodejs";

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ type: string; id: string }> },
) {
  const { type, id } = await params;
  const session = await getSessionUser();

  try {
    if (type === "contract" || type === "delivery-note") {
      const shipment = await getShipment(id);
      if (!shipment) return new NextResponse("Not found", { status: 404 });
      if (!session) return new NextResponse("Unauthorized", { status: 401 });
      const allowed =
        session.role === "admin" ||
        (session.role === "client" && shipment.senderId === session.id) ||
        (session.role === "driver" && shipment.driverId === session.id);
      if (!allowed) return new NextResponse("Forbidden", { status: 403 });

      const qrDataUrl = await QRCode.toDataURL(
        `${process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000"}/track/${shipment.trackingNumber}`,
        { margin: 1, width: 160, color: { dark: "#0b1220", light: "#ffffff" } },
      );

      const doc =
        type === "contract" ? (
          <ContractDocument shipment={shipment} qrDataUrl={qrDataUrl} />
        ) : (
          <DeliveryNoteDocument shipment={shipment} qrDataUrl={qrDataUrl} />
        );

      const buffer = await renderToBuffer(doc);
      return new NextResponse(new Uint8Array(buffer), {
        headers: {
          "Content-Type": "application/pdf",
          "Content-Disposition": `inline; filename="${type}-${shipment.trackingNumber}.pdf"`,
        },
      });
    }

    if (type === "invoice") {
      const invoice = await getInvoice(id);
      if (!invoice) return new NextResponse("Not found", { status: 404 });
      const shipment = await getShipment(invoice.shipmentId);
      if (!shipment) return new NextResponse("Not found", { status: 404 });
      if (!session) return new NextResponse("Unauthorized", { status: 401 });
      const allowed =
        session.role === "admin" ||
        (session.role === "client" && shipment.senderId === session.id);
      if (!allowed) return new NextResponse("Forbidden", { status: 403 });

      const buffer = await renderToBuffer(<InvoiceDocument invoice={invoice} shipment={shipment} />);
      return new NextResponse(new Uint8Array(buffer), {
        headers: {
          "Content-Type": "application/pdf",
          "Content-Disposition": `inline; filename="facture-${invoice.invoiceNumber}.pdf"`,
        },
      });
    }

    if (type === "tracking") {
      const tracking = await getPublicTracking(id);
      if (!tracking) return new NextResponse("Not found", { status: 404 });
      const qrDataUrl = await QRCode.toDataURL(
        `${process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000"}/track/${tracking.trackingNumber}`,
        { margin: 1, width: 160, color: { dark: "#0b1220", light: "#ffffff" } },
      );
      const buffer = await renderToBuffer(<TrackingDocument tracking={tracking} qrDataUrl={qrDataUrl} />);
      return new NextResponse(new Uint8Array(buffer), {
        headers: {
          "Content-Type": "application/pdf",
          "Content-Disposition": `inline; filename="suivi-${tracking.trackingNumber}.pdf"`,
        },
      });
    }

    return new NextResponse("Unknown document type", { status: 400 });
  } catch (error) {
    console.error("PDF generation failed", error);
    return new NextResponse("PDF generation failed", { status: 500 });
  }
}
