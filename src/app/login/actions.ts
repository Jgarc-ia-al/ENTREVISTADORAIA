"use server";

import { redirect } from "next/navigation";
import bcrypt from "bcryptjs";
import { prisma } from "@/lib/prisma";
import { crearSesion, cerrarSesion } from "@/lib/session";
import { parsePermisos, WILDCARD } from "@/lib/permissions";

export interface LoginState {
  error?: string;
}

export async function login(
  _prev: LoginState,
  formData: FormData
): Promise<LoginState> {
  const email = String(formData.get("email") ?? "").trim().toLowerCase();
  const password = String(formData.get("password") ?? "");

  if (!email || !password) {
    return { error: "Ingresa tu correo y contraseña." };
  }

  const user = await prisma.user.findUnique({
    where: { email },
    include: { role: true },
  });
  if (!user || !user.activo) {
    return { error: "Credenciales inválidas." };
  }

  const ok = await bcrypt.compare(password, user.password);
  if (!ok) {
    return { error: "Credenciales inválidas." };
  }

  // Sin rol asignado, un usuario "admin" legado conserva acceso total.
  const permisos = user.role
    ? parsePermisos(user.role.permisos)
    : user.rol === "admin"
      ? [WILDCARD]
      : [];

  await crearSesion({
    userId: user.id,
    nombre: user.nombre,
    email: user.email,
    rol: user.role?.nombre ?? user.rol,
    permisos,
  });

  redirect("/dashboard");
}

export async function logout(): Promise<void> {
  cerrarSesion();
  redirect("/login");
}
