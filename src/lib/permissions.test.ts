import { describe, it, expect } from "vitest";
import {
  PERMISOS,
  WILDCARD,
  TODOS_LOS_PERMISOS,
  ROLES_BASE,
  parsePermisos,
  serializePermisos,
  tienePermiso,
  tieneAlgunPermiso,
} from "./permissions";

describe("parsePermisos", () => {
  it("divide una cadena por comas y limpia espacios", () => {
    expect(parsePermisos("a, b ,c")).toEqual(["a", "b", "c"]);
  });

  it("devuelve arreglo vacío para nulo/indefinido/vacío", () => {
    expect(parsePermisos(null)).toEqual([]);
    expect(parsePermisos(undefined)).toEqual([]);
    expect(parsePermisos("")).toEqual([]);
  });

  it("descarta entradas vacías", () => {
    expect(parsePermisos("a,,b, ,")).toEqual(["a", "b"]);
  });
});

describe("serializePermisos", () => {
  it("une con comas y elimina duplicados", () => {
    expect(serializePermisos(["a", "b", "a"])).toBe("a,b");
  });

  it("es inverso de parsePermisos", () => {
    const raw = "dashboard.ver,ventas.ver";
    expect(serializePermisos(parsePermisos(raw))).toBe(raw);
  });
});

describe("tienePermiso", () => {
  it("es verdadero cuando el permiso está presente", () => {
    expect(tienePermiso([PERMISOS.VENTAS_VER], PERMISOS.VENTAS_VER)).toBe(true);
  });

  it("es falso cuando falta el permiso", () => {
    expect(tienePermiso([PERMISOS.VENTAS_VER], PERMISOS.VENTAS_ANULAR)).toBe(false);
  });

  it("el comodín concede cualquier permiso", () => {
    expect(tienePermiso([WILDCARD], PERMISOS.CONFIG_ROLES)).toBe(true);
  });

  it("es falso para listas vacías o nulas", () => {
    expect(tienePermiso([], PERMISOS.VENTAS_VER)).toBe(false);
    expect(tienePermiso(null, PERMISOS.VENTAS_VER)).toBe(false);
    expect(tienePermiso(undefined, PERMISOS.VENTAS_VER)).toBe(false);
  });
});

describe("tieneAlgunPermiso", () => {
  it("es verdadero si tiene al menos uno", () => {
    expect(
      tieneAlgunPermiso([PERMISOS.CONFIG_USUARIOS], [
        PERMISOS.CONFIG_EMPRESA,
        PERMISOS.CONFIG_USUARIOS,
      ])
    ).toBe(true);
  });

  it("es falso si no tiene ninguno", () => {
    expect(
      tieneAlgunPermiso([PERMISOS.VENTAS_VER], [
        PERMISOS.CONFIG_EMPRESA,
        PERMISOS.CONFIG_USUARIOS,
      ])
    ).toBe(false);
  });

  it("el comodín satisface cualquier conjunto", () => {
    expect(tieneAlgunPermiso([WILDCARD], [PERMISOS.RRHH_VER])).toBe(true);
  });
});

describe("ROLES_BASE", () => {
  it("Administrador tiene acceso total (comodín)", () => {
    const admin = ROLES_BASE.find((r) => r.nombre === "Administrador");
    expect(admin?.permisos).toContain(WILDCARD);
  });

  it("los roles no-admin solo usan permisos del catálogo", () => {
    for (const rol of ROLES_BASE) {
      if (rol.permisos.includes(WILDCARD)) continue;
      for (const p of rol.permisos) {
        expect(TODOS_LOS_PERMISOS).toContain(p);
      }
    }
  });

  it("el Vendedor puede crear ventas pero no anularlas", () => {
    const vendedor = ROLES_BASE.find((r) => r.nombre === "Vendedor");
    expect(tienePermiso(vendedor?.permisos ?? [], PERMISOS.VENTAS_CREAR)).toBe(true);
    expect(tienePermiso(vendedor?.permisos ?? [], PERMISOS.VENTAS_ANULAR)).toBe(false);
  });
});
