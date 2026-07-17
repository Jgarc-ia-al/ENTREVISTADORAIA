import Link from "next/link";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { formatearGTQ } from "@/lib/gt";
import { requirePermiso } from "@/lib/session";
import { PERMISOS, tienePermiso } from "@/lib/permissions";
import { anularFactura } from "../actions";

export const dynamic = "force-dynamic";

export default async function FacturaDetallePage({
  params,
}: {
  params: { id: string };
}) {
  const sesion = await requirePermiso(PERMISOS.VENTAS_VER);
  const puedeAnular = tienePermiso(sesion.permisos, PERMISOS.VENTAS_ANULAR);
  const factura = await prisma.factura.findUnique({
    where: { id: params.id },
    include: { cliente: true, usuario: true, lineas: true },
  });

  if (!factura) notFound();

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div className="flex items-center justify-between">
        <Link href="/facturas" className="btn-secondary">
          Volver
        </Link>
        {factura.estado !== "anulada" && puedeAnular && (
          <form action={anularFactura}>
            <input type="hidden" name="id" value={factura.id} />
            <button className="btn-danger">Anular factura</button>
          </form>
        )}
      </div>

      <div className="card space-y-6">
        <div className="flex items-start justify-between border-b border-gray-200 pb-4">
          <div>
            <h1 className="text-xl font-bold">Factura Electrónica (FEL)</h1>
            <p className="text-sm text-gray-500">
              Serie {factura.serie} · No. {factura.numero}
            </p>
            {factura.estado === "anulada" && (
              <span className="badge mt-2 bg-red-100 text-red-700">ANULADA</span>
            )}
          </div>
          <div className="text-right text-xs text-gray-500">
            <p>Autorización FEL</p>
            <p className="font-mono">{factura.felUuid}</p>
            <p className="mt-1">
              {factura.fecha.toLocaleString("es-GT")}
            </p>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4 text-sm">
          <div>
            <p className="text-xs uppercase text-gray-400">Cliente</p>
            <p className="font-medium">{factura.cliente.nombre}</p>
            <p className="text-gray-500">NIT: {factura.cliente.nit}</p>
          </div>
          <div className="text-right">
            <p className="text-xs uppercase text-gray-400">Emitida por</p>
            <p className="font-medium">{factura.usuario.nombre}</p>
          </div>
        </div>

        <table className="w-full text-sm">
          <thead className="border-b border-gray-200 text-left text-xs uppercase text-gray-500">
            <tr>
              <th className="py-2">Descripción</th>
              <th className="py-2">Cant.</th>
              <th className="py-2">P. Unit.</th>
              <th className="py-2 text-right">Total</th>
            </tr>
          </thead>
          <tbody>
            {factura.lineas.map((l) => (
              <tr key={l.id} className="border-b border-gray-100">
                <td className="py-2">{l.descripcion}</td>
                <td className="py-2">{l.cantidad}</td>
                <td className="py-2">{formatearGTQ(l.precioUnit)}</td>
                <td className="py-2 text-right">{formatearGTQ(l.total)}</td>
              </tr>
            ))}
          </tbody>
        </table>

        <div className="ml-auto max-w-xs space-y-1 text-sm">
          <div className="flex justify-between">
            <span className="text-gray-500">Subtotal</span>
            <span>{formatearGTQ(factura.subtotal)}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-gray-500">IVA (12%)</span>
            <span>{formatearGTQ(factura.iva)}</span>
          </div>
          <div className="flex justify-between border-t border-gray-200 pt-1 text-base font-bold">
            <span>Total</span>
            <span>{formatearGTQ(factura.total)}</span>
          </div>
        </div>
      </div>
    </div>
  );
}
