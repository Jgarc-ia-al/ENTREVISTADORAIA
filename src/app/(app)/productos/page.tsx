import { prisma } from "@/lib/prisma";
import { formatearGTQ } from "@/lib/gt";
import { requirePermiso } from "@/lib/session";
import { PERMISOS, tienePermiso } from "@/lib/permissions";
import ProductoForm from "./ProductoForm";
import { ajustarStock } from "./actions";

export const dynamic = "force-dynamic";

export default async function ProductosPage() {
  const sesion = await requirePermiso(PERMISOS.INVENTARIO_VER);
  const puedeEditar = tienePermiso(sesion.permisos, PERMISOS.INVENTARIO_EDITAR);
  const productos = await prisma.producto.findMany({
    orderBy: { createdAt: "desc" },
  });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Inventario</h1>
        <p className="text-sm text-gray-500">
          Productos, precios (GTQ) y control de existencias.
        </p>
      </div>

      {puedeEditar && <ProductoForm />}

      <div className="card overflow-x-auto p-0">
        <table className="w-full text-sm">
          <thead className="border-b border-gray-200 bg-gray-50 text-left text-xs uppercase text-gray-500">
            <tr>
              <th className="px-4 py-3">Código</th>
              <th className="px-4 py-3">Producto</th>
              <th className="px-4 py-3">Precio</th>
              <th className="px-4 py-3">Stock</th>
              {puedeEditar && <th className="px-4 py-3">Ajustar</th>}
            </tr>
          </thead>
          <tbody>
            {productos.length === 0 && (
              <tr>
                <td colSpan={puedeEditar ? 5 : 4} className="px-4 py-6 text-center text-gray-400">
                  No hay productos registrados.
                </td>
              </tr>
            )}
            {productos.map((p) => {
              const bajo = p.stock <= p.stockMinimo;
              return (
                <tr key={p.id} className="border-b border-gray-100">
                  <td className="px-4 py-3 font-mono text-xs">{p.codigo}</td>
                  <td className="px-4 py-3">
                    <div className="font-medium">{p.nombre}</div>
                    {p.categoria && (
                      <div className="text-xs text-gray-400">{p.categoria}</div>
                    )}
                  </td>
                  <td className="px-4 py-3">{formatearGTQ(p.precio)}</td>
                  <td className="px-4 py-3">
                    <span
                      className={`badge ${
                        bajo
                          ? "bg-red-100 text-red-700"
                          : "bg-green-100 text-green-700"
                      }`}
                    >
                      {p.stock} {bajo && "· bajo"}
                    </span>
                  </td>
                  {puedeEditar && (
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-1">
                        <form action={ajustarStock}>
                          <input type="hidden" name="id" value={p.id} />
                          <input type="hidden" name="delta" value="-1" />
                          <button className="btn-secondary px-2 py-1 text-xs">−</button>
                        </form>
                        <form action={ajustarStock}>
                          <input type="hidden" name="id" value={p.id} />
                          <input type="hidden" name="delta" value="1" />
                          <button className="btn-secondary px-2 py-1 text-xs">+</button>
                        </form>
                      </div>
                    </td>
                  )}
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
