"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { obtenerSesion, assertPermiso } from "@/lib/session";
import { PERMISOS } from "@/lib/permissions";
import { validarNIT, limpiarNIT, validarEmail } from "@/lib/gt";

export interface ClienteState {
  error?: string;
  ok?: boolean;
}

export async function crearCliente(
  _prev: ClienteState,
  formData: FormData
): Promise<ClienteState> {
  const sesion = await obtenerSesion();
  assertPermiso(sesion, PERMISOS.CLIENTES_EDITAR);

  const nombre = String(formData.get("nombre") ?? "").trim();
  const nitRaw = String(formData.get("nit") ?? "").trim() || "CF";
  const email = String(formData.get("email") ?? "").trim();
  const telefono = String(formData.get("telefono") ?? "").trim();
  const direccion = String(formData.get("direccion") ?? "").trim();

  if (!nombre) return { error: "El nombre es obligatorio." };
  if (!validarNIT(nitRaw)) {
    return { error: "El NIT no es válido. Usa 'CF' o un NIT correcto." };
  }
  if (email && !validarEmail(email)) {
    return { error: "El correo electrónico no es válido." };
  }

  await prisma.cliente.create({
    data: {
      nombre,
      nit: nitRaw.toUpperCase() === "CF" ? "CF" : limpiarNIT(nitRaw),
      email: email || null,
      telefono: telefono || null,
      direccion: direccion || null,
    },
  });

  revalidatePath("/clientes");
  return { ok: true };
}

export async function eliminarCliente(formData: FormData): Promise<void> {
  const sesion = await obtenerSesion();
  assertPermiso(sesion, PERMISOS.CLIENTES_EDITAR);

  const id = String(formData.get("id") ?? "");
  if (!id) return;
  const facturas = await prisma.factura.count({ where: { clienteId: id } });
  if (facturas > 0) return; // no eliminar clientes con facturas
  await prisma.cliente.delete({ where: { id } });
  revalidatePath("/clientes");
}
