import { describe, it, expect } from "vitest";
import {
  calcularLinea,
  calcularLineas,
  calcularTotalesFactura,
} from "./factura";

describe("calcularLinea", () => {
  it("multiplica cantidad por precio unitario", () => {
    expect(calcularLinea(3, 10)).toBe(30);
    expect(calcularLinea(2, 12.5)).toBe(25);
  });

  it("redondea a 2 decimales (corrige errores de coma flotante)", () => {
    // 3 * 0.1 = 0.30000000000000004 en coma flotante
    expect(calcularLinea(3, 0.1)).toBe(0.3);
  });

  it("maneja valores inválidos como 0", () => {
    expect(calcularLinea(NaN, 10)).toBe(0);
    expect(calcularLinea(2, NaN)).toBe(0);
  });
});

describe("calcularTotalesFactura", () => {
  it("suma líneas y aplica IVA 12%", () => {
    const totales = calcularTotalesFactura([
      { cantidad: 2, precioUnit: 50 },
      { cantidad: 1, precioUnit: 100 },
    ]);
    expect(totales.subtotal).toBe(200);
    expect(totales.iva).toBe(24);
    expect(totales.total).toBe(224);
  });

  it("devuelve ceros para una factura vacía", () => {
    expect(calcularTotalesFactura([])).toEqual({
      subtotal: 0,
      iva: 0,
      total: 0,
    });
  });

  it("redondea correctamente montos con decimales", () => {
    const totales = calcularTotalesFactura([
      { cantidad: 3, precioUnit: 33.33 },
    ]);
    expect(totales.subtotal).toBe(99.99);
    expect(totales.iva).toBe(12);
    expect(totales.total).toBe(111.99);
  });
});

describe("calcularLineas", () => {
  it("agrega el total calculado a cada línea", () => {
    const lineas = calcularLineas([
      { cantidad: 2, precioUnit: 10 },
      { cantidad: 5, precioUnit: 3 },
    ]);
    expect(lineas[0].total).toBe(20);
    expect(lineas[1].total).toBe(15);
  });
});
