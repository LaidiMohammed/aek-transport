import { hashPassword } from "@/lib/auth/password";
import type { DemoDatabase } from "@/lib/demo/types";
import { DEMO_PASSWORD } from "@/lib/constants";
import type {
  Checklist,
  Invoice,
  Maintenance,
  Profile,
  Shipment,
  ShipmentEvent,
  ShipmentStatus,
  Vehicle,
} from "@/lib/types";

const now = new Date();

function isoDaysOffset(days: number, hour = 9, minute = 0) {
  const d = new Date(now);
  d.setDate(d.getDate() + days);
  d.setHours(hour, minute, 0, 0);
  return d.toISOString();
}

function makeUsers(): DemoUserSeed[] {
  const users: DemoUserSeed[] = [];
  const password = hashPassword(DEMO_PASSWORD);
  const push = (
    idValue: string,
    email: string,
    fullName: string,
    role: Profile["role"],
    phone: string,
  ) => {
    users.push({
      id: idValue,
      email,
      fullName,
      role,
      phone,
      createdAt: isoDaysOffset(-120, 10, 0),
      passwordHash: password.hash,
      passwordSalt: password.salt,
    });
  };
  push("usr_admin", "admin@nextrans.demo", "Nadia Belkacem", "admin", "+33 6 10 20 30 40");
  push("usr_driver_1", "driver@nextrans.demo", "Karim Haddad", "driver", "+33 6 11 22 33 44");
  push("usr_driver_2", "driver2@nextrans.demo", "Sofia Marchetti", "driver", "+33 6 55 66 77 88");
  push("usr_driver_3", "driver3@nextrans.demo", "Yann Le Goff", "driver", "+33 6 99 00 11 22");
  push("usr_driver_4", "driver4@nextrans.demo", "Aïcha Diallo", "driver", "+33 6 33 44 55 66");
  push("usr_client_1", "client@nextrans.demo", "Camille Laurent", "client", "+33 6 77 88 99 00");
  push("usr_client_2", "client2@nextrans.demo", "Thomas Meyer", "client", "+33 6 21 22 23 24");
  push("usr_client_3", "client3@nextrans.demo", "Lina Benali", "client", "+33 6 25 26 27 28");
  push("usr_client_4", "client4@nextrans.demo", "Hugo Petit", "client", "+33 6 29 30 31 32");
  return users;
}

type DemoUserSeed = {
  id: string;
  email: string;
  fullName: string;
  role: Profile["role"];
  phone: string;
  createdAt: string;
  passwordHash: string;
  passwordSalt: string;
};

function makeVehicles(): Vehicle[] {
  const rows: Array<Omit<Vehicle, "createdAt">> = [
    { id: "veh_001", registrationNumber: "NX-482-QT", model: "Renault T High 480", type: "tracteur", status: "available", capacityKg: 24000, odometerKm: 184200, nextMaintenanceAt: isoDaysOffset(14, 0, 0) },
    { id: "veh_002", registrationNumber: "NX-119-BL", model: "Mercedes Actros 2545", type: "porteur", status: "in_transit", capacityKg: 18000, odometerKm: 241800, nextMaintenanceAt: isoDaysOffset(28, 0, 0) },
    { id: "veh_003", registrationNumber: "NX-736-KP", model: "Volvo FH 460", type: "tracteur", status: "in_transit", capacityKg: 25000, odometerKm: 312500, nextMaintenanceAt: isoDaysOffset(6, 0, 0) },
    { id: "veh_004", registrationNumber: "NX-204-VD", model: "Iveco Daily 35S16", type: "utilitaire", status: "in_transit", capacityKg: 3500, odometerKm: 92400, nextMaintenanceAt: isoDaysOffset(45, 0, 0) },
    { id: "veh_005", registrationNumber: "NX-881-RS", model: "Scania R450", type: "tracteur", status: "maintenance", capacityKg: 24000, odometerKm: 287600, nextMaintenanceAt: isoDaysOffset(-2, 0, 0) },
    { id: "veh_006", registrationNumber: "NX-555-MC", model: "Ford Transit Custom", type: "utilitaire", status: "available", capacityKg: 1400, odometerKm: 67200, nextMaintenanceAt: isoDaysOffset(60, 0, 0) },
    { id: "veh_007", registrationNumber: "NX-903-ZL", model: "DAF XF 530", type: "tracteur", status: "in_transit", capacityKg: 26000, odometerKm: 401100, nextMaintenanceAt: isoDaysOffset(18, 0, 0) },
    { id: "veh_008", registrationNumber: "NX-670-HJ", model: "MAN TGX 18.510", type: "tracteur", status: "available", capacityKg: 24000, odometerKm: 156700, nextMaintenanceAt: isoDaysOffset(32, 0, 0) },
  ];
  return rows.map((row) => ({ ...row, createdAt: isoDaysOffset(-90, 12, 0) }));
}

