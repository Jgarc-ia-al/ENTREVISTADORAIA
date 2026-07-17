import "server-only";
import { prisma } from "@/lib/prisma";

const EMPRESA_ID = "empresa";

export type EmpresaConfig = {
  id: string;
  nombre: string;
  nombreComercial: string | null;
  nit: string;
  direccion: string | null;
  telefono: string | null;
  email: string | null;
  regimenIsr: string;
  moneda: string;
  ivaTasa: number;
  serieFactura: string;
};

/** Devuelve la configuración de la empresa, creándola con valores por defecto si no existe. */
export async function obtenerEmpresa(): Promise<EmpresaConfig> {
  const empresa = await prisma.empresa.upsert({
    where: { id: EMPRESA_ID },
    update: {},
    create: { id: EMPRESA_ID },
  });
  return empresa;
}
