import "server-only";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { verifySessionToken, signSessionToken, SESSION_COOKIE, SESSION_TTL_SECONDS } from "@/lib/auth/jwt";
import type { UserRole } from "@/lib/types";
import { ROLE_HOME } from "@/lib/constants";
import { getUserById } from "@/lib/data";

export type SessionUser = {
  id: string;
  email: string;
  fullName: string;
  role: UserRole;
};

export async function getSessionUser(): Promise<SessionUser | null> {
  const token = (await cookies()).get(SESSION_COOKIE)?.value;
  if (!token) return null;
  const payload = await verifySessionToken(token);
  if (!payload) return null;
  const user = await getUserById(payload.sub);
  if (!user) return null;
  return {
    id: user.id,
    email: user.email,
    fullName: user.fullName,
    role: user.role,
  };
}

export async function requireUser(): Promise<SessionUser> {
  const user = await getSessionUser();
  if (!user) redirect("/login");
  return user;
}

export async function requireRole(role: UserRole | UserRole[]): Promise<SessionUser> {
  const user = await requireUser();
  const allowed = Array.isArray(role) ? role : [role];
  if (!allowed.includes(user.role)) {
    redirect(ROLE_HOME[user.role]);
  }
  return user;
}

export async function requireAdmin() {
  return requireRole("admin");
}

export async function requireDriver() {
  return requireRole("driver");
}

export async function requireClient() {
  return requireRole("client");
}

export async function setSessionCookie(user: SessionUser) {
  const token = await signSessionToken({
    sub: user.id,
    email: user.email,
    fullName: user.fullName,
    role: user.role,
  });
  const store = await cookies();
  store.set(SESSION_COOKIE, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: SESSION_TTL_SECONDS,
  });
}

export async function clearSessionCookie() {
  const store = await cookies();
  store.delete(SESSION_COOKIE);
}

export async function redirectIfAuthenticated() {
  const user = await getSessionUser();
  if (user) redirect(ROLE_HOME[user.role]);
}
