import { describe, it, expect } from "vitest";
import { hashPassword, verifyPassword } from "@/lib/auth/password";

describe("password hashing", () => {
  it("produces a 64-byte hex hash and a 16-byte hex salt", () => {
    const { hash, salt } = hashPassword("Demo1234!");
    expect(hash).toMatch(/^[0-9a-f]{128}$/);
    expect(salt).toMatch(/^[0-9a-f]{32}$/);
  });

  it("verifies the correct password", () => {
    const { hash, salt } = hashPassword("Demo1234!");
    expect(verifyPassword("Demo1234!", hash, salt)).toBe(true);
  });

  it("rejects a wrong password", () => {
    const { hash, salt } = hashPassword("Demo1234!");
    expect(verifyPassword("wrong-password", hash, salt)).toBe(false);
    expect(verifyPassword("", hash, salt)).toBe(false);
  });

  it("uses a unique salt per call (same password => different hashes)", () => {
    const a = hashPassword("Demo1234!");
    const b = hashPassword("Demo1234!");
    expect(a.salt).not.toBe(b.salt);
    expect(a.hash).not.toBe(b.hash);
  });

  it("rejects a corrupted stored hash without throwing", () => {
    const { salt } = hashPassword("Demo1234!");
    expect(verifyPassword("Demo1234!", "not-a-hex-hash", salt)).toBe(false);
    expect(verifyPassword("Demo1234!", "", salt)).toBe(false);
  });
});
