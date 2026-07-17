import { prisma } from "@/lib/prisma";
import { requirePermiso } from "@/lib/session";
import { PERMISOS, tienePermiso } from "@/lib/permissions";
import ClienteForm from "./ClienteForm";
import { eliminarCliente } from "./actions";

export const dynamic = "force-dynamic";

export default async function ClientesPage() {
  const sesion = await requirePermiso(PERMISOS.CLIENTES_VER);
  const puedeEditar = tienePermiso(sesion.permisos, PERMISOS.CLIENTES_EDITAR);
  const clientes = await prisma.cliente.findMany({
    orderBy: { createdAt: "desc" },
    include: { _count: { select: { facturas: true } } },
  });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Clientes</h1>
        <p className="text-sm text-gray-500">
          Gestión de clientes y validación de NIT (SAT).
        </p>
      </div>

      {puedeEditar && <ClienteForm />}

      <div className="card overflow-x-auto p-0">
        <table className="w-full text-sm">
          <thead className="border-b border-gray-200 bg-gray-50 text-left text-xs uppercase text-gray-500">
            <tr>
              <th className="px-4 py-3">Nombre</th>
              <th className="px-4 py-3">NIT</th>
              <th className="px-4 py-3">Correo</th>
              <th className="px-4 py-3">Teléfono</th>
              <th className="px-4 py-3">Facturas</th>
              <th className="px-4 py-3"></th>
            </tr>
          </thead>
          <tbody>
            {clientes.length === 0 && (
              <tr>
                <td colSpan={6} className="px-4 py-6 text-center text-gray-400">
                  No hay clientes registrados.
                </td>
              </tr>
            )}
            {clientes.map((c) => (
              <tr key={c.id} className="border-b border-gray-100">
                <td className="px-4 py-3 font-medium">{c.nombre}</td>
                <td className="px-4 py-3">{c.nit}</td>
                <td className="px-4 py-3 text-gray-500">{c.email ?? "—"}</td>
                <td className="px-4 py-3 text-gray-500">{c.telefono ?? "—"}</td>
                <td className="px-4 py-3">{c._count.facturas}</td>
                <td className="px-4 py-3 text-right">
                  {puedeEditar && c._count.facturas === 0 && (
                    <form action={eliminarCliente}>
                      <input type="hidden" name="id" value={c.id} />
                      <button className="text-xs font-medium text-red-600 hover:underline">
                        Eliminar
                      </button>
                    </form>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
