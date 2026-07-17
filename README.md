# ERP Guatemala

Sistema ERP web para Guatemala construido con **Next.js 14 (App Router) + TypeScript + Prisma + Tailwind CSS**.

## Módulos

- **Autenticación** con sesiones JWT (cookies httpOnly) y middleware de protección.
- **Dashboard** con métricas del mes: ventas, IVA recaudado, clientes, alertas de inventario.
- **Facturación (FEL / SAT)**: emisión de facturas con IVA 12%, UUID de autorización FEL, y anulación con reintegro de stock.
- **Clientes (CRM)**: alta de clientes con validación de **NIT** (algoritmo módulo 11 de la SAT) y soporte para "CF" (Consumidor Final).
- **Inventario**: productos, precios en Quetzales (GTQ), control de stock y alertas de stock mínimo.

## Utilidades Guatemala (`src/lib/gt.ts`)

- Validación y cálculo del dígito verificador del **NIT**.
- Cálculo y desglose de **IVA (12%)**.
- Formato de moneda en **Quetzales (GTQ)**.

## Requisitos

- Node.js 20+

## Puesta en marcha

```bash
npm install
cp .env.example .env          # ajusta AUTH_SECRET
npm run prisma:generate
npm run prisma:push           # crea la base SQLite (prisma/dev.db)
npm run seed                  # datos demo + usuario admin
npm run dev                   # http://localhost:3000
```

Usuario demo: **admin@erp.gt** / **admin123**

## Scripts

| Comando | Descripción |
| --- | --- |
| `npm run dev` | Servidor de desarrollo |
| `npm run build` | Build de producción |
| `npm run test` | Pruebas unitarias (Vitest) |
| `npm run lint` | ESLint |
| `npm run typecheck` | Verificación de tipos |
| `npm run seed` | Datos de ejemplo |

## Pruebas

Las pruebas unitarias cubren la lógica de negocio (validación de NIT, IVA, formato GTQ y cálculo de totales de factura):

```bash
npm run test
```

## Base de datos

Por defecto usa **SQLite** (`prisma/dev.db`) para desarrollo. Para producción, cambia el `provider` y `DATABASE_URL` en `prisma/schema.prisma` / `.env` a **PostgreSQL**.

---

> El archivo `index` en la raíz corresponde a un dashboard estático previo (HTML) y no forma parte de la aplicación ERP.
