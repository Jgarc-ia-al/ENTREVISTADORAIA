"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { obtenerSesion, assertPermiso } from "@/lib/session";
import {
  PERMISOS,
  TODOS_LOS_PERMISOS,
  serializePermisos,
} from "@/lib/permissions";

export interface RolState {
  error?: string;
  ok?: boolean;
}

function leerPermisos(formData: FormData): string[] {
  const seleccionados = formData.getAll("permisos").map((p) => String(p));
  // Solo aceptamos claves conocidas del catálogo.
  return seleccionados.filter((p) => TODOS_LOS_PERMISOS.includes(p as never));
}

export async function crearRol(
  _prev: RolState,
  formData: FormData
): Promise<RolState> {
  const sesion = await obtenerSesion();
  assertPermiso(sesion, PERMISOS.CONFIG_ROLES);

  const nombre = String(formData.get("nombre") ?? "").trim();
  const descripcion = String(formData.get("descripcion") ?? "").trim();
  if (!nombre) return { error: "El nombre del rol es obligatorio." };

  const existe = await prisma.role.findUnique({ where: { nombre } });
  if (existe) return { error: "Ya existe un rol con ese nombre." };

  await prisma.role.create({
    data: {
      nombre,
      descripcion: descripcion || null,
      permisos: serializePermisos(leerPermisos(formData)),
      sistema: false,
    },
  });

  revalidatePath("/config/roles");
  return { ok: true };
}

export async function actualizarPermisos(formData: FormData): Promise<void> {
  const sesion = await obtenerSesion();
  assertPermiso(sesion, PERMISOS.CONFIG_ROLES);

  const id = String(formData.get("id") ?? "");
  if (!id) return;
  const role = await prisma.role.findUnique({ where: { id } });
  if (!role) return;

  await prisma.role.update({
    where: { id },
    data: { permisos: serializePermisos(leerPermisos(formData)) },
  });
  revalidatePath("/config/roles");
}

export async function eliminarRol(formData: FormData): Promise<void> {
  const sesion = await obtenerSesion();
  assertPermiso(sesion, PERMISOS.CONFIG_ROLES);

  const id = String(formData.get("id") ?? "");
  if (!id) return;
  const role = await prisma.role.findUnique({
    where: { id },
    include: { _count: { select: { usuarios: true } } },
  });
  if (!role || role.sistema) return; // no eliminar roles del sistema
  if (role._count.usuarios > 0) return; // no eliminar roles con usuarios
  await prisma.role.delete({ where: { id } });
  revalidatePath("/config/roles");
}