type ShipmentSeed = Omit<Shipment, "createdAt" | "updatedAt"> & {
  events: Array<Omit<ShipmentEvent, "id" | "shipmentId" | "createdAt"> & { offsetDays: number; hour?: number }>;
};

function event(
  status: ShipmentStatus,
  location: string,
  note: string,
  offsetDays: number,
  hour = 10,
): ShipmentSeed["events"][number] {
  return { status, location, note, createdBy: "usr_admin", offsetDays, hour };
}

function makeShipments(): { shipments: Shipment[]; events: ShipmentEvent[] } {
  const rows: ShipmentSeed[] = [
    {
      id: "shp_001",
      trackingNumber: "NXT-26-1042",
      senderId: "usr_client_1",
      recipientName: "Atelier Lumière",
      recipientPhone: "+33 4 72 00 11 22",
      origin: "Paris",
      destination: "Lyon",
      status: "in_transit",
      vehicleId: "veh_002",
      driverId: "usr_driver_1",
      weightKg: 420,
      price: 890,
      pickupDate: isoDaysOffset(-1, 8, 0),
      deliveredAt: null,
      signatureUrl: null,
      notes: "Fragile — haute valeur, manutention délicate",
      events: [
        event("pending", "Paris", "Mission créée et validée", -2, 16),
        event("picked_up", "Paris", "Colis pris en charge à l’entrepôt", -1, 8),
        event("in_transit", "Dijon", "En route vers Lyon", -1, 14),
      ],
    },
    {
      id: "shp_002",
      trackingNumber: "NXT-26-1043",
      senderId: "usr_client_2",
      recipientName: "Nord Distribution",
      recipientPhone: "+33 3 20 10 20 30",
      origin: "Bordeaux",
      destination: "Lille",
      status: "pending",
      vehicleId: null,
      driverId: null,
      weightKg: 1200,
      price: 1650,
      pickupDate: isoDaysOffset(1, 9, 0),
      deliveredAt: null,
      signatureUrl: null,
      notes: "Palette industrielle 1200 kg",
      events: [event("pending", "Bordeaux", "Mission créée — en attente d’affectation", 0, 9)],
    },
    {
      id: "shp_003",
      trackingNumber: "NXT-26-1044",
      senderId: "usr_client_3",
      recipientName: "Maison Solaire",
      recipientPhone: "+33 5 61 00 12 34",
      origin: "Marseille",
      destination: "Toulouse",
      status: "delivered",
      vehicleId: "veh_001",
      driverId: "usr_driver_2",
      weightKg: 680,
      price: 740,
      pickupDate: isoDaysOffset(-3, 8, 0),
      deliveredAt: isoDaysOffset(-1, 15, 0),
      signatureUrl: null,
      notes: "",
      events: [
        event("pending", "Marseille", "Mission créée", -4, 17),
        event("picked_up", "Marseille", "Colis pris en charge", -3, 8),
        event("in_transit", "Montpellier", "En route vers Toulouse", -2, 11),
        event("delivered", "Toulouse", "Livraison effectuée — signature recueillie", -1, 15),
      ],
    },
    {
      id: "shp_004",
      trackingNumber: "NXT-26-1045",
      senderId: "usr_client_1",
      recipientName: "Éditions du Rhône",
      recipientPhone: "+33 4 78 00 99 88",
      origin: "Nantes",
      destination: "Paris",
      status: "picked_up",
      vehicleId: "veh_004",
      driverId: "usr_driver_3",
      weightKg: 310,
      price: 520,
      pickupDate: isoDaysOffset(0, 7, 30),
      deliveredAt: null,
      signatureUrl: null,
      notes: "Documents administratifs — ne pas plier",
      events: [
        event("pending", "Nantes", "Mission créée", -1, 15),
        event("picked_up", "Nantes", "Colis pris en charge ce matin", 0, 7),
      ],
    },
    {
      id: "shp_005",
      trackingNumber: "NXT-26-1046",
      senderId: "usr_client_4",
      recipientName: "Alsace Logistique",
      recipientPhone: "+33 3 88 12 34 56",
      origin: "Strasbourg",
      destination: "Dijon",
      status: "in_transit",
      vehicleId: "veh_003",
      driverId: "usr_driver_4",
      weightKg: 890,
      price: 610,
      pickupDate: isoDaysOffset(-1, 9, 0),
      deliveredAt: null,
      signatureUrl: null,
      notes: "",
      events: [
        event("pending", "Strasbourg", "Mission créée", -2, 14),
        event("picked_up", "Strasbourg", "Colis pris en charge", -1, 9),
        event("in_transit", "Nancy", "En route vers Dijon", -1, 16),
      ],
    },
    {
      id: "shp_006",
      trackingNumber: "NXT-26-1047",
      senderId: "usr_client_2",
      recipientName: "Côte d’Azur Express",
      recipientPhone: "+33 4 93 00 11 22",
      origin: "Lyon",
      destination: "Nice",
      status: "pending",
      vehicleId: null,
      driverId: null,
      weightKg: 240,
      price: 390,
      pickupDate: isoDaysOffset(2, 8, 0),
      deliveredAt: null,
      signatureUrl: null,
      notes: "",
      events: [event("pending", "Lyon", "Mission créée — en attente d’affectation", 0, 11)],
    },
    {
      id: "shp_007",
      trackingNumber: "NXT-26-1048",
      senderId: "usr_client_1",
      recipientName: "Breizh Supply",
      recipientPhone: "+33 2 99 44 55 66",
      origin: "Lille",
      destination: "Rennes",
      status: "delivered",
      vehicleId: "veh_006",
      driverId: "usr_driver_3",
      weightKg: 1500,
      price: 1280,
      pickupDate: isoDaysOffset(-6, 8, 0),
      deliveredAt: isoDaysOffset(-4, 14, 0),
      signatureUrl: null,
      notes: "Contrôle douanier effectué",
      events: [
        event("pending", "Lille", "Mission créée", -7, 16),
        event("picked_up", "Lille", "Colis pris en charge", -6, 8),
        event("in_transit", "Caen", "En route vers Rennes", -5, 12),
        event("delivered", "Rennes", "Livraison effectuée", -4, 14),
      ],
    },
    {
      id: "shp_008",
      trackingNumber: "NXT-26-1049",
      senderId: "usr_client_3",
      recipientName: "Aquitaine Fret",
      recipientPhone: "+33 5 56 77 88 99",
      origin: "Toulouse",
      destination: "Bordeaux",
      status: "cancelled",
      vehicleId: null,
      driverId: null,
      weightKg: 560,
      price: 470,
      pickupDate: isoDaysOffset(-2, 9, 0),
      deliveredAt: null,
      signatureUrl: null,
      notes: "Annulé à la demande du client",
      events: [
        event("pending", "Toulouse", "Mission créée", -3, 10),
        event("cancelled", "Toulouse", "Mission annulée", -2, 11),
      ],
    },
    {
      id: "shp_009",
      trackingNumber: "NXT-26-1050",
      senderId: "usr_client_4",
      recipientName: "Méditerranée Cargo",
      recipientPhone: "+33 4 91 00 22 33",
      origin: "Paris",
      destination: "Marseille",
      status: "in_transit",
      vehicleId: "veh_007",
      driverId: "usr_driver_2",
      weightKg: 2100,
      price: 1980,
      pickupDate: isoDaysOffset(-1, 7, 0),
      deliveredAt: null,
      signatureUrl: null,
      notes: "Grosse charge — attelage renforcé",
      events: [
        event("pending", "Paris", "Mission créée", -2, 15),
        event("picked_up", "Paris", "Colis pris en charge", -1, 7),
        event("in_transit", "Lyon", "En route vers Marseille", -1, 13),
      ],
    },
    {
      id: "shp_010",
      trackingNumber: "NXT-26-1051",
      senderId: "usr_client_2",
      recipientName: "Bourgogne Distribution",
      recipientPhone: "+33 3 80 44 55 66",
      origin: "Dijon",
      destination: "Paris",
      status: "delivered",
      vehicleId: "veh_008",
      driverId: "usr_driver_4",
      weightKg: 430,
      price: 560,
      pickupDate: isoDaysOffset(-5, 8, 0),
      deliveredAt: isoDaysOffset(-3, 16, 0),
      signatureUrl: null,
      notes: "",
      events: [
        event("pending", "Dijon", "Mission créée", -6, 17),
        event("picked_up", "Dijon", "Colis pris en charge", -5, 8),
        event("in_transit", "Auxerre", "En route vers Paris", -4, 11),
        event("delivered", "Paris", "Livraison effectuée", -3, 16),
      ],
    },
    {
      id: "shp_011",
      trackingNumber: "NXT-26-1052",
      senderId: "usr_client_1",
      recipientName: "Ouest Transit",
      recipientPhone: "+33 2 40 00 11 22",
      origin: "Rennes",
      destination: "Nantes",
      status: "pending",
      vehicleId: null,
      driverId: null,
      weightKg: 180,
      price: 260,
      pickupDate: isoDaysOffset(1, 9, 0),
      deliveredAt: null,
      signatureUrl: null,
      notes: "",
      events: [event("pending", "Rennes", "Mission créée — en attente d’affectation", 0, 10)],
    },
    {
      id: "shp_012",
      trackingNumber: "NXT-26-1053",
      senderId: "usr_client_3",
      recipientName: "Alpes Fret",
      recipientPhone: "+33 4 76 00 33 44",
      origin: "Nice",
      destination: "Grenoble",
      status: "picked_up",
      vehicleId: "veh_004",
      driverId: "usr_driver_1",
      weightKg: 370,
      price: 690,
      pickupDate: isoDaysOffset(0, 6, 30),
      deliveredAt: null,
      signatureUrl: null,
      notes: "Livraison express",
      events: [
        event("pending", "Nice", "Mission créée", -1, 16),
        event("picked_up", "Nice", "Colis pris en charge", 0, 6),
      ],
    },
    {
      id: "shp_013",
      trackingNumber: "NXT-26-1054",
      senderId: "usr_client_1",
      recipientName: "Grand Est Logistique",
      recipientPhone: "+33 3 88 99 00 11",
      origin: "Paris",
      destination: "Strasbourg",
      status: "in_transit",
      vehicleId: "veh_003",
      driverId: "usr_driver_1",
      weightKg: 950,
      price: 1120,
      pickupDate: isoDaysOffset(-1, 8, 0),
      deliveredAt: null,
      signatureUrl: null,
      notes: "",
      events: [
        event("pending", "Paris", "Mission créée", -2, 15),
        event("picked_up", "Paris", "Colis pris en charge", -1, 8),
        event("in_transit", "Reims", "En route vers Strasbourg", -1, 15),
      ],
    },
    {
      id: "shp_014",
      trackingNumber: "NXT-26-1055",
      senderId: "usr_client_4",
      recipientName: "Sud-Ouest Express",
      recipientPhone: "+33 5 57 00 11 22",
      origin: "Lyon",
      destination: "Bordeaux",
      status: "delivered",
      vehicleId: "veh_001",
      driverId: "usr_driver_2",
      weightKg: 1320,
      price: 980,
      pickupDate: isoDaysOffset(-8, 8, 0),
      deliveredAt: isoDaysOffset(-5, 17, 0),
      signatureUrl: null,
      notes: "",
      events: [
        event("pending", "Lyon", "Mission créée", -9, 16),
        event("picked_up", "Lyon", "Colis pris en charge", -8, 8),
        event("in_transit", "Limoges", "En route vers Bordeaux", -7, 12),
        event("delivered", "Bordeaux", "Livraison effectuée", -5, 17),
      ],
    },
  ];

  const shipments: Shipment[] = [];
  const events: ShipmentEvent[] = [];
  let eventCounter = 1;

  for (const row of rows) {
    const createdAt = isoDaysOffset(-10, 10, 0);
    const updatedAt = row.status === "delivered" && row.deliveredAt ? row.deliveredAt : createdAt;
    shipments.push({
      id: row.id,
      trackingNumber: row.trackingNumber,
      senderId: row.senderId,
      recipientName: row.recipientName,
      recipientPhone: row.recipientPhone,
      origin: row.origin,
      destination: row.destination,
      status: row.status,
      vehicleId: row.vehicleId,
      driverId: row.driverId,
      weightKg: row.weightKg,
      price: row.price,
      pickupDate: row.pickupDate,
      deliveredAt: row.deliveredAt,
      signatureUrl: row.signatureUrl,
      notes: row.notes,
      createdAt,
      updatedAt,
    });
    for (const ev of row.events) {
      events.push({
        id: `evt_${String(eventCounter).padStart(4, "0")}`,
        shipmentId: row.id,
        status: ev.status,
        location: ev.location,
        note: ev.note,
        createdBy: ev.createdBy,
        createdAt: isoDaysOffset(ev.offsetDays, ev.hour ?? 10, 0),
      });
      eventCounter += 1;
    }
  }

  return { shipments, events };
}

