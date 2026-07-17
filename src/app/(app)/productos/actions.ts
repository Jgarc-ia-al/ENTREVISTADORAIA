"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { obtenerSesion, assertPermiso } from "@/lib/session";
import { PERMISOS } from "@/lib/permissions";

export interface ProductoState {
  error?: string;
  ok?: boolean;
}

function aNumero(v: FormDataEntryValue | null, def = 0): number {
  const n = parseFloat(String(v ?? ""));
  return Number.isFinite(n) ? n : def;
}

export async function crearProducto(
  _prev: ProductoState,
  formData: FormData
): Promise<ProductoState> {
  const sesion = await obtenerSesion();
  assertPermiso(sesion, PERMISOS.INVENTARIO_EDITAR);

  const codigo = String(formData.get("codigo") ?? "").trim();
  const nombre = String(formData.get("nombre") ?? "").trim();
  const descripcion = String(formData.get("descripcion") ?? "").trim();
  const categoria = String(formData.get("categoria") ?? "").trim();
  const precio = aNumero(formData.get("precio"));
  const costo = aNumero(formData.get("costo"));
  const stock = Math.trunc(aNumero(formData.get("stock")));
  const stockMinimo = Math.trunc(aNumero(formData.get("stockMinimo")));

  if (!codigo) return { error: "El código es obligatorio." };
  if (!nombre) return { error: "El nombre es obligatorio." };
  if (precio < 0 || costo < 0) return { error: "Los montos no pueden ser negativos." };

  const existe = await prisma.producto.findUnique({ where: { codigo } });
  if (existe) return { error: `Ya existe un producto con el código ${codigo}.` };

  await prisma.producto.create({
    data: {
      codigo,
      nombre,
      descripcion: descripcion || null,
      categoria: categoria || null,
      precio,
      costo,
      stock,
      stockMinimo,
    },
  });

  revalidatePath("/productos");
  return { ok: true };
}

export async function ajustarStock(formData: FormData): Promise<void> {
  const sesion = await obtenerSesion();
  assertPermiso(sesion, PERMISOS.INVENTARIO_EDITAR);

  const id = String(formData.get("id") ?? "");
  const delta = Math.trunc(aNumero(formData.get("delta")));
  if (!id || !delta) return;
  const producto = await prisma.producto.findUnique({ where: { id } });
  if (!producto) return;
  const nuevo = Math.max(0, producto.stock + delta);
  await prisma.producto.update({ where: { id }, data: { stock: nuevo } });
  revalidatePath("/productos");
}
