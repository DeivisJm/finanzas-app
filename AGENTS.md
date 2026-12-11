<!-- BEGIN:nextjs-agent-rules -->
# This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` before writing any code. Heed deprecation notices.
<!-- END:nextjs-agent-rules -->

## Contexto de finanzas-app

Aplicación de finanzas en español. Usa Next.js 16.2.6 (App Router), React 19, TypeScript, Tailwind CSS 4 y Prisma 6 con PostgreSQL.

- La jerarquía es proyecto → carpeta. Los proyectos son `STANDARD` o `TRIP`. La página `app/projects/[projectSlug]/[folderSlug]/page.tsx` elige entre `ExpenseManager` y `TripManager` según el tipo.
- Las carpetas estándar gestionan gastos, su estado de pago, pago en bloque y exportación. El formateador general usa CRC. Las rutas HTTP viven en `app/api/`. `services/` contiene los clientes HTTP y `validators/` contiene los esquemas de validación para proyectos, carpetas y gastos estándar.
- Cada carpeta de viaje tiene una moneda base y cuentas por moneda. El dominio de viajes vive en `lib/trips/`, con servicios, repositorios y un motor FIFO. Los aportes y las conversiones generan lotes. Las conversiones y los gastos registran qué lotes consumen para preservar el costo histórico en moneda base. Los importes del motor se manejan con `Prisma.Decimal`.
- `components/trips/trip-manager.tsx` coordina la pantalla de viaje. `trip-price-consultation-dialog.tsx` llama a `services/trip-service.ts` y a la ruta `app/api/folders/[folderId]/trips/price-preview/route.ts`. El servicio de dominio `lib/trips/services/trip-price-preview-service.ts` calcula el equivalente en moneda base y, cuando corresponde, en monedas intermedias a partir de lotes disponibles. La consulta no registra movimientos ni modifica saldos.
- `prisma.config.ts` apunta al esquema activo `prisma/schema.prisma`, las migraciones en `prisma/migrations/` y el seed en `prisma/seed.ts`. La conexión se configura mediante `DATABASE_URL`.
- Los scripts del proyecto incluyen `npm run dev`, `npm run lint` y `npm run build`. `postinstall` ejecuta `prisma generate`.
