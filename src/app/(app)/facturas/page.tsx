import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { formatearGTQ } from "@/lib/gt";
import { requirePermiso } from "@/lib/session";
import { PERMISOS, tienePermiso } from "@/lib/permissions";

export const dynamic = "force-dynamic";

export default async function FacturasPage() {
  const sesion = await requirePermiso(PERMISOS.VENTAS_VER);
  const puedeCrear = tienePermiso(sesion.permisos, PERMISOS.VENTAS_CREAR);
  const facturas = await prisma.factura.findMany({
    orderBy: { numero: "desc" },
    include: { cliente: true },
  });

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Facturación</h1>
          <p className="text-sm text-gray-500">
            Facturas emitidas (FEL / SAT Guatemala).
          </p>
        </div>
        {puedeCrear && (
          <Link href="/facturas/nueva" className="btn-primary">
            + Nueva factura
          </Link>
        )}
      </div>

      <div className="card overflow-x-auto p-0">
        <table className="w-full text-sm">
          <thead className="border-b border-gray-200 bg-gray-50 text-left text-xs uppercase text-gray-500">
            <tr>
              <th className="px-4 py-3">No.</th>
              <th className="px-4 py-3">Cliente</th>
              <th className="px-4 py-3">Fecha</th>
              <th className="px-4 py-3">Total</th>
              <th className="px-4 py-3">Estado</th>
              <th className="px-4 py-3"></th>
            </tr>
          </thead>
          <tbody>
            {facturas.length === 0 && (
              <tr>
                <td colSpan={6} className="px-4 py-6 text-center text-gray-400">
                  No hay facturas emitidas.
                </td>
              </tr>
            )}
            {facturas.map((f) => (
              <tr key={f.id} className="border-b border-gray-100">
                <td className="px-4 py-3 font-mono text-xs">
                  {f.serie}-{f.numero}
                </td>
                <td className="px-4 py-3 font-medium">{f.cliente.nombre}</td>
                <td className="px-4 py-3 text-gray-500">
                  {f.fecha.toLocaleDateString("es-GT")}
                </td>
                <td className="px-4 py-3">{formatearGTQ(f.total)}</td>
                <td className="px-4 py-3">
                  <span
                    className={`badge ${
                      f.estado === "anulada"
                        ? "bg-gray-100 text-gray-500"
                        : "bg-green-100 text-green-700"
                    }`}
                  >
                    {f.estado}
                  </span>
                </td>
                <td className="px-4 py-3 text-right">
                  <Link
                    href={`/facturas/${f.id}`}
                    className="text-xs font-medium text-brand-600 hover:underline"
                  >
                    Ver
                  </Link>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
