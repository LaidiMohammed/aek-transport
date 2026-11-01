import { describe, it, expect } from "vitest";
import {
  loginSchema,
  registerSchema,
  shipmentSchema,
  vehicleSchema,
} from "@/lib/validation/schemas";

describe("auth schemas", () => {
  it("accepts a valid login", () => {
    expect(
      loginSchema.safeParse({ email: "admin@nextrans.demo", password: "Demo1234!" }).success,
    ).toBe(true);
  });

  it("rejects an invalid email", () => {
    const result = loginSchema.safeParse({ email: "not-an-email", password: "x" });
    expect(result.success).toBe(false);
  });

  it("requires password confirmation on register", () => {
    const result = registerSchema.safeParse({
      fullName: "Jean Dupont",
      email: "jean@example.com",
      phone: "0555123456",
      password: "MotDePasse1",
      confirmPassword: "MotDePasse2",
    });
    expect(result.success).toBe(false);
  });

  it("rejects short passwords on register", () => {
    const result = registerSchema.safeParse({
      fullName: "Jean Dupont",
      email: "jean@example.com",
      phone: "0555123456",
      password: "court",
      confirmPassword: "court",
    });
    expect(result.success).toBe(false);
  });
});

describe("shipment schema", () => {
  const valid = {
    recipientName: "Alice Meziane",
    recipientPhone: "0661234567",
    origin: "Alger",
    destination: "Oran",
    weightKg: "12",
    price: "4500",
    pickupDate: "2026-11-05",
    notes: "",
  };

  it("accepts a valid shipment and coerces numbers", () => {
    const result = shipmentSchema.safeParse(valid);
    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.weightKg).toBe(12);
      expect(result.data.price).toBe(4500);
    }
  });

  it("rejects a missing recipient", () => {
    const result = shipmentSchema.safeParse({ ...valid, recipientName: " " });
    expect(result.success).toBe(false);
  });

  it("rejects a negative price", () => {
    const result = shipmentSchema.safeParse({ ...valid, price: "-1" });
    expect(result.success).toBe(false);
  });

  it("rejects notes longer than 500 characters", () => {
    const result = shipmentSchema.safeParse({ ...valid, notes: "x".repeat(501) });
    expect(result.success).toBe(false);
  });
});

describe("vehicle schema", () => {
  it("rejects an unknown vehicle type", () => {
    const result = vehicleSchema.safeParse({
      registrationNumber: "00123-456-78",
      model: "Renault Premium",
      type: "fusée",
      status: "available",
      capacityKg: 1000,
      odometerKm: 0,
    });
    expect(result.success).toBe(false);
  });
});
