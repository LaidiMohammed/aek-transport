import { SignJWT, jwtVerify } from "jose";
import type { UserRole } from "@/lib/types";

export const SESSION_COOKIE = "nextrans_session";
const SESSION_TTL_SECONDS = 60 * 60 * 24 * 7;

export interface SessionPayload {
  sub: string;
  email: string;
  fullName: string;
  role: UserRole;
}

function getSecret() {
  const fallback = "nextrans-demo-secret-do-not-use-in-production-4f8a2c";
  const secret = process.env.DEMO_SESSION_SECRET || fallback;
  if (process.env.NODE_ENV === "production" && secret === fallback) {
    throw new Error(
      "DEMO_SESSION_SECRET must be set in production (generate one: node -e \"console.log(require('crypto').randomBytes(48).toString('base64'))\")",
    );
  }
  return new TextEncoder().encode(secret);
}

export async function signSessionToken(payload: SessionPayload) {
  return new SignJWT({ ...payload })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime(`${SESSION_TTL_SECONDS}s`)
    .setSubject(payload.sub)
    .sign(getSecret());
}

export async function verifySessionToken(token: string): Promise<SessionPayload | null> {
  try {
    const { payload } = await jwtVerify(token, getSecret(), {
      algorithms: ["HS256"],
    });
    if (
      typeof payload.sub !== "string" ||
      typeof payload.email !== "string" ||
      typeof payload.fullName !== "string" ||
      (payload.role !== "admin" && payload.role !== "driver" && payload.role !== "client")
    ) {
      return null;
    }
    return {
      sub: payload.sub,
      email: payload.email,
      fullName: payload.fullName,
      role: payload.role,
    };
  } catch {
    return null;
  }
}

export { SESSION_TTL_SECONDS };