function makeChecklists(): Checklist[] {
  return [
    {
      id: "chk_001",
      driverId: "usr_driver_1",
      vehicleId: "veh_002",
      shipmentId: "shp_001",
      brakesOk: true,
      tiresOk: true,
      lightsOk: true,
      fluidsOk: true,
      fuelLevel: "full",
      comments: "RAS — véhicule prêt",
      checkedAt: isoDaysOffset(-1, 7, 45),
    },
    {
      id: "chk_002",
      driverId: "usr_driver_2",
      vehicleId: "veh_001",
      shipmentId: "shp_003",
      brakesOk: true,
      tiresOk: true,
      lightsOk: true,
      fluidsOk: true,
      fuelLevel: "three_quarters",
      comments: "Contrôle effectué avant départ",
      checkedAt: isoDaysOffset(-3, 7, 30),
    },
    {
      id: "chk_003",
      driverId: "usr_driver_3",
      vehicleId: "veh_004",
      shipmentId: "shp_004",
      brakesOk: true,
      tiresOk: true,
      lightsOk: false,
      fluidsOk: true,
      fuelLevel: "half",
      comments: "Feu arrière gauche à contrôler",
      checkedAt: isoDaysOffset(0, 6, 45),
    },
    {
      id: "chk_004",
      driverId: "usr_driver_4",
      vehicleId: "veh_003",
      shipmentId: "shp_005",
      brakesOk: true,
      tiresOk: true,
      lightsOk: true,
      fluidsOk: true,
      fuelLevel: "full",
      comments: "RAS",
      checkedAt: isoDaysOffset(-1, 8, 15),
    },
    {
      id: "chk_005",
      driverId: "usr_driver_1",
      vehicleId: "veh_004",
      shipmentId: "shp_012",
      brakesOk: true,
      tiresOk: true,
      lightsOk: true,
      fluidsOk: true,
      fuelLevel: "quarter",
      comments: "Niveau carburant faible — plein prévu",
      checkedAt: isoDaysOffset(0, 6, 10),
    },
  ];
}

