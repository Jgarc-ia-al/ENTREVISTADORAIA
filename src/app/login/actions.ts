"use server";

import { redirect } from "next/navigation";
import bcrypt from "bcryptjs";
import { prisma } from "@/lib/prisma";
import { crearSesion, cerrarSesion } from "@/lib/session";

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

  const user = await prisma.user.findUnique({ where: { email } });
  if (!user || !user.activo) {
    return { error: "Credenciales inválidas." };
  }

  const ok = await bcrypt.compare(password, user.password);
  if (!ok) {
    return { error: "Credenciales inválidas." };
  }

  await crearSesion({
    userId: user.id,
    nombre: user.nombre,
    email: user.email,
    rol: user.rol,
  });

  redirect("/dashboard");
}

export async function logout(): Promise<void> {
  cerrarSesion();
  redirect("/login");
}
