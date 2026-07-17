import { PERMISOS, type Permiso } from "@/lib/permissions";

export interface NavItem {
  href: string;
  label: string;
  icon: string;
  permiso: Permiso;
  disponible: boolean; // false = módulo del roadmap aún no implementado
  grupo: "Operación" | "Finanzas" | "Relaciones" | "Personas" | "Sistema";
}

// Estructura tipo Odoo: apps agrupadas. Los módulos "próximamente"
// aparecen en el switcher pero deshabilitados según el roadmap.
export const NAV_ITEMS: NavItem[] = [
  { href: "/dashboard", label: "Dashboard", icon: "📊", permiso: PERMISOS.DASHBOARD_VER, disponible: true, grupo: "Operación" },
  { href: "/facturas", label: "Ventas", icon: "🧾", permiso: PERMISOS.VENTAS_VER, disponible: true, grupo: "Operación" },
  { href: "/clientes", label: "Clientes", icon: "👥", permiso: PERMISOS.CLIENTES_VER, disponible: true, grupo: "Relaciones" },
  { href: "/productos", label: "Inventario", icon: "📦", permiso: PERMISOS.INVENTARIO_VER, disponible: true, grupo: "Operación" },
  { href: "/compras", label: "Compras", icon: "🛒", permiso: PERMISOS.COMPRAS_VER, disponible: false, grupo: "Operación" },
  { href: "/contabilidad", label: "Contabilidad", icon: "📒", permiso: PERMISOS.CONTABILIDAD_VER, disponible: false, grupo: "Finanzas" },
  { href: "/crm", label: "CRM", icon: "🎯", permiso: PERMISOS.CRM_VER, disponible: false, grupo: "Relaciones" },
  { href: "/rrhh", label: "RRHH / Planilla", icon: "🧑‍💼", permiso: PERMISOS.RRHH_VER, disponible: false, grupo: "Personas" },
  { href: "/reportes", label: "Reportes", icon: "📈", permiso: PERMISOS.REPORTES_VER, disponible: false, grupo: "Finanzas" },
  { href: "/config", label: "Configuración", icon: "⚙️", permiso: PERMISOS.CONFIG_EMPRESA, disponible: true, grupo: "Sistema" },
];
