import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { requirePermiso } from "@/lib/session";
import { PERMISOS } from "@/lib/permissions";
import FacturaForm from "./FacturaForm";

export const dynamic = "force-dynamic";

export default async function NuevaFacturaPage() {
  await requirePermiso(PERMISOS.VENTAS_CREAR);
  const [clientes, productos] = await Promise.all([
    prisma.cliente.findMany({ orderBy: { nombre: "asc" } }),
    prisma.producto.findMany({
      where: { activo: true },
      orderBy: { nombre: "asc" },
    }),
  ]);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Nueva factura</h1>
          <p className="text-sm text-gray-500">
            Emisión de factura con IVA 12% y datos FEL.
          </p>
        </div>
        <Link href="/facturas" className="btn-secondary">
          Volver
        </Link>
      </div>

      {clientes.length === 0 || productos.length === 0 ? (
        <div className="card text-sm text-gray-500">
          Necesitas al menos un{" "}
          <Link href="/clientes" className="text-brand-600 underline">
            cliente
          </Link>{" "}
          y un{" "}
          <Link href="/productos" className="text-brand-600 underline">
            producto
          </Link>{" "}
          para emitir facturas.
        </div>
      ) : (
        <FacturaForm
          clientes={clientes.map((c) => ({
            id: c.id,
            nombre: c.nombre,
            nit: c.nit,
          }))}
          productos={productos.map((p) => ({
            id: p.id,
            nombre: p.nombre,
            precio: p.precio,
            stock: p.stock,
          }))}
        />
      )}
    </div>
  );
}
