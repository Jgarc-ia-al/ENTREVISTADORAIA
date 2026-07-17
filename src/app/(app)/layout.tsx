import { redirect } from "next/navigation";
import Sidebar from "@/components/Sidebar";
import { obtenerSesion } from "@/lib/session";
import { logout } from "../login/actions";

export default async function AppLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const sesion = await obtenerSesion();
  if (!sesion) redirect("/login");

  return (
    <div className="flex min-h-screen">
      <Sidebar />
      <div className="flex flex-1 flex-col">
        <header className="flex items-center justify-between border-b border-gray-200 bg-white px-6 py-3">
          <div />
          <div className="flex items-center gap-4">
            <div className="text-right">
              <p className="text-sm font-semibold leading-tight">
                {sesion.nombre}
              </p>
              <p className="text-xs capitalize text-gray-400">{sesion.rol}</p>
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
