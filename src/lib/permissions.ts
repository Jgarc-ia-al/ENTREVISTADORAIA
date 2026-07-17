// Catálogo central de permisos del ERP (estilo Odoo/SAP: por módulo y acción).
// Un rol almacena una lista de estas claves. El comodín "*" concede todo.

export const PERMISOS = {
  DASHBOARD_VER: "dashboard.ver",

  VENTAS_VER: "ventas.ver",
  VENTAS_CREAR: "ventas.crear",
  VENTAS_ANULAR: "ventas.anular",

  CLIENTES_VER: "clientes.ver",
  CLIENTES_EDITAR: "clientes.editar",

  INVENTARIO_VER: "inventario.ver",
  INVENTARIO_EDITAR: "inventario.editar",

  COMPRAS_VER: "compras.ver",
  COMPRAS_EDITAR: "compras.editar",

  CONTABILIDAD_VER: "contabilidad.ver",
  CONTABILIDAD_EDITAR: "contabilidad.editar",

  CRM_VER: "crm.ver",
  CRM_EDITAR: "crm.editar",

  RRHH_VER: "rrhh.ver",
  RRHH_EDITAR: "rrhh.editar",

  REPORTES_VER: "reportes.ver",

  CONFIG_EMPRESA: "config.empresa",
  CONFIG_USUARIOS: "config.usuarios",
  CONFIG_ROLES: "config.roles",
} as const;

export type Permiso = (typeof PERMISOS)[keyof typeof PERMISOS];

export const WILDCARD = "*";

// Agrupación para UI (pantalla de roles).
export const GRUPOS_PERMISOS: { grupo: string; permisos: { clave: Permiso; label: string }[] }[] = [
  {
    grupo: "General",
    permisos: [{ clave: PERMISOS.DASHBOARD_VER, label: "Ver dashboard" }],
  },
  {
    grupo: "Ventas / Facturación",
    permisos: [
      { clave: PERMISOS.VENTAS_VER, label: "Ver facturas" },
      { clave: PERMISOS.VENTAS_CREAR, label: "Emitir facturas" },
      { clave: PERMISOS.VENTAS_ANULAR, label: "Anular facturas" },
    ],
  },
  {
    grupo: "Clientes",
    permisos: [
      { clave: PERMISOS.CLIENTES_VER, label: "Ver clientes" },
      { clave: PERMISOS.CLIENTES_EDITAR, label: "Editar clientes" },
    ],
  },
  {
    grupo: "Inventario",
    permisos: [
      { clave: PERMISOS.INVENTARIO_VER, label: "Ver inventario" },
      { clave: PERMISOS.INVENTARIO_EDITAR, label: "Editar inventario" },
    ],
  },
  {
    grupo: "Compras",
    permisos: [
      { clave: PERMISOS.COMPRAS_VER, label: "Ver compras" },
      { clave: PERMISOS.COMPRAS_EDITAR, label: "Editar compras" },
    ],
  },
  {
    grupo: "Contabilidad",
    permisos: [
      { clave: PERMISOS.CONTABILIDAD_VER, label: "Ver contabilidad" },
      { clave: PERMISOS.CONTABILIDAD_EDITAR, label: "Editar contabilidad" },
    ],
  },
  {
    grupo: "CRM",
    permisos: [
      { clave: PERMISOS.CRM_VER, label: "Ver CRM" },
      { clave: PERMISOS.CRM_EDITAR, label: "Editar CRM" },
    ],
  },
  {
    grupo: "RRHH / Planilla",
    permisos: [
      { clave: PERMISOS.RRHH_VER, label: "Ver RRHH" },
      { clave: PERMISOS.RRHH_EDITAR, label: "Editar RRHH" },
    ],
  },
  {
    grupo: "Reportes",
    permisos: [{ clave: PERMISOS.REPORTES_VER, label: "Ver reportes" }],
  },
  {
    grupo: "Configuración",
    permisos: [
      { clave: PERMISOS.CONFIG_EMPRESA, label: "Configurar empresa" },
      { clave: PERMISOS.CONFIG_USUARIOS, label: "Gestionar usuarios" },
      { clave: PERMISOS.CONFIG_ROLES, label: "Gestionar roles" },
    ],
  },
];

export const TODOS_LOS_PERMISOS: Permiso[] = GRUPOS_PERMISOS.flatMap((g) =>
  g.permisos.map((p) => p.clave)
);

// Roles predefinidos que se siembran en la base de datos.
export const ROLES_BASE: {
  nombre: string;
  descripcion: string;
  permisos: string[];
}[] = [
  {
    nombre: "Administrador",
    descripcion: "Acceso total al sistema.",
    permisos: [WILDCARD],
  },
  {
    nombre: "Vendedor",
    descripcion: "Ventas, facturación y clientes.",
    permisos: [
      PERMISOS.DASHBOARD_VER,
      PERMISOS.VENTAS_VER,
      PERMISOS.VENTAS_CREAR,
      PERMISOS.CLIENTES_VER,
      PERMISOS.CLIENTES_EDITAR,
      PERMISOS.INVENTARIO_VER,
      PERMISOS.CRM_VER,
      PERMISOS.CRM_EDITAR,
    ],
  },
  {
    nombre: "Contador",
    descripcion: "Contabilidad, facturación y reportes.",
    permisos: [
      PERMISOS.DASHBOARD_VER,
      PERMISOS.VENTAS_VER,
      PERMISOS.CONTABILIDAD_VER,
      PERMISOS.CONTABILIDAD_EDITAR,
      PERMISOS.REPORTES_VER,
    ],
  },
  {
    nombre: "Compras / Bodega",
    descripcion: "Compras, proveedores e inventario.",
    permisos: [
      PERMISOS.DASHBOARD_VER,
      PERMISOS.COMPRAS_VER,
      PERMISOS.COMPRAS_EDITAR,
      PERMISOS.INVENTARIO_VER,
      PERMISOS.INVENTARIO_EDITAR,
    ],
  },
];

/** Normaliza una lista de permisos separada por comas (como se guarda en DB). */
export function parsePermisos(raw: string | null | undefined): string[] {
  if (!raw) return [];
  return raw
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);
}

export function serializePermisos(permisos: string[]): string {
  return Array.from(new Set(permisos.map((p) => p.trim()).filter(Boolean))).join(",");
}

/** ¿La lista de permisos concede el permiso solicitado? "*" concede todo. */
export function tienePermiso(
  permisos: string[] | undefined | null,
  requerido: Permiso
): boolean {
  if (!permisos || permisos.length === 0) return false;
  if (permisos.includes(WILDCARD)) return true;
  return permisos.includes(requerido);
}

/** ¿La lista concede al menos uno de los permisos requeridos? */
export function tieneAlgunPermiso(
  permisos: string[] | undefined | null,
  requeridos: Permiso[]
): boolean {
  return requeridos.some((r) => tienePermiso(permisos, r));
}
