import "server-only";
import { randomBytes, scryptSync, timingSafeEqual } from "node:crypto";

export function hashPassword(password: string) {
  const salt = randomBytes(16).toString("hex");
  const hash = scryptSync(password, salt, 64).toString("hex");
  return { hash, salt };
}

export function verifyPassword(password: string, hash: string, salt: string) {
  try {
    const derived = scryptSync(password, salt, 64);
    const stored = Buffer.from(hash, "hex");
    if (stored.length !== derived.length) return false;
    return timingSafeEqual(derived, stored);
  } catch {
    return false;
  }
}
