import { describe, it, expect } from "vitest";
import {
  canTransition,
  nextDriverStatus,
  statusProgress,
  isActiveStatus,
} from "@/lib/shipments/status";

describe("shipment status transitions", () => {
  it("allows the admin happy path", () => {
    expect(canTransition("pending", "picked_up", "admin")).toBe(true);
    expect(canTransition("picked_up", "in_transit", "admin")).toBe(true);
    expect(canTransition("in_transit", "delivered", "admin")).toBe(true);
  });

  it("allows an admin to cancel an active shipment", () => {
    expect(canTransition("pending", "cancelled", "admin")).toBe(true);
    expect(canTransition("in_transit", "cancelled", "admin")).toBe(true);
  });

  it("blocks skipping steps and resurrecting finished shipments", () => {
    expect(canTransition("pending", "delivered", "admin")).toBe(false);
    expect(canTransition("delivered", "picked_up", "admin")).toBe(false);
    expect(canTransition("cancelled", "in_transit", "admin")).toBe(false);
  });

  it("restricts drivers to forward-only progress on their own flow", () => {
    expect(canTransition("pending", "picked_up", "driver")).toBe(true);
    expect(canTransition("picked_up", "in_transit", "driver")).toBe(true);
    expect(canTransition("in_transit", "delivered", "driver")).toBe(true);
    expect(canTransition("pending", "in_transit", "driver")).toBe(false);
    expect(canTransition("in_transit", "picked_up", "driver")).toBe(false);
  });

  it("never lets a driver cancel a shipment", () => {
    expect(canTransition("pending", "cancelled", "driver")).toBe(false);
    expect(canTransition("picked_up", "cancelled", "driver")).toBe(false);
    expect(canTransition("in_transit", "cancelled", "driver")).toBe(false);
  });

  it("computes the next driver step", () => {
    expect(nextDriverStatus("pending")).toBe("picked_up");
    expect(nextDriverStatus("picked_up")).toBe("in_transit");
    expect(nextDriverStatus("in_transit")).toBe("delivered");
    expect(nextDriverStatus("delivered")).toBeNull();
    expect(nextDriverStatus("cancelled")).toBeNull();
  });

  it("computes progress and active state", () => {
    expect(statusProgress("pending")).toBe(25);
    expect(statusProgress("in_transit")).toBe(75);
    expect(statusProgress("delivered")).toBe(100);
    expect(statusProgress("cancelled")).toBe(0);
    expect(isActiveStatus("in_transit")).toBe(true);
    expect(isActiveStatus("delivered")).toBe(false);
    expect(isActiveStatus("cancelled")).toBe(false);
  });
});
