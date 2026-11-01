export type UserRole = "admin" | "driver" | "client";
export type VehicleStatus = "available" | "in_transit" | "maintenance";
export type ShipmentStatus =
  | "pending"
  | "picked_up"
  | "in_transit"
  | "delivered"
  | "cancelled";
export type FuelLevel = "empty" | "quarter" | "half" | "three_quarters" | "full";
export type InvoiceStatus = "draft" | "sent" | "paid" | "overdue" | "cancelled";
export type MaintenanceStatus = "scheduled" | "in_progress" | "completed";
export type VehicleType =
  | "tracteur"
  | "porteur"
  | "utilitaire"
  | "frigorifique"
  | "citerne";

export interface Profile {
  id: string;
  email: string;
  fullName: string;
  role: UserRole;
  phone: string;
  createdAt: string;
}

export interface DemoUser extends Profile {
  passwordHash: string;
  passwordSalt: string;
}

export interface Vehicle {
  id: string;
  registrationNumber: string;
  model: string;
  type: VehicleType;
  status: VehicleStatus;
  capacityKg: number;
  odometerKm: number;
  nextMaintenanceAt: string | null;
  createdAt: string;
}

export interface Shipment {
  id: string;
  trackingNumber: string;
  senderId: string;
  recipientName: string;
  recipientPhone: string;
  origin: string;
  destination: string;
  status: ShipmentStatus;
  vehicleId: string | null;
  driverId: string | null;
  weightKg: number;
  price: number;
  pickupDate: string;
  deliveredAt: string | null;
  signatureUrl: string | null;
  notes: string;
  createdAt: string;
  updatedAt: string;
}

export interface ShipmentEvent {
  id: string;
  shipmentId: string;
  status: ShipmentStatus;
  location: string;
  note: string;
  createdBy: string | null;
  createdAt: string;
}

export interface Checklist {
  id: string;
  driverId: string;
  vehicleId: string;
  shipmentId: string | null;
  brakesOk: boolean;
  tiresOk: boolean;
  lightsOk: boolean;
  fluidsOk: boolean;
  fuelLevel: FuelLevel;
  comments: string;
  checkedAt: string;
}

export interface Maintenance {
  id: string;
  vehicleId: string;
  type: string;
  description: string;
  cost: number;
  scheduledAt: string;
  completedAt: string | null;
  status: MaintenanceStatus;
}

export interface Invoice {
  id: string;
  invoiceNumber: string;
  shipmentId: string;
  clientId: string;
  amount: number;
  tax: number;
  status: InvoiceStatus;
  issuedAt: string;
  dueDate: string;
}

export interface ShipmentWithRelations extends Shipment {
  sender: Profile | null;
  driver: Profile | null;
  vehicle: Vehicle | null;
  events: ShipmentEvent[];
  invoice: Invoice | null;
  checklists: Checklist[];
}

export interface TrackingEvent {
  status: ShipmentStatus;
  location: string;
  note: string;
  createdAt: string;
}

export interface PublicTracking {
  trackingNumber: string;
  status: ShipmentStatus;
  origin: string;
  destination: string;
  recipientName: string;
  pickupDate: string;
  deliveredAt: string | null;
  createdAt: string;
  weightKg: number;
  events: TrackingEvent[];
  vehicleLabel: string | null;
}

export interface DashboardData {
  stats: {
    activeShipments: number;
    availableVehicles: number;
    totalVehicles: number;
    activeDrivers: number;
    deliveredThisMonth: number;
    revenue: number;
    pendingInvoices: number;
  };
  fleet: Record<VehicleStatus, number>;
  activity: { date: string; label: string; created: number; delivered: number }[];
  recentShipments: ShipmentWithRelations[];
  alerts: { id: string; title: string; description: string; tone: "warning" | "danger" | "info"; href: string }[];
  drivers: Profile[];
}

export interface AuthSessionUser {
  id: string;
  email: string;
  fullName: string;
  role: UserRole;
}