function makeMaintenance(): Maintenance[] {
  return [
    {
      id: "mnt_001",
      vehicleId: "veh_005",
      type: "Révision moteur",
      description: "Révision complète + changement filtres et huile",
      cost: 1240,
      scheduledAt: isoDaysOffset(2, 9, 0),
      completedAt: null,
      status: "in_progress",
    },
    {
      id: "mnt_002",
      vehicleId: "veh_001",
      type: "Contrôle technique",
      description: "Contrôle technique périodique annuel",
      cost: 280,
      scheduledAt: isoDaysOffset(-10, 9, 0),
      completedAt: isoDaysOffset(-10, 17, 0),
      status: "completed",
    },
    {
      id: "mnt_003",
      vehicleId: "veh_008",
      type: "Remplacement pneumatiques",
      description: "Changement des 4 pneus arrière",
      cost: 1860,
      scheduledAt: isoDaysOffset(7, 9, 0),
      completedAt: null,
      status: "scheduled",
    },
  ];
}

function makeInvoices(shipments: Shipment[]): Invoice[] {
  const delivered = shipments.filter((s) => s.status === "delivered");
  const statuses: Invoice["status"][] = ["paid", "sent", "paid", "overdue"];
  return delivered.slice(0, 4).map((s, index) => ({
    id: `inv_${String(index + 1).padStart(3, "0")}`,
    invoiceNumber: `NXT-FAC-2026-${String(index + 1).padStart(4, "0")}`,
    shipmentId: s.id,
    clientId: s.senderId,
    amount: s.price,
    tax: Math.round(s.price * 0.2 * 100) / 100,
    status: statuses[index] ?? "sent",
    issuedAt: s.deliveredAt ?? s.createdAt,
    dueDate: isoDaysOffset(index === 3 ? -3 : 27, 0, 0),
  }));
}

export function seedDemoDatabase(): DemoDatabase {
  const users = makeUsers();
  const vehicles = makeVehicles();
  const { shipments, events } = makeShipments();
  const checklists = makeChecklists();
  const maintenance = makeMaintenance();
  const invoices = makeInvoices(shipments);

  return {
    version: 1,
    users,
    vehicles,
    shipments,
    events,
    checklists,
    maintenance,
    invoices,
  };
}
