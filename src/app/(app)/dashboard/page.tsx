import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { formatearGTQ } from "@/lib/gt";

export const dynamic = "force-dynamic";

function Stat({
  titulo,
  valor,
  sub,
}: {
  titulo: string;
  valor: string;
  sub?: string;
}) {
  return (
    <div className="card">
      <p className="text-xs uppercase text-gray-400">{titulo}</p>
      <p className="mt-1 text-2xl font-bold">{valor}</p>
      {sub && <p className="text-xs text-gray-400">{sub}</p>}
    </div>
  );
}

export default async function DashboardPage() {
  const inicioMes = new Date();
  inicioMes.setDate(1);
  inicioMes.setHours(0, 0, 0, 0);

  const [
    facturasMes,
    totalClientes,
    totalProductos,
    productosBajos,
    ultimasFacturas,
  ] = await Promise.all([
    prisma.factura.findMany({
      where: { estado: "emitida", fecha: { gte: inicioMes } },
      select: { total: true, iva: true },
    }),
    prisma.cliente.count(),
    prisma.producto.count(),
    prisma.producto.findMany({
      where: { activo: true },
      select: { id: true, nombre: true, stock: true, stockMinimo: true },
    }),
    prisma.factura.findMany({
      orderBy: { numero: "desc" },
      take: 5,
      include: { cliente: true },
    }),
  ]);

  const ventasMes = facturasMes.reduce((s, f) => s + f.total, 0);
  const ivaMes = facturasMes.reduce((s, f) => s + f.iva, 0);
  const bajos = productosBajos.filter((p) => p.stock <= p.stockMinimo);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Dashboard</h1>
        <p className="text-sm text-gray-500">Resumen del mes en curso.</p>
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-4">
        <Stat
          titulo="Ventas del mes"
          valor={formatearGTQ(ventasMes)}
          sub={`${facturasMes.length} facturas`}
        />
        <Stat titulo="IVA recaudado" valor={formatearGTQ(ivaMes)} sub="12%" />
        <Stat titulo="Clientes" valor={String(totalClientes)} />
        <Stat
          titulo="Productos"
          valor={String(totalProductos)}
          sub={`${bajos.length} con stock bajo`}
        />
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <div className="card">
          <div className="mb-3 flex items-center justify-between">
            <h2 className="font-semibold">Últimas facturas</h2>
            <Link href="/facturas" className="text-xs text-brand-600 hover:underline">
              Ver todas
            </Link>
          </div>
          <ul className="divide-y divide-gray-100 text-sm">
            {ultimasFacturas.length === 0 && (
              <li className="py-3 text-gray-400">Sin facturas aún.</li>
            )}
            {ultimasFacturas.map((f) => (
              <li key={f.id} className="flex justify-between py-2">
                <Link href={`/facturas/${f.id}`} className="hover:underline">
                  {f.serie}-{f.numero} · {f.cliente.nombre}
                </Link>
                <span className="font-medium">{formatearGTQ(f.total)}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="card">
          <div className="mb-3 flex items-center justify-between">
            <h2 className="font-semibold">Alertas de inventario</h2>
            <Link href="/productos" className="text-xs text-brand-600 hover:underline">
              Ver inventario
            </Link>
          </div>
          <ul className="divide-y divide-gray-100 text-sm">
            {bajos.length === 0 && (
              <li className="py-3 text-gray-400">
                No hay productos con stock bajo.
              </li>
            )}
            {bajos.map((p) => (
              <li key={p.id} className="flex justify-between py-2">
                <span>{p.nombre}</span>
                <span className="badge bg-red-100 text-red-700">
                  {p.stock} / min {p.stockMinimo}
                </span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}
