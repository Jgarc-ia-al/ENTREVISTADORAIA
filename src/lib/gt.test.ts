import { describe, it, expect } from "vitest";
import {
  IVA_RATE,
  redondear,
  limpiarNIT,
  calcularDigitoVerificadorNIT,
  validarNIT,
  formatearGTQ,
  calcularIVA,
  desglosarIVA,
  validarEmail,
} from "./gt";

describe("redondear", () => {
  it("redondea a 2 decimales por defecto", () => {
    expect(redondear(1.005)).toBe(1.01);
    expect(redondear(2.345)).toBe(2.35);
    expect(redondear(10)).toBe(10);
  });

  it("maneja valores no finitos devolviendo 0", () => {
    expect(redondear(NaN)).toBe(0);
    expect(redondear(Infinity)).toBe(0);
  });
});

describe("limpiarNIT", () => {
  it("elimina espacios y guiones y pasa a mayúsculas", () => {
    expect(limpiarNIT(" 1234567-8 ")).toBe("12345678");
    expect(limpiarNIT("cf")).toBe("CF");
    expect(limpiarNIT("123 456 7-K")).toBe("1234567K");
  });
});

describe("calcularDigitoVerificadorNIT", () => {
  it("calcula el dígito verificador (módulo 11)", () => {
    // 1234567 -> suma=112, 112%11=2, 11-2=9
    expect(calcularDigitoVerificadorNIT("1234567")).toBe("9");
    // 6 -> suma=12, 12%11=1, 11-1=10 -> "K"
    expect(calcularDigitoVerificadorNIT("6")).toBe("K");
  });

  it("devuelve cadena vacía si no hay dígitos", () => {
    expect(calcularDigitoVerificadorNIT("")).toBe("");
  });
});

describe("validarNIT", () => {
  it("acepta CF (consumidor final) sin importar el caso", () => {
    expect(validarNIT("CF")).toBe(true);
    expect(validarNIT("cf")).toBe(true);
  });

  it("valida NITs con dígito verificador correcto", () => {
    expect(validarNIT("1234567-9")).toBe(true);
    expect(validarNIT("12345679")).toBe(true);
    expect(validarNIT("6K")).toBe(true);
  });

  it("es consistente con el dígito verificador calculado (round-trip)", () => {
    for (const numero of ["1", "42", "999", "80233329", "7654321"]) {
      const dv = calcularDigitoVerificadorNIT(numero);
      expect(validarNIT(numero + dv)).toBe(true);
    }
  });

  it("rechaza NITs con dígito verificador incorrecto", () => {
    expect(validarNIT("1234567-8")).toBe(false);
    expect(validarNIT("6J")).toBe(false);
  });

  it("rechaza entradas vacías o con formato inválido", () => {
    expect(validarNIT("")).toBe(false);
    expect(validarNIT("   ")).toBe(false);
    expect(validarNIT("ABC")).toBe(false);
    expect(validarNIT("12-34-56")).toBe(false);
  });
});

describe("IVA", () => {
  it("expone la tasa 12%", () => {
    expect(IVA_RATE).toBe(0.12);
  });

  it("calcula IVA sobre una base", () => {
    expect(calcularIVA(100)).toBe(12);
    expect(calcularIVA(250.5)).toBe(30.06);
  });

  it("desglosa un precio que ya incluye IVA", () => {
    expect(desglosarIVA(112)).toEqual({ base: 100, iva: 12 });
    const { base, iva } = desglosarIVA(224);
    expect(base).toBe(200);
    expect(iva).toBe(24);
  });
});

describe("formatearGTQ", () => {
  it("formatea montos como Quetzales", () => {
    const s = formatearGTQ(1234.5);
    expect(s).toContain("1,234.5");
    expect(/Q|GTQ/.test(s)).toBe(true);
  });

  it("maneja valores no finitos como 0", () => {
    expect(/0\.00/.test(formatearGTQ(NaN))).toBe(true);
  });
});

describe("validarEmail", () => {
  it("acepta correos válidos", () => {
    expect(validarEmail("test@example.com")).toBe(true);
    expect(validarEmail("  a.b@dominio.gt ")).toBe(true);
  });

  it("rechaza correos inválidos", () => {
    expect(validarEmail("noesuncorreo")).toBe(false);
    expect(validarEmail("a@b")).toBe(false);
    expect(validarEmail("")).toBe(false);
  });
});
