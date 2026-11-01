"use server";

import { redirect } from "next/navigation";
import { loginSchema, registerSchema } from "@/lib/validation/schemas";
import { getUserByEmail, createUser } from "@/lib/data";
import { verifyPassword } from "@/lib/auth/password";
import { setSessionCookie, clearSessionCookie } from "@/lib/auth/session";
import { ROLE_HOME } from "@/lib/constants";

export async function loginAction(_prev: unknown, formData: FormData) {
  const parsed = loginSchema.safeParse({
    email: formData.get("email"),
    password: formData.get("password"),
  });
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Données invalides" };
  }
  const user = await getUserByEmail(parsed.data.email);
  if (!user || !verifyPassword(parsed.data.password, user.passwordHash, user.passwordSalt)) {
    return { error: "Identifiants incorrects" };
  }
  await setSessionCookie({
    id: user.id,
    email: user.email,
    fullName: user.fullName,
    role: user.role,
  });
  redirect(ROLE_HOME[user.role]);
}

export async function registerAction(_prev: unknown, formData: FormData) {
  const parsed = registerSchema.safeParse({
    fullName: formData.get("fullName"),
    email: formData.get("email"),
    phone: formData.get("phone"),
    password: formData.get("password"),
    confirmPassword: formData.get("confirmPassword"),
  });
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Données invalides" };
  }
  try {
    const user = await createUser({
      fullName: parsed.data.fullName,
      email: parsed.data.email,
      phone: parsed.data.phone,
      password: parsed.data.password,
      role: "client",
    });
    await setSessionCookie({
      id: user.id,
      email: user.email,
      fullName: user.fullName,
      role: user.role,
    });
  } catch (error) {
    if (error instanceof Error && error.message === "EMAIL_EXISTS") {
      return { error: "Cette adresse e-mail est déjà utilisée" };
    }
    return { error: "Inscription impossible" };
  }
  redirect("/client");
}

export async function logoutAction() {
  await clearSessionCookie();
  redirect("/");
}
