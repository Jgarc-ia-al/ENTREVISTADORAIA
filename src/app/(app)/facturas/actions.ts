"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { obtenerSesion, assertPermiso } from "@/lib/session";
import { PERMISOS } from "@/lib/permissions";
import { calcularTotalesFactura, calcularLinea } from "@/lib/factura";

const lineaSchema = z.object({
  productoId: z.string().min(1),
  cantidad: z.number().int().positive(),
});

const facturaSchema = z.object({
  clienteId: z.string().min(1, "Selecciona un cliente."),
  lineas: z.array(lineaSchema).min(1, "Agrega al menos un producto."),
});

export interface FacturaState {
  error?: string;
}

/** Genera un UUID tipo FEL (simulado; en producción lo asigna el certificador). */
function generarFelUuid(): string {
  const hex = () => Math.floor(Math.random() * 0x10000).toString(16).padStart(4, "0");
  return `${hex()}${hex()}-${hex()}-${hex()}-${hex()}-${hex()}${hex()}${hex()}`.toUpperCase();
}

export async function crearFactura(
  _prev: FacturaState,
  formData: FormData
): Promise<FacturaState> {
  const sesion = await obtenerSesion();
  if (!sesion) redirect("/login");
  assertPermiso(sesion, PERMISOS.VENTAS_CREAR);

  let lineasRaw: unknown;
  try {
    lineasRaw = JSON.parse(String(formData.get("lineas") ?? "[]"));
  } catch {
    return { error: "Datos de líneas inválidos." };
  }

  const parsed = facturaSchema.safeParse({
    clienteId: String(formData.get("clienteId") ?? ""),
    lineas: lineasRaw,
  });
  if (!parsed.success) {
    return { error: parsed.error.errors[0]?.message ?? "Datos inválidos." };
  }

  const { clienteId, lineas } = parsed.data;

  const productos = await prisma.producto.findMany({
    where: { id: { in: lineas.map((l) => l.productoId) } },
  });
  const mapa = new Map(productos.map((p) => [p.id, p]));

  for (const l of lineas) {
    const p = mapa.get(l.productoId);
    if (!p) return { error: "Uno de los productos no existe." };
    if (p.stock < l.cantidad) {
      return { error: `Stock insuficiente para ${p.nombre} (disponible: ${p.stock}).` };
    }
  }

  const totales = calcularTotalesFactura(
    lineas.map((l) => ({
      cantidad: l.cantidad,
      precioUnit: mapa.get(l.productoId)!.precio,
    }))
  );

  const ultima = await prisma.factura.findFirst({
    where: { serie: "A" },
    orderBy: { numero: "desc" },
  });
  const numero = (ultima?.numero ?? 0) + 1;

  let facturaId = "";
  await prisma.$transaction(async (tx) => {
    const factura = await tx.factura.create({
      data: {
        serie: "A",
        numero,
        clienteId,
        usuarioId: sesion.userId,
        felUuid: generarFelUuid(),
        felSerie: "A",
        felNumero: String(numero),
        subtotal: totales.subtotal,
        iva: totales.iva,
        total: totales.total,
        lineas: {
          create: lineas.map((l) => {
            const p = mapa.get(l.productoId)!;
            return {
              productoId: p.id,
              descripcion: p.nombre,
              cantidad: l.cantidad,
              precioUnit: p.precio,
              total: calcularLinea(l.cantidad, p.precio),
            };
          }),
        },
      },
    });
    facturaId = factura.id;

    for (const l of lineas) {
      await tx.producto.update({
        where: { id: l.productoId },
        data: { stock: { decrement: l.cantidad } },
      });
    }
  });

  revalidatePath("/facturas");
  revalidatePath("/productos");
  revalidatePath("/dashboard");
  redirect(`/facturas/${facturaId}`);
}

export async function anularFactura(formData: FormData): Promise<void> {
  const sesion = await obtenerSesion();
  assertPermiso(sesion, PERMISOS.VENTAS_ANULAR);

  const id = String(formData.get("id") ?? "");
  if (!id) return;
  const factura = await prisma.factura.findUnique({
    where: { id },
    include: { lineas: true },
  });
  if (!factura || factura.estado === "anulada") return;

  await prisma.$transaction(async (tx) => {
    await tx.factura.update({ where: { id }, data: { estado: "anulada" } });
    for (const l of factura.lineas) {
      await tx.producto.update({
        where: { id: l.productoId },
        data: { stock: { increment: l.cantidad } },
      });
    }
  });

  revalidatePath("/facturas");
  revalidatePath("/productos");
  revalidatePath("/dashboard");
}
