import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";
import { ROLES_BASE, serializePermisos } from "../src/lib/permissions";

const prisma = new PrismaClient();

async function main() {
  // Empresa por defecto (una empresa por instalación en esta versión).
  await prisma.empresa.upsert({
    where: { id: "empresa" },
    update: {},
    create: {
      id: "empresa",
      nombre: "Mi Empresa, S.A.",
      nit: "CF",
      regimenIsr: "General",
      serieFactura: "A",
    },
  });

  // Roles base (RBAC estilo Odoo/SAP).
  for (const r of ROLES_BASE) {
    await prisma.role.upsert({
      where: { nombre: r.nombre },
      update: { descripcion: r.descripcion, permisos: serializePermisos(r.permisos), sistema: true },
      create: {
        nombre: r.nombre,
        descripcion: r.descripcion,
        permisos: serializePermisos(r.permisos),
        sistema: true,
      },
    });
  }

  const adminRole = await prisma.role.findUnique({ where: { nombre: "Administrador" } });

  const password = await bcrypt.hash("admin123", 10);
  await prisma.user.upsert({
    where: { email: "admin@erp.gt" },
    update: { roleId: adminRole?.id ?? null },
    create: {
      nombre: "Administrador",
      email: "admin@erp.gt",
      password,
      rol: "admin",
      roleId: adminRole?.id ?? null,
    },
  });

  const clientes = [
    { nombre: "Consumidor Final", nit: "CF" },
    { nombre: "Distribuidora El Quetzal, S.A.", nit: "12345679" },
    { nombre: "Comercial Tikal", nit: "6K" },
  ];
  for (const c of clientes) {
    const existe = await prisma.cliente.findFirst({ where: { nombre: c.nombre } });
    if (!existe) await prisma.cliente.create({ data: c });
  }

  const productos = [
    { codigo: "P-001", nombre: "Café tostado 1lb", precio: 45, costo: 28, stock: 120, stockMinimo: 20, categoria: "Alimentos" },
    { codigo: "P-002", nombre: "Azúcar refinada 5lb", precio: 32.5, costo: 22, stock: 8, stockMinimo: 15, categoria: "Alimentos" },
    { codigo: "P-003", nombre: "Cuaderno universitario", precio: 18.75, costo: 10, stock: 200, stockMinimo: 30, categoria: "Papelería" },
    { codigo: "P-004", nombre: "Licencia software (anual)", precio: 1500, costo: 900, stock: 50, stockMinimo: 5, categoria: "Servicios" },
  ];
  for (const p of productos) {
    await prisma.producto.upsert({
      where: { codigo: p.codigo },
      update: {},
      create: p,
    });
  }

  console.log("Seed completado: admin@erp.gt / admin123");
}

main()
  .then(() => prisma.$disconnect())
  .catch(async (e) => {
    console.error(e);
    await prisma.$disconnect();
    process.exit(1);
  });
