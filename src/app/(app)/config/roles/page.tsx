import PageHeader from "@/components/PageHeader";
import { requirePermiso } from "@/lib/session";
import { prisma } from "@/lib/prisma";
import { PERMISOS, parsePermisos, WILDCARD } from "@/lib/permissions";
import PermisosGrid from "./PermisosGrid";
import NuevoRolForm from "./NuevoRolForm";
import { actualizarPermisos, eliminarRol } from "./actions";

export default async function RolesPage() {
  await requirePermiso(PERMISOS.CONFIG_ROLES);

  const roles = await prisma.role.findMany({
    orderBy: [{ sistema: "desc" }, { nombre: "asc" }],
    include: { _count: { select: { usuarios: true } } },
  });

  return (
    <div>
      <div className="mb-6 flex items-end justify-between">
        <div>
          <h1 className="text-2xl font-bold">Roles y permisos</h1>
          <p className="text-sm text-gray-500">
            Controla el acceso por módulo (RBAC), estilo Odoo/SAP.
          </p>
        </div>
        <NuevoRolForm />
      </div>

      <div className="space-y-4">
        {roles.map((role) => {
          const permisos = parsePermisos(role.permisos);
          const esComodin = permisos.includes(WILDCARD);
          return (
            <div key={role.id} className="card">
              <div className="mb-3 flex items-start justify-between">
                <div>
                  <h2 className="text-lg font-semibold">
                    {role.nombre}
                    {role.sistema && (
                      <span className="badge ml-2 bg-gray-100 text-gray-500">sistema</span>
                    )}
                  </h2>
                  <p className="text-sm text-gray-500">{role.descripcion}</p>
                  <p className="mt-1 text-xs text-gray-400">
                    {role._count.usuarios} usuario(s)
                  </p>
                </div>
                {!role.sistema && role._count.usuarios === 0 && (
                  <form action={eliminarRol}>
                    <input type="hidden" name="id" value={role.id} />
                    <button className="text-sm font-medium text-red-600 hover:underline">
                      Eliminar
                    </button>
                  </form>
                )}
              </div>

              {esComodin ? (
                <p className="rounded-lg bg-brand-50 px-3 py-2 text-sm text-brand-700">
                  Acceso total (todos los permisos). No editable.
                </p>
              ) : (
                <form action={actualizarPermisos} className="space-y-3">
                  <input type="hidden" name="id" value={role.id} />
                  <PermisosGrid seleccionados={permisos} />
                  <button className="btn-secondary text-sm">Guardar permisos</button>
                </form>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
