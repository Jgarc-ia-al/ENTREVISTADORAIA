/**
 * Utilidades específicas para Guatemala:
 * - Validación de NIT (Número de Identificación Tributaria, SAT)
 * - IVA (Impuesto al Valor Agregado, 12%)
 * - Formato de moneda en Quetzales (GTQ)
 */

/** Tasa de IVA vigente en Guatemala. */
export const IVA_RATE = 0.12;

/** Redondea a 2 decimales evitando errores de coma flotante. */
export function redondear(monto: number, decimales = 2): number {
  if (!Number.isFinite(monto)) return 0;
  const factor = 10 ** decimales;
  return Math.round((monto + Number.EPSILON) * factor) / factor;
}

/**
 * Normaliza un NIT: elimina espacios y guiones y lo pasa a mayúsculas.
 */
export function limpiarNIT(nit: string): string {
  return (nit ?? "").toString().replace(/[\s-]/g, "").toUpperCase();
}

/**
 * Calcula el dígito verificador de la parte numérica de un NIT
 * usando el algoritmo módulo 11 de la SAT.
 * Devuelve un dígito ("0".."9") o "K".
 */
export function calcularDigitoVerificadorNIT(numero: string): string {
  const soloDigitos = (numero ?? "").replace(/\D/g, "");
  if (soloDigitos.length === 0) return "";
  let suma = 0;
  const len = soloDigitos.length;
  for (let i = 0; i < len; i++) {
    const digito = parseInt(soloDigitos[i], 10);
    // El dígito más a la izquierda tiene el mayor peso (len + 1).
    suma += digito * (len + 1 - i);
  }
  const modulo = suma % 11;
  const resto = 11 - modulo;
  if (resto === 11) return "0";
  if (resto === 10) return "K";
  return String(resto);
}

/**
 * Valida un NIT guatemalteco. Acepta "CF" (Consumidor Final).
 */
export function validarNIT(nit: string): boolean {
  const limpio = limpiarNIT(nit);
  if (limpio === "" ) return false;
  if (limpio === "CF") return true;
  // Debe ser una secuencia de dígitos con un verificador final (dígito o K).
  if (!/^[0-9]+[0-9K]$/.test(limpio)) return false;
  const numero = limpio.slice(0, -1);
  const verificador = limpio.slice(-1);
  return calcularDigitoVerificadorNIT(numero) === verificador;
}

/**
 * Formatea un monto en Quetzales guatemaltecos (GTQ).
 */
export function formatearGTQ(monto: number): string {
  const valor = Number.isFinite(monto) ? monto : 0;
  return new Intl.NumberFormat("es-GT", {
    style: "currency",
    currency: "GTQ",
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(valor);
}

/**
 * Calcula el IVA (12%) a partir de una base imponible (precio SIN IVA).
 */
export function calcularIVA(base: number): number {
  return redondear(base * IVA_RATE);
}

/**
 * Desglosa un precio que YA INCLUYE IVA en su base y su IVA.
 * Ej: 112 -> { base: 100, iva: 12 }
 */
export function desglosarIVA(precioConIVA: number): { base: number; iva: number } {
  const base = redondear(precioConIVA / (1 + IVA_RATE));
  const iva = redondear(precioConIVA - base);
  return { base, iva };
}

/** Validación simple de correo electrónico. */
export function validarEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test((email ?? "").trim());
}
