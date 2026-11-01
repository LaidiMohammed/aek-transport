import { z } from "zod";

const requiredString = (message: string) => z.string().trim().min(1, message);

export const loginSchema = z.object({
  email: z.string().trim().email("Adresse e-mail invalide"),
  password: z.string().min(1, "Mot de passe requis"),
});

export const registerSchema = z
  .object({
    fullName: requiredString("Nom complet requis").min(2, "Nom trop court"),
    email: z.string().trim().email("Adresse e-mail invalide"),
    phone: requiredString("Téléphone requis").min(6, "Téléphone invalide"),
    password: z.string().min(8, "8 caractères minimum"),
    confirmPassword: z.string(),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Les mots de passe ne correspondent pas",
    path: ["confirmPassword"],
  });

export const shipmentSchema = z.object({
  senderId: z.string().trim().optional(),
  recipientName: requiredString("Destinataire requis").min(2, "Nom trop court"),
  recipientPhone: requiredString("Téléphone du destinataire requis"),
  origin: requiredString("Ville de départ requise"),
  destination: requiredString("Ville d’arrivée requise"),
  weightKg: z.coerce.number().min(1, "Poids requis"),
  price: z.coerce.number().min(0, "Prix invalide"),
  pickupDate: requiredString("Date d’enlèvement requise"),
  vehicleId: z.string().trim().optional(),
  driverId: z.string().trim().optional(),
  notes: z.string().trim().max(500, "500 caractères maximum").optional(),
});

export const shipmentUpdateSchema = shipmentSchema.partial({
  senderId: true,
});

export const assignmentSchema = z.object({
  shipmentId: z.string().min(1),
  vehicleId: z.string().trim().optional(),
  driverId: z.string().trim().optional(),
});

export const vehicleSchema = z.object({
  registrationNumber: requiredString("Immatriculation requise").min(4, "Immatriculation invalide"),
  model: requiredString("Modèle requis"),
  type: z.enum(["tracteur", "porteur", "utilitaire", "frigorifique", "citerne"]),
  status: z.enum(["available", "in_transit", "maintenance"]),
  capacityKg: z.coerce.number().min(1, "Capacité requise"),
  odometerKm: z.coerce.number().min(0).default(0),
  nextMaintenanceAt: z.string().trim().optional(),
});

export const driverSchema = z.object({
  fullName: requiredString("Nom requis").min(2, "Nom trop court"),
  email: z.string().trim().email("Adresse e-mail invalide"),
  phone: requiredString("Téléphone requis"),
  password: z.string().min(8, "8 caractères minimum").optional(),
});

export const checklistSchema = z.object({
  vehicleId: requiredString("Véhicule requis"),
  shipmentId: z.string().trim().optional(),
  brakesOk: z.boolean(),
  tiresOk: z.boolean(),
  lightsOk: z.boolean(),
  fluidsOk: z.boolean(),
  fuelLevel: z.enum(["empty", "quarter", "half", "three_quarters", "full"]),
  comments: z.string().trim().max(500, "500 caractères maximum").optional(),
});

export const deliverySchema = z.object({
  shipmentId: z.string().min(1),
  signatureDataUrl: z.string().trim().optional(),
  note: z.string().trim().max(300).optional(),
});

export const invoiceSchema = z.object({
  shipmentId: z.string().min(1),
});

export const profileSchema = z.object({
  fullName: requiredString("Nom requis").min(2, "Nom trop court"),
  phone: requiredString("Téléphone requis"),
});

export type LoginInput = z.infer<typeof loginSchema>;
export type RegisterInput = z.infer<typeof registerSchema>;
export type ShipmentInput = z.infer<typeof shipmentSchema>;
export type VehicleInput = z.infer<typeof vehicleSchema>;
export type DriverInput = z.infer<typeof driverSchema>;
export type ChecklistInput = z.infer<typeof checklistSchema>;
export type DeliveryInput = z.infer<typeof deliverySchema>;
export type ProfileInput = z.infer<typeof profileSchema>;
