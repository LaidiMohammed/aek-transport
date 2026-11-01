import { describe, it, expect, beforeAll } from "vitest";
import { SignJWT } from "jose";
import { signSessionToken, verifySessionToken } from "@/lib/auth/jwt";

const TEST_SECRET = "unit-test-secret-value";
const encoder = new TextEncoder();

beforeAll(() => {
  process.env.DEMO_SESSION_SECRET = TEST_SECRET;
});

const payload = {
  sub: "usr_1",
  email: "admin@nextrans.demo",
  fullName: "Admin",
  role: "admin" as const,
};

describe("session JWT", () => {
  it("round-trips a valid token", async () => {
    const token = await signSessionToken(payload);
    await expect(verifySessionToken(token)).resolves.toEqual(payload);
  });

  it("rejects a tampered token", async () => {
    const token = await signSessionToken(payload);
    const last = token.at(-1)!;
    const tampered = token.slice(0, -1) + (last === "a" ? "b" : "a");
    await expect(verifySessionToken(tampered)).resolves.toBeNull();
  });

  it("rejects a token signed with a different secret", async () => {
    const forged = await new SignJWT({ ...payload })
      .setProtectedHeader({ alg: "HS256" })
      .setIssuedAt()
      .setExpirationTime("7d")
      .setSubject(payload.sub)
      .sign(encoder.encode("attacker-controlled-secret"));
    await expect(verifySessionToken(forged)).resolves.toBeNull();
  });

  it("rejects an expired token", async () => {
    const now = Math.floor(Date.now() / 1000);
    const expired = await new SignJWT({ ...payload })
      .setProtectedHeader({ alg: "HS256" })
      .setIssuedAt(now - 3600)
      .setExpirationTime(now - 60)
      .setSubject(payload.sub)
      .sign(encoder.encode(TEST_SECRET));
    await expect(verifySessionToken(expired)).resolves.toBeNull();
  });

  it("rejects a token with an invalid role", async () => {
    const forged = await new SignJWT({ ...payload, role: "superadmin" })
      .setProtectedHeader({ alg: "HS256" })
      .setIssuedAt()
      .setExpirationTime("7d")
      .setSubject(payload.sub)
      .sign(encoder.encode(TEST_SECRET));
    await expect(verifySessionToken(forged)).resolves.toBeNull();
  });

  it("rejects a token without a subject", async () => {
    const forged = await new SignJWT({ email: "a@b.co", fullName: "A", role: "admin" })
      .setProtectedHeader({ alg: "HS256" })
      .setIssuedAt()
      .setExpirationTime("7d")
      .sign(encoder.encode(TEST_SECRET));
    await expect(verifySessionToken(forged)).resolves.toBeNull();
  });

  it("rejects garbage input", async () => {
    await expect(verifySessionToken("not.a.jwt")).resolves.toBeNull();
    await expect(verifySessionToken("")).resolves.toBeNull();
  });
});
