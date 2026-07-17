"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { obtenerSesion, assertPermiso } from "@/lib/session";
import { PERMISOS } from "@/lib/permissions";
import { validarNIT, limpiarNIT, validarEmail } from "@/lib/gt";

export interface EmpresaState {
  error?: string;
  ok?: boolean;
}

const EMPRESA_ID = "empresa";
const REGIMENES = ["General", "Pequeño Contribuyente"];

export async function guardarEmpresa(
  _prev: EmpresaState,
  formData: FormData
): Promise<EmpresaState> {
  const sesion = await obtenerSesion();
  assertPermiso(sesion, PERMISOS.CONFIG_EMPRESA);

  const nombre = String(formData.get("nombre") ?? "").trim();
  const nombreComercial = String(formData.get("nombreComercial") ?? "").trim();
  const nitRaw = String(formData.get("nit") ?? "").trim() || "CF";
  const direccion = String(formData.get("direccion") ?? "").trim();
  const telefono = String(formData.get("telefono") ?? "").trim();
  const email = String(formData.get("email") ?? "").trim();
  const regimenIsr = String(formData.get("regimenIsr") ?? "General");
  const serieFactura = String(formData.get("serieFactura") ?? "A").trim().toUpperCase() || "A";

  if (!nombre) return { error: "La razón social es obligatoria." };
  if (!validarNIT(nitRaw)) {
    return { error: "El NIT de la empresa no es válido." };
  }
  if (email && !validarEmail(email)) {
    return { error: "El correo electrónico no es válido." };
  }
  if (!REGIMENES.includes(regimenIsr)) {
    return { error: "Régimen ISR no válido." };
  }

  const data = {
    nombre,
    nombreComercial: nombreComercial || null,
    nit: nitRaw.toUpperCase() === "CF" ? "CF" : limpiarNIT(nitRaw),
    direccion: direccion || null,
    telefono: telefono || null,
    email: email || null,
    regimenIsr,
    serieFactura,
  };

  await prisma.empresa.upsert({
    where: { id: EMPRESA_ID },
    update: data,
    create: { id: EMPRESA_ID, ...data },
  });

  revalidatePath("/config/empresa");
  revalidatePath("/", "layout");
  return { ok: true };
}
