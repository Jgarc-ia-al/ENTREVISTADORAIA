import PageHeader from "@/components/PageHeader";
import { requirePermiso } from "@/lib/session";
import { prisma } from "@/lib/prisma";
import { PERMISOS } from "@/lib/permissions";
import UsuarioForm from "./UsuarioForm";
import { actualizarUsuario, alternarActivo } from "./actions";

export default async function UsuariosPage() {
  const sesion = await requirePermiso(PERMISOS.CONFIG_USUARIOS);

  const [usuarios, roles] = await Promise.all([
    prisma.user.findMany({
      orderBy: { createdAt: "asc" },
      include: { role: true },
    }),
    prisma.role.findMany({ orderBy: { nombre: "asc" } }),
  ]);

  return (
    <div className="space-y-6">
      <PageHeader
        title="Usuarios"
        subtitle="Gestión de accesos y asignación de roles."
      />

      <UsuarioForm roles={roles} />

      <div className="card overflow-x-auto p-0">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-gray-200 text-left text-xs uppercase text-gray-400">
              <th className="px-4 py-3">Usuario</th>
              <th className="px-4 py-3">Correo</th>
              <th className="px-4 py-3">Rol</th>
              <th className="px-4 py-3">Estado</th>
              <th className="px-4 py-3"></th>
            </tr>
          </thead>
          <tbody>
            {usuarios.map((u) => (
              <tr key={u.id} className="border-b border-gray-100">
                <td className="px-4 py-3 font-medium">{u.nombre}</td>
                <td className="px-4 py-3 text-gray-500">{u.email}</td>
                <td className="px-4 py-3">
                  <form action={actualizarUsuario} className="flex items-center gap-2">
                    <input type="hidden" name="id" value={u.id} />
                    <select
                      name="roleId"
                      defaultValue={u.roleId ?? ""}
                      className="input max-w-[180px] py-1 text-xs"
                    >
                      <option value="">Sin rol</option>
                      {roles.map((r) => (
                        <option key={r.id} value={r.id}>
                          {r.nombre}
                        </option>
                      ))}
                    </select>
                    <button className="text-xs font-medium text-brand-700 hover:underline">
                      Guardar
                    </button>
                  </form>
                </td>
                <td className="px-4 py-3">
                  {u.activo ? (
                    <span className="badge bg-green-100 text-green-700">activo</span>
                  ) : (
                    <span className="badge bg-gray-100 text-gray-500">inactivo</span>
                  )}
                </td>
                <td className="px-4 py-3 text-right">
                  {u.id !== sesion.userId && (
                    <form action={alternarActivo}>
                      <input type="hidden" name="id" value={u.id} />
                      <button className="text-xs font-medium text-gray-600 hover:underline">
                        {u.activo ? "Desactivar" : "Activar"}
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
