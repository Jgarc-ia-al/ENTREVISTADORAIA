"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { NAV_ITEMS } from "@/lib/navigation";
import { PERMISOS, tienePermiso, tieneAlgunPermiso } from "@/lib/permissions";

const CONFIG_PERMISOS = [
  PERMISOS.CONFIG_EMPRESA,
  PERMISOS.CONFIG_USUARIOS,
  PERMISOS.CONFIG_ROLES,
];

export default function Sidebar({
  permisos,
  empresa,
}: {
  permisos: string[];
  empresa: string;
}) {
  const pathname = usePathname();

  const visibles = NAV_ITEMS.filter((item) =>
    item.href === "/config"
      ? tieneAlgunPermiso(permisos, CONFIG_PERMISOS)
      : tienePermiso(permisos, item.permiso)
  );

  const iniciales = empresa
    .split(" ")
    .map((w) => w[0])
    .filter(Boolean)
    .slice(0, 2)
    .join("")
    .toUpperCase();

  return (
    <aside className="flex w-60 flex-col border-r border-gray-200 bg-white">
      <div className="flex items-center gap-2 border-b border-gray-200 px-5 py-4">
        <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-brand-600 text-sm font-black text-white">
          {iniciales || "GT"}
        </div>
        <div className="min-w-0">
          <p className="truncate text-sm font-bold leading-tight">{empresa}</p>
          <p className="text-xs text-gray-400">ERP · SAT · FEL</p>
        </div>
      </div>
      <nav className="flex-1 space-y-1 overflow-y-auto p-3">
        {visibles.map((item) => {
          const active =
            pathname === item.href || pathname.startsWith(item.href + "/");
          if (!item.disponible) {
            return (
              <span
                key={item.href}
                className="flex cursor-not-allowed items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium text-gray-300"
                title="Módulo próximamente"
              >
                <span>{item.icon}</span>
                <span className="flex-1">{item.label}</span>
                <span className="rounded bg-gray-100 px-1.5 py-0.5 text-[10px] font-semibold text-gray-400">
                  pronto
                </span>
              </span>
            );
          }
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition ${
                active
                  ? "bg-brand-50 text-brand-700"
                  : "text-gray-600 hover:bg-gray-50"
              }`}
            >
              <span>{item.icon}</span>
              {item.label}
            </Link>
          );
        })}
      </nav>
      <div className="border-t border-gray-200 p-3 text-center text-[11px] text-gray-400">
        ERP Guatemala · Módulo por módulo
      </div>
    </aside>
  );
}
