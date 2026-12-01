# JM Control Panel

Panel de control de inventario y ventas construido para desplegarse en Vercel.

## Stack

- Next.js App Router + TypeScript
- Route Handlers como API serverless
- Supabase Postgres con Drizzle ORM y el driver `postgres`
- JWT firmado con `jose` y contraseña con `bcryptjs`
- TanStack Query para cache/fetching y Zustand persistido para estado local
- Tema claro/oscuro persistido en Zustand con paleta blanco, negro y rojo Coca-Cola
- Radix UI + Tailwind CSS

## Desarrollo

```bash
pnpm install
cp .env.example .env.local
pnpm dev
```

Sin `POSTGRES_URL` (o `DATABASE_URL`), la app funciona en modo demo con datos de ejemplo. Credenciales demo: `demo` / `demo1234`.

Para producción, conecta la integración de Supabase en Vercel, define `JM_SECURITY` y conserva `POSTGRES_URL` generado por la integración. Genera y aplica el esquema con `pnpm db:generate` y `pnpm db:migrate`.

## API

- `POST /api/auth/login` inicia sesión y entrega un JWT.
- `GET /api/dashboard` devuelve métricas, productos, ventas y serie de ventas.
- `GET /api/products` lista el inventario.
- `POST /api/sales` registra una venta y descuenta stock en Postgres dentro de una transacción.

## Vercel

Importa el repositorio en Vercel, agrega las variables de `.env.example` en Project Settings y despliega. No se necesita un servidor Node persistente: los endpoints se ejecutan como funciones serverless de Next.js.
