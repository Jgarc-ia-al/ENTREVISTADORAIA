"use server";

import { revalidatePath } from "next/cache";
import bcrypt from "bcryptjs";
import { prisma } from "@/lib/prisma";
import { obtenerSesion, assertPermiso } from "@/lib/session";
import { PERMISOS } from "@/lib/permissions";
import { validarEmail } from "@/lib/gt";

export interface UsuarioState {
  error?: string;
  ok?: boolean;
}

const MIN_PASSWORD = 6;

export async function crearUsuario(
  _prev: UsuarioState,
  formData: FormData
): Promise<UsuarioState> {
  const sesion = await obtenerSesion();
  assertPermiso(sesion, PERMISOS.CONFIG_USUARIOS);

  const nombre = String(formData.get("nombre") ?? "").trim();
  const email = String(formData.get("email") ?? "").trim().toLowerCase();
  const password = String(formData.get("password") ?? "");
  const roleId = String(formData.get("roleId") ?? "").trim();

  if (!nombre) return { error: "El nombre es obligatorio." };
  if (!validarEmail(email)) return { error: "El correo electrónico no es válido." };
  if (password.length < MIN_PASSWORD) {
    return { error: `La contraseña debe tener al menos ${MIN_PASSWORD} caracteres.` };
  }

  const existe = await prisma.user.findUnique({ where: { email } });
  if (existe) return { error: "Ya existe un usuario con ese correo." };

  const role = roleId ? await prisma.role.findUnique({ where: { id: roleId } }) : null;

  await prisma.user.create({
    data: {
      nombre,
      email,
      password: await bcrypt.hash(password, 10),
      roleId: role?.id ?? null,
      rol: role?.nombre ?? "usuario",
    },
  });

  revalidatePath("/config/usuarios");
  return { ok: true };
}

export async function actualizarUsuario(formData: FormData): Promise<void> {
  const sesion = await obtenerSesion();
  assertPermiso(sesion, PERMISOS.CONFIG_USUARIOS);

  const id = String(formData.get("id") ?? "");
  const roleId = String(formData.get("roleId") ?? "").trim();
  if (!id) return;

  const role = roleId ? await prisma.role.findUnique({ where: { id: roleId } }) : null;
  await prisma.user.update({
    where: { id },
    data: { roleId: role?.id ?? null, rol: role?.nombre ?? "usuario" },
  });
  revalidatePath("/config/usuarios");
}

export async function alternarActivo(formData: FormData): Promise<void> {
  const sesion = await obtenerSesion();
  assertPermiso(sesion, PERMISOS.CONFIG_USUARIOS);

  const id = String(formData.get("id") ?? "");
  if (!id || id === sesion?.userId) return; // no desactivarse a sí mismo
  const user = await prisma.user.findUnique({ where: { id } });
  if (!user) return;
  await prisma.user.update({ where: { id }, data: { activo: !user.activo } });
  revalidatePath("/config/usuarios");
}
