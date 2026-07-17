import { redirect } from "next/navigation";
import Sidebar from "@/components/Sidebar";
import { obtenerSesion } from "@/lib/session";
import { obtenerEmpresa } from "@/lib/empresa";
import { logout } from "../login/actions";

export default async function AppLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const sesion = await obtenerSesion();
  if (!sesion) redirect("/login");

  const empresa = await obtenerEmpresa();
  const nombreEmpresa = empresa.nombreComercial || empresa.nombre;

  return (
    <div className="flex min-h-screen">
      <Sidebar permisos={sesion.permisos} empresa={nombreEmpresa} />
      <div className="flex flex-1 flex-col">
        <header className="flex items-center justify-between border-b border-gray-200 bg-white px-6 py-3">
          <div className="text-sm text-gray-400">
            {nombreEmpresa}
            <span className="mx-2">·</span>
            NIT {empresa.nit}
          </div>
          <div className="flex items-center gap-4">
            <div className="text-right">
              <p className="text-sm font-semibold leading-tight">
                {sesion.nombre}
              </p>
              <p className="text-xs capitalize text-gray-400">{sesion.rol}</p>
            </div>
            <div className="flex h-9 w-9 items-center justify-center rounded-full bg-brand-100 text-sm font-bold text-brand-700">
              {sesion.nombre.slice(0, 1).toUpperCase()}
            </div>
            <form action={logout}>
              <button type="submit" className="btn-secondary text-xs">
                Salir
              </button>
            </form>
          </div>
        </header>
        <main className="flex-1 p-6">{children}</main>
      </div>
    </div>
  );
}
