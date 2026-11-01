import "server-only";
import { format } from "date-fns";
import { fr } from "date-fns/locale";
import { getDatabase, mutateDatabase } from "@/lib/demo/store";
import { hashPassword } from "@/lib/auth/password";
import type { DemoUser } from "@/lib/demo/types";
import type {
  Checklist,
  DashboardData,
  Invoice,
  InvoiceStatus,
  Maintenance,
  Profile,
  PublicTracking,
  Shipment,
  ShipmentStatus,
  ShipmentWithRelations,
  Vehicle,
  VehicleStatus,
} from "@/lib/types";
import { isActiveStatus } from "@/lib/shipments/status";
import { getCityCoordinates } from "@/lib/geo";
import { SERVICE_STATIONS } from "@/lib/constants";

function enrichShipment(db: Awaited<ReturnType<typeof getDatabase>>, shipment: Shipment): ShipmentWithRelations {
  const sender = db.users.find((u) => u.id === shipment.senderId) ?? null;
  const driver = shipment.driverId ? db.users.find((u) => u.id === shipment.driverId) ?? null : null;
  const vehicle = shipment.vehicleId ? db.vehicles.find((v) => v.id === shipment.vehicleId) ?? null : null;
  const events = db.events
    .filter((e) => e.shipmentId === shipment.id)
    .sort((a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime());
  const invoice = db.invoices.find((i) => i.shipmentId === shipment.id) ?? null;
  const checklists = db.checklists.filter((c) => c.shipmentId === shipment.id);
  return { ...shipment, sender, driver, vehicle, events, invoice, checklists };
}

export async function getUsers(): Promise<DemoUser[]> {
  const db = await getDatabase();
  return db.users;
}

export async function getUserById(id: string): Promise<DemoUser | null> {
  const db = await getDatabase();
  return db.users.find((u) => u.id === id) ?? null;
}

export async function getUserByEmail(email: string): Promise<DemoUser | null> {
  const db = await getDatabase();
  return db.users.find((u) => u.email.toLowerCase() === email.toLowerCase()) ?? null;
}

export async function listDrivers(): Promise<DemoUser[]> {
  const db = await getDatabase();
  return db.users.filter((u) => u.role === "driver");
}

export async function listClients(): Promise<DemoUser[]> {
  const db = await getDatabase();
  return db.users.filter((u) => u.role === "client");
}

export async function listVehicles(): Promise<Vehicle[]> {
  const db = await getDatabase();
  return [...db.vehicles].sort((a, b) => a.registrationNumber.localeCompare(b.registrationNumber));
}

export async function getVehicleById(id: string): Promise<Vehicle | null> {
  const db = await getDatabase();
  return db.vehicles.find((v) => v.id === id) ?? null;
}

export async function createVehicle(input: {
  registrationNumber: string;
  model: string;
  type: Vehicle["type"];
  status: VehicleStatus;
  capacityKg: number;
  odometerKm: number;
  nextMaintenanceAt?: string;
}): Promise<Vehicle> {
  return mutateDatabase((db) => {
    const vehicle: Vehicle = {
      id: `veh_${Date.now()}`,
      registrationNumber: input.registrationNumber,
      model: input.model,
      type: input.type,
      status: input.status,
      capacityKg: input.capacityKg,
      odometerKm: input.odometerKm,
      nextMaintenanceAt: input.nextMaintenanceAt || null,
      createdAt: new Date().toISOString(),
    };
    db.vehicles.push(vehicle);
    return vehicle;
  });
}

export async function updateVehicle(
  id: string,
  input: Partial<{
    registrationNumber: string;
    model: string;
    type: Vehicle["type"];
    status: VehicleStatus;
    capacityKg: number;
    odometerKm: number;
    nextMaintenanceAt: string | null;
  }>,
): Promise<Vehicle | null> {
  return mutateDatabase((db) => {
    const vehicle = db.vehicles.find((v) => v.id === id);
    if (!vehicle) return null;
    Object.assign(vehicle, input);
    return vehicle;
  });
}

export async function listShipments(options?: {
  q?: string;
  status?: string;
  driverId?: string;
  clientId?: string;
}): Promise<ShipmentWithRelations[]> {
  const db = await getDatabase();
  let rows = db.shipments;
  if (options?.driverId) rows = rows.filter((s) => s.driverId === options.driverId);
  if (options?.clientId) rows = rows.filter((s) => s.senderId === options.clientId);
  if (options?.status && options.status !== "all") {
    rows = rows.filter((s) => s.status === options.status);
  }
  if (options?.q) {
    const q = options.q.toLowerCase();
    rows = rows.filter(
      (s) =>
        s.trackingNumber.toLowerCase().includes(q) ||
        s.recipientName.toLowerCase().includes(q) ||
        s.origin.toLowerCase().includes(q) ||
        s.destination.toLowerCase().includes(q) ||
        s.notes.toLowerCase().includes(q),
    );
  }
  return rows
    .map((s) => enrichShipment(db, s))
    .sort((a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime());
}

export async function getShipment(id: string): Promise<ShipmentWithRelations | null> {
  const db = await getDatabase();
  const shipment = db.shipments.find((s) => s.id === id);
  if (!shipment) return null;
  return enrichShipment(db, shipment);
}

export async function getShipmentByTracking(code: string): Promise<ShipmentWithRelations | null> {
  const db = await getDatabase();
  const shipment = db.shipments.find(
    (s) => s.trackingNumber.toLowerCase() === code.trim().toLowerCase(),
  );
  if (!shipment) return null;
  return enrichShipment(db, shipment);
}

function generateTrackingNumber(db: { shipments: Shipment[] }) {
  const next = db.shipments.length + 1042;
  return `NXT-26-${String(next).padStart(4, "0")}`;
}

export async function createShipment(
  input: {
    senderId?: string;
    recipientName: string;
    recipientPhone: string;
    origin: string;
    destination: string;
    weightKg: number;
    price: number;
    pickupDate: string;
    vehicleId?: string;
    driverId?: string;
    notes?: string;
  },
  fallbackSenderId?: string,
): Promise<ShipmentWithRelations> {
  return mutateDatabase((db) => {
    const senderId = input.senderId || fallbackSenderId;
    if (!senderId) throw new Error("Expéditeur requis");
    const nowIso = new Date().toISOString();
    const shipment: Shipment = {
      id: `shp_${Date.now()}`,
      trackingNumber: generateTrackingNumber(db),
      senderId,
      recipientName: input.recipientName,
      recipientPhone: input.recipientPhone,
      origin: input.origin,
      destination: input.destination,
      status: "pending",
      vehicleId: input.vehicleId || null,
      driverId: input.driverId || null,
      weightKg: input.weightKg,
      price: input.price,
      pickupDate: input.pickupDate,
      deliveredAt: null,
      signatureUrl: null,
      notes: input.notes || "",
      createdAt: nowIso,
      updatedAt: nowIso,
    };
    db.shipments.push(shipment);
    db.events.push({
      id: `evt_${Date.now()}`,
      shipmentId: shipment.id,
      status: "pending",
      location: shipment.origin,
      note: "Mission créée",
      createdBy: senderId,
      createdAt: nowIso,
    });
    if (shipment.vehicleId) {
      const vehicle = db.vehicles.find((v) => v.id === shipment.vehicleId);
      if (vehicle && shipment.status !== "delivered" && shipment.status !== "cancelled") {
        vehicle.status = "in_transit";
      }
    }
    return enrichShipment(db, shipment);
  });
}

export async function updateShipment(
  id: string,
  input: Partial<{
    recipientName: string;
    recipientPhone: string;
    origin: string;
    destination: string;
    weightKg: number;
    price: number;
    pickupDate: string;
    notes: string;
    vehicleId: string | null;
    driverId: string | null;
  }>,
): Promise<ShipmentWithRelations | null> {
  return mutateDatabase((db) => {
    const shipment = db.shipments.find((s) => s.id === id);
    if (!shipment) return null;
    if (input.recipientName !== undefined) shipment.recipientName = input.recipientName;
    if (input.recipientPhone !== undefined) shipment.recipientPhone = input.recipientPhone;
    if (input.origin !== undefined) shipment.origin = input.origin;
    if (input.destination !== undefined) shipment.destination = input.destination;
    if (input.weightKg !== undefined) shipment.weightKg = input.weightKg;
    if (input.price !== undefined) shipment.price = input.price;
    if (input.pickupDate !== undefined) shipment.pickupDate = input.pickupDate;
    if (input.notes !== undefined) shipment.notes = input.notes;
    if (input.vehicleId !== undefined) shipment.vehicleId = input.vehicleId;
    if (input.driverId !== undefined) shipment.driverId = input.driverId;
    shipment.updatedAt = new Date().toISOString();
    return enrichShipment(db, shipment);
  });
}

export async function assignShipment(
  id: string,
  vehicleId: string | null,
  driverId: string | null,
): Promise<ShipmentWithRelations | null> {
  return mutateDatabase((db) => {
    const shipment = db.shipments.find((s) => s.id === id);
    if (!shipment) return null;
    const previousVehicleId = shipment.vehicleId;
    shipment.vehicleId = vehicleId;
    shipment.driverId = driverId;
    shipment.updatedAt = new Date().toISOString();
    if (vehicleId) {
      const vehicle = db.vehicles.find((v) => v.id === vehicleId);
      if (vehicle && isActiveStatus(shipment.status)) vehicle.status = "in_transit";
    }
    if (previousVehicleId && previousVehicleId !== vehicleId) {
      const stillUsed = db.shipments.some(
        (s) => s.id !== shipment.id && s.vehicleId === previousVehicleId && isActiveStatus(s.status),
      );
      if (!stillUsed) {
        const prev = db.vehicles.find((v) => v.id === previousVehicleId);
        if (prev && prev.status !== "maintenance") prev.status = "available";
      }
    }
    return enrichShipment(db, shipment);
  });
}

export async function updateShipmentStatus(
  id: string,
  status: ShipmentStatus,
  actor: "admin" | "driver",
  actorId: string,
  options?: { note?: string; location?: string; signatureDataUrl?: string },
): Promise<{ ok: boolean; error?: string; shipment?: ShipmentWithRelations }> {
  const db = await getDatabase();
  const shipment = db.shipments.find((s) => s.id === id);
  if (!shipment) return { ok: false, error: "Mission introuvable" };
  if (actor === "driver" && shipment.driverId !== actorId) {
    return { ok: false, error: "Cette mission ne vous est pas affectée" };
  }
  const allowed =
    actor === "driver"
      ? ["pending", "picked_up", "in_transit"].includes(shipment.status) &&
        ["picked_up", "in_transit", "delivered"].includes(status) &&
        status !== shipment.status
      : true;
  if (!allowed) return { ok: false, error: "Transition non autorisée" };

  const transitions: Record<ShipmentStatus, ShipmentStatus[]> = {
    pending: ["picked_up", "cancelled"],
    picked_up: ["in_transit", "cancelled"],
    in_transit: ["delivered", "cancelled"],
    delivered: [],
    cancelled: [],
  };
  if (actor === "driver") {
    const driverTransitions: Record<ShipmentStatus, ShipmentStatus[]> = {
      pending: ["picked_up"],
      picked_up: ["in_transit"],
      in_transit: ["delivered"],
      delivered: [],
      cancelled: [],
    };
    if (!driverTransitions[shipment.status].includes(status)) {
      return { ok: false, error: "Transition non autorisée" };
    }
  } else if (!transitions[shipment.status].includes(status)) {
    return { ok: false, error: "Transition non autorisée" };
  }

  return mutateDatabase((db) => {
    const current = db.shipments.find((s) => s.id === id);
    if (!current) return { ok: false, error: "Mission introuvable" };
    current.status = status;
    current.updatedAt = new Date().toISOString();
    if (status === "delivered") {
      current.deliveredAt = new Date().toISOString();
      if (options?.signatureDataUrl) current.signatureUrl = options.signatureDataUrl;
      if (!db.invoices.some((i) => i.shipmentId === current.id)) {
        db.invoices.push({
          id: `inv_${Date.now()}`,
          invoiceNumber: `NXT-FAC-2026-${String(db.invoices.length + 1).padStart(4, "0")}`,
          shipmentId: current.id,
          clientId: current.senderId,
          amount: current.price,
          tax: Math.round(current.price * 0.2 * 100) / 100,
          status: "sent",
          issuedAt: new Date().toISOString(),
          dueDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString(),
        });
      }
    }
    if (status === "cancelled" && !current.deliveredAt) {
      current.deliveredAt = null;
    }

    const vehicle = current.vehicleId ? db.vehicles.find((v) => v.id === current.vehicleId) : null;
    if (vehicle) {
      if (status === "delivered" || status === "cancelled") {
        const stillUsed = db.shipments.some(
          (s) => s.id !== current.id && s.vehicleId === vehicle.id && isActiveStatus(s.status),
        );
        if (!stillUsed && vehicle.status !== "maintenance") vehicle.status = "available";
      } else if (status === "picked_up" || status === "in_transit") {
        vehicle.status = "in_transit";
      }
    }

    db.events.push({
      id: `evt_${Date.now()}`,
      shipmentId: current.id,
      status,
      location:
        options?.location ||
        (status === "delivered"
          ? current.destination
          : status === "picked_up"
            ? current.origin
            : current.destination),
      note: options?.note || defaultStatusNote(status, current),
      createdBy: actorId,
      createdAt: new Date().toISOString(),
    });

    return { ok: true, shipment: enrichShipment(db, current) };
  });
}

function defaultStatusNote(status: ShipmentStatus, shipment: Shipment) {
  switch (status) {
    case "picked_up":
      return "Colis pris en charge";
    case "in_transit":
      return `En route vers ${shipment.destination}`;
    case "delivered":
      return "Livraison effectuée";
    case "cancelled":
      return "Mission annulée";
    default:
      return "Mise à jour de statut";
  }
}

export async function listChecklists(driverId?: string): Promise<Checklist[]> {
  const db = await getDatabase();
  const rows = driverId ? db.checklists.filter((c) => c.driverId === driverId) : db.checklists;
  return [...rows].sort((a, b) => new Date(b.checkedAt).getTime() - new Date(a.checkedAt).getTime());
}

export async function createChecklist(
  input: {
    driverId: string;
    vehicleId: string;
    shipmentId?: string;
    brakesOk: boolean;
    tiresOk: boolean;
    lightsOk: boolean;
    fluidsOk: boolean;
    fuelLevel: Checklist["fuelLevel"];
    comments?: string;
  },
): Promise<Checklist> {
  return mutateDatabase((db) => {
    const checklist: Checklist = {
      id: `chk_${Date.now()}`,
      driverId: input.driverId,
      vehicleId: input.vehicleId,
      shipmentId: input.shipmentId || null,
      brakesOk: input.brakesOk,
      tiresOk: input.tiresOk,
      lightsOk: input.lightsOk,
      fluidsOk: input.fluidsOk,
      fuelLevel: input.fuelLevel,
      comments: input.comments || "",
      checkedAt: new Date().toISOString(),
    };
    db.checklists.push(checklist);
    return checklist;
  });
}

export async function listInvoices(clientId?: string): Promise<Invoice[]> {
  const db = await getDatabase();
  const rows = clientId ? db.invoices.filter((i) => i.clientId === clientId) : db.invoices;
  return [...rows].sort((a, b) => new Date(b.issuedAt).getTime() - new Date(a.issuedAt).getTime());
}

export async function getInvoice(id: string): Promise<Invoice | null> {
  const db = await getDatabase();
  return db.invoices.find((i) => i.id === id) ?? null;
}

export async function createInvoiceForShipment(shipmentId: string): Promise<Invoice | null> {
  return mutateDatabase((db) => {
    const shipment = db.shipments.find((s) => s.id === shipmentId);
    if (!shipment) return null;
    const existing = db.invoices.find((i) => i.shipmentId === shipmentId);
    if (existing) return existing;
    const invoice: Invoice = {
      id: `inv_${Date.now()}`,
      invoiceNumber: `NXT-FAC-2026-${String(db.invoices.length + 1).padStart(4, "0")}`,
      shipmentId,
      clientId: shipment.senderId,
      amount: shipment.price,
      tax: Math.round(shipment.price * 0.2 * 100) / 100,
      status: "sent",
      issuedAt: new Date().toISOString(),
      dueDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString(),
    };
    db.invoices.push(invoice);
    return invoice;
  });
}

export async function updateInvoiceStatus(id: string, status: InvoiceStatus): Promise<Invoice | null> {
  return mutateDatabase((db) => {
    const invoice = db.invoices.find((i) => i.id === id);
    if (!invoice) return null;
    invoice.status = status;
    return invoice;
  });
}

export async function getPublicTracking(code: string): Promise<PublicTracking | null> {
  const db = await getDatabase();
  const shipment = db.shipments.find(
    (s) => s.trackingNumber.toLowerCase() === code.trim().toLowerCase(),
  );
  if (!shipment) return null;
  const vehicle = shipment.vehicleId ? db.vehicles.find((v) => v.id === shipment.vehicleId) : null;
  const events = db.events
    .filter((e) => e.shipmentId === shipment.id)
    .sort((a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime())
    .map((e) => ({ status: e.status, location: e.location, note: e.note, createdAt: e.createdAt }));
  return {
    trackingNumber: shipment.trackingNumber,
    status: shipment.status,
    origin: shipment.origin,
    destination: shipment.destination,
    recipientName: shipment.recipientName,
    pickupDate: shipment.pickupDate,
    deliveredAt: shipment.deliveredAt,
    createdAt: shipment.createdAt,
    weightKg: shipment.weightKg,
    events,
    vehicleLabel: vehicle ? `${vehicle.model} · ${vehicle.registrationNumber}` : null,
  };
}

export async function getDashboardData(): Promise<DashboardData> {
  const db = await getDatabase();
  const shipments = db.shipments.map((s) => enrichShipment(db, s));
  const activeShipments = shipments.filter((s) => isActiveStatus(s.status)).length;
  const availableVehicles = db.vehicles.filter((v) => v.status === "available").length;
  const activeDrivers = db.users.filter((u) => u.role === "driver").length;
  const monthStart = new Date();
  monthStart.setDate(1);
  monthStart.setHours(0, 0, 0, 0);
  const deliveredThisMonth = shipments.filter(
    (s) => s.status === "delivered" && s.deliveredAt && new Date(s.deliveredAt) >= monthStart,
  ).length;
  const revenue = db.invoices
    .filter((i) => i.status === "paid")
    .reduce((sum, i) => sum + i.amount + i.tax, 0);
  const pendingInvoices = db.invoices.filter((i) => i.status === "sent" || i.status === "overdue").length;

  const fleet: Record<VehicleStatus, number> = { available: 0, in_transit: 0, maintenance: 0 };
  for (const v of db.vehicles) fleet[v.status] += 1;

  const activity = [];
  for (let i = 6; i >= 0; i -= 1) {
    const date = new Date();
    date.setDate(date.getDate() - i);
    date.setHours(0, 0, 0, 0);
    const key = format(date, "yyyy-MM-dd");
    const created = shipments.filter((s) => format(new Date(s.createdAt), "yyyy-MM-dd") === key).length;
    const delivered = shipments.filter(
      (s) => s.deliveredAt && format(new Date(s.deliveredAt), "yyyy-MM-dd") === key,
    ).length;
    activity.push({
      date: key,
      label: format(date, "dd MMM", { locale: fr }),
      created,
      delivered,
    });
  }

  const recentShipments = [...shipments]
    .sort((a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime())
    .slice(0, 8);

  const alerts: DashboardData["alerts"] = [];
  for (const v of db.vehicles) {
    if (v.status === "maintenance") {
      alerts.push({
        id: `maint-${v.id}`,
        title: "Véhicule en maintenance",
        description: `${v.model} · ${v.registrationNumber}`,
        tone: "warning",
        href: "/dashboard/vehicles",
      });
    }
  }
  for (const s of shipments) {
    if (s.status === "pending" && new Date(s.pickupDate) < new Date()) {
      alerts.push({
        id: `late-${s.id}`,
        title: "Enlèvement en retard",
        description: `${s.trackingNumber} · ${s.origin} → ${s.destination}`,
        tone: "danger",
        href: `/dashboard/shipments/${s.id}`,
      });
    }
  }
  for (const inv of db.invoices) {
    if (inv.status === "overdue") {
      alerts.push({
        id: `inv-${inv.id}`,
        title: "Facture en retard",
        description: `${inv.invoiceNumber}`,
        tone: "danger",
        href: "/dashboard/invoices",
      });
    }
  }

  const drivers = db.users.filter((u) => u.role === "driver");

  return {
    stats: {
      activeShipments,
      availableVehicles,
      totalVehicles: db.vehicles.length,
      activeDrivers,
      deliveredThisMonth,
      revenue,
      pendingInvoices,
    },
    fleet,
    activity,
    recentShipments,
    alerts: alerts.slice(0, 6),
    drivers,
  };
}

export async function updateProfile(userId: string, input: { fullName: string; phone: string }) {
  return mutateDatabase((db) => {
    const user = db.users.find((u) => u.id === userId);
    if (!user) return null;
    user.fullName = input.fullName;
    user.phone = input.phone;
    return user;
  });
}

export async function resetDemoData() {
  const { resetDemoDatabase } = await import("@/lib/demo/store");
  return resetDemoDatabase();
}

export async function listMaintenance(): Promise<Maintenance[]> {
  const db = await getDatabase();
  return [...db.maintenance].sort(
    (a, b) => new Date(a.scheduledAt).getTime() - new Date(b.scheduledAt).getTime(),
  );
}

export async function createMaintenance(input: {
  vehicleId: string;
  type: string;
  description: string;
  cost: number;
  scheduledAt: string;
  status: Maintenance["status"];
}) {
  return mutateDatabase((db) => {
    const row: Maintenance = {
      id: `mnt_${Date.now()}`,
      vehicleId: input.vehicleId,
      type: input.type,
      description: input.description,
      cost: input.cost,
      scheduledAt: input.scheduledAt,
      completedAt: input.status === "completed" ? new Date().toISOString() : null,
      status: input.status,
    };
    db.maintenance.push(row);
    const vehicle = db.vehicles.find((v) => v.id === input.vehicleId);
    if (vehicle && input.status !== "completed") vehicle.status = "maintenance";
    return row;
  });
}

export async function createUser(input: {
  fullName: string;
  email: string;
  phone: string;
  password: string;
  role: Profile["role"];
}): Promise<DemoUser> {
  return mutateDatabase((db) => {
    if (db.users.some((u) => u.email.toLowerCase() === input.email.toLowerCase())) {
      throw new Error("EMAIL_EXISTS");
    }
    const { hash, salt } = hashPassword(input.password);
    const user: DemoUser = {
      id: `usr_${Date.now()}`,
      email: input.email,
      fullName: input.fullName,
      role: input.role,
      phone: input.phone,
      createdAt: new Date().toISOString(),
      passwordHash: hash,
      passwordSalt: salt,
    };
    db.users.push(user);
    return user;
  });
}

export function formatProfile(user: DemoUser): Profile {
  return {
    id: user.id,
    email: user.email,
    fullName: user.fullName,
    role: user.role,
    phone: user.phone,
    createdAt: user.createdAt,
  };
}

export interface DriverLocation {
  driverId: string;
  driverName: string;
  driverPhone: string;
  shipmentId: string;
  trackingNumber: string;
  status: Shipment["status"];
  origin: string;
  destination: string;
  vehicleLabel: string | null;
  lat: number;
  lng: number;
  updatedAt: string;
}

export async function getDriverLocations(): Promise<DriverLocation[]> {
  const db = await getDatabase();
  const activeShipments = db.shipments.filter(
    (s) => s.driverId && (s.status === "pending" || s.status === "picked_up" || s.status === "in_transit"),
  );
  const byDriver = new Map<string, (typeof activeShipments)[number]>();
  for (const s of activeShipments) {
    const existing = byDriver.get(s.driverId!);
    if (!existing || new Date(s.updatedAt) > new Date(existing.updatedAt)) {
      byDriver.set(s.driverId!, s);
    }
  }

  const result: DriverLocation[] = [];
  for (const [driverId, shipment] of byDriver) {
    const driver = db.users.find((u) => u.id === driverId);
    const vehicle = shipment.vehicleId ? db.vehicles.find((v) => v.id === shipment.vehicleId) : null;
    const origin = getCityCoordinates(shipment.origin);
    const destination = getCityCoordinates(shipment.destination);
    if (!origin || !destination) continue;
    let lat = origin.lat;
    let lng = origin.lng;
    if (shipment.status === "in_transit") {
      lat = (origin.lat + destination.lat) / 2;
      lng = (origin.lng + destination.lng) / 2;
    } else if (shipment.status === "picked_up") {
      lat = origin.lat;
      lng = origin.lng;
    }
    result.push({
      driverId,
      driverName: driver?.fullName ?? "Chauffeur",
      driverPhone: driver?.phone ?? "",
      shipmentId: shipment.id,
      trackingNumber: shipment.trackingNumber,
      status: shipment.status,
      origin: shipment.origin,
      destination: shipment.destination,
      vehicleLabel: vehicle ? `${vehicle.model} · ${vehicle.registrationNumber}` : null,
      lat,
      lng,
      updatedAt: shipment.updatedAt,
    });
  }
  return result;
}

export function getServiceStationsForCities(cities: string[]) {
  const set = new Set(cities.map((c) => c.toLowerCase()));
  return SERVICE_STATIONS.filter((s) => set.has(s.city.toLowerCase()));
}

export function getCityOrFallback(name: string) {
  return getCityCoordinates(name);
}
