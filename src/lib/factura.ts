import { IVA_RATE, redondear } from "./gt";

export interface LineaInput {
  cantidad: number;
  precioUnit: number; // precio unitario SIN IVA (GTQ)
}

export interface LineaCalculada extends LineaInput {
  total: number; // cantidad * precioUnit (sin IVA)
}

export interface TotalesFactura {
  subtotal: number; // base sin IVA
  iva: number; // 12%
  total: number; // subtotal + iva
}

/** Calcula el total (sin IVA) de una línea de factura. */
export function calcularLinea(cantidad: number, precioUnit: number): number {
  const c = Number.isFinite(cantidad) ? cantidad : 0;
  const p = Number.isFinite(precioUnit) ? precioUnit : 0;
  return redondear(c * p);
}

/**
 * Calcula los totales de una factura a partir de sus líneas.
 * Los precios de entrada son SIN IVA; el IVA (12%) se agrega al final.
 */
export function calcularTotalesFactura(lineas: LineaInput[]): TotalesFactura {
  const subtotal = redondear(
    (lineas ?? []).reduce(
      (acc, l) => acc + calcularLinea(l.cantidad, l.precioUnit),
      0
    )
  );
  const iva = redondear(subtotal * IVA_RATE);
  const total = redondear(subtotal + iva);
  return { subtotal, iva, total };
}

/** Devuelve las líneas con su total calculado. */
export function calcularLineas(lineas: LineaInput[]): LineaCalculada[] {
  return (lineas ?? []).map((l) => ({
    ...l,
    total: calcularLinea(l.cantidad, l.precioUnit),
  }));
}
