import Link from "next/link";
import PageHeader from "@/components/PageHeader";
import { requireSesion } from "@/lib/session";
import { PERMISOS, tienePermiso } from "@/lib/permissions";

const SECCIONES = [
  {
    href: "/config/empresa",
    icon: "🏢",
    titulo: "Empresa",
    desc: "Datos fiscales, NIT, régimen ISR, serie de factura.",
    permiso: PERMISOS.CONFIG_EMPRESA,
  },
  {
    href: "/config/usuarios",
    icon: "👤",
    titulo: "Usuarios",
    desc: "Alta de usuarios, asignación de roles y estado.",
    permiso: PERMISOS.CONFIG_USUARIOS,
  },
  {
    href: "/config/roles",
    icon: "🔐",
    titulo: "Roles y permisos",
    desc: "Define qué puede hacer cada rol en el sistema.",
    permiso: PERMISOS.CONFIG_ROLES,
  },
] as const;

export default async function ConfigPage() {
  const sesion = await requireSesion();
  const visibles = SECCIONES.filter((s) => tienePermiso(sesion.permisos, s.permiso));

  return (
    <div>
      <PageHeader
        title="Configuración"
        subtitle="Administración del sistema y parámetros de la empresa."
      />
      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        {visibles.map((s) => (
          <Link key={s.href} href={s.href} className="card transition hover:shadow-md">
            <div className="mb-2 text-2xl">{s.icon}</div>
            <h2 className="text-lg font-semibold">{s.titulo}</h2>
            <p className="text-sm text-gray-500">{s.desc}</p>
          </Link>
        ))}
      </div>
    </div>
  );
}
