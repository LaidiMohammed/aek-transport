import type {
  Checklist,
  Invoice,
  Maintenance,
  Profile,
  Shipment,
  ShipmentEvent,
  Vehicle,
} from "@/lib/types";

export interface DemoUser extends Profile {
  passwordHash: string;
  passwordSalt: string;
}

export interface DemoDatabase {
  version: number;
  users: DemoUser[];
  vehicles: Vehicle[];
  shipments: Shipment[];
  events: ShipmentEvent[];
  checklists: Checklist[];
  maintenance: Maintenance[];
  invoices: Invoice[];
}
