---
name: testing-erp
description: Set up and test the ERP Guatemala app (Next.js + Prisma) end-to-end. Use when verifying facturación (FEL/IVA), clientes/NIT, inventario, auth, or dashboard changes.
---

# Testing ERP Guatemala

Next.js 14 (App Router) + TypeScript + Prisma (SQLite) + Tailwind. Server Actions manage CRUD; auth is a JWT cookie (`jose`) protected by `src/middleware.ts`.

## Local setup
```bash
npm install
# .env needs DATABASE_URL + AUTH_SECRET (>=16 chars). Create if missing:
printf 'DATABASE_URL="file:./dev.db"\nAUTH_SECRET="dev-secret-cambia-esto-por-uno-seguro-de-32chars"\n' > .env
npx prisma generate
npx prisma db push --skip-generate
npm run seed          # crea admin@erp.gt / admin123 + datos demo
npm run build && npm run start   # http://localhost:3000
```
For quick UI iteration `npm run dev` works too; use `npm run start` (production build) for a stable recording.

## Test credentials
- Usuario demo: **admin@erp.gt** / **admin123** (creado por `npm run seed`; rol admin). No es un secreto real (solo dev local).

## Business logic to verify (`src/lib/`)
- `gt.ts`: IVA 12% (`IVA_RATE`), validación de NIT (módulo 11 SAT), formato GTQ.
  - NIT válido de prueba: `1234567-9` (dígito verificador correcto). NIT inválido para probar rechazo: `1234567-8`. `CF` siempre es válido.
- `factura.ts`: `calcularTotalesFactura` — precios SIN IVA, se agrega 12% al final. Ej: 2×Q100 → Subtotal Q200, IVA Q24, Total Q224.
- Pruebas unitarias: `npm run test` (Vitest, `src/lib/*.test.ts`).

## Primary E2E flow (UI)
Login → Clientes (crear con NIT, verificar rechazo de NIT inválido) → Inventario (crear producto) → Facturación → Nueva factura (elegir cliente + producto, verificar totales en vivo, Emitir) → detalle FEL (Serie/No./UUID/totales) → Inventario (stock decrementado) → Dashboard (Ventas/IVA actualizados).

## Tips / gotchas
- Emitir factura **decrementa stock** transaccionalmente; anular lo reintegra. Verifica ambos efectos, no solo la factura.
- El **UUID FEL es simulado** (generado en `crearFactura`); no hay certificador real de la SAT. No busques integración externa.
- Los `<select>` de la factura son nativos: haz click para abrir y click en la opción.
- `lint`/`typecheck`: `npm run lint` y `npm run typecheck`. No hay CI configurado en el repo (a la fecha de escritura) — corre las verificaciones localmente.
- DB es SQLite local; si el estado se ensucia, borra `prisma/dev.db` y re-corre `db push` + `seed`.

## Devin Secrets Needed
- Ninguno para pruebas locales (SQLite + credenciales demo). Para probar contra PostgreSQL se necesitaría un `DATABASE_URL` real.
