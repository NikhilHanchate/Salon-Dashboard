# StyleSync

A full-stack salon management platform for Haveri, Karnataka (India). Salon owners manage bookings and services; admins oversee the entire network.

## Run & Operate

- `pnpm --filter @workspace/api-server run dev` — run the API server (port 8080, proxied at `/api`)
- `pnpm --filter @workspace/stylesync run dev` — run the frontend (port 18855, proxied at `/`)
- `pnpm run typecheck` — full typecheck across all packages
- `pnpm run build` — typecheck + build all packages
- `pnpm --filter @workspace/api-spec run codegen` — regenerate API hooks and Zod schemas from the OpenAPI spec
- `pnpm --filter @workspace/db run push` — push DB schema changes (dev only)
- `pnpm --filter @workspace/scripts run seed` — seed the database with sample data
- Required env: `DATABASE_URL` — Postgres connection string, `SESSION_SECRET` — session signing key

## Stack

- pnpm workspaces, Node.js 24, TypeScript 5.9
- Frontend: React 19 + Vite + Tailwind v4 + shadcn/ui + wouter + TanStack Query
- API: Express 5
- DB: PostgreSQL + Drizzle ORM
- Validation: Zod (`zod/v4`), `drizzle-zod`
- API codegen: Orval (from OpenAPI spec)
- Auth: express-session + bcryptjs (cookie-based)
- Build: esbuild (CJS bundle)

## Where things live

- `lib/api-spec/openapi.yaml` — source-of-truth OpenAPI contract
- `lib/api-client-react/src/generated/` — auto-generated React Query hooks and Zod schemas
- `lib/db/src/schema/` — Drizzle table definitions (users, salons, services, bookings)
- `artifacts/api-server/src/routes/` — Express route handlers (auth, salons, bookings, services, dashboard)
- `artifacts/stylesync/src/pages/` — React pages (login, register, salon dashboard, admin dashboard, etc.)
- `scripts/src/seed.ts` — database seeder

## Architecture decisions

- Contract-first: OpenAPI spec drives both server validation (Zod schemas) and client hooks (Orval codegen)
- Session cookies via express-session; `credentials: "include"` in customFetch ensures cookies travel with every API call
- Shared reverse proxy routes `/api` → Express, `/` → Vite; no CORS gymnastics needed at runtime
- Drizzle's `inArray()` used for multi-salon queries (raw `ANY(array)` SQL causes param type errors with node-postgres)
- Prices stored as PostgreSQL `real` (float) for arithmetic; displayed with `₹` prefix throughout

## Product

- **Login page** — two-tab UI (Salon Owner login + register, Administrator login only)
- **Salon Owner Dashboard** — today's bookings, revenue stats, recent booking table with confirm/cancel/complete actions
- **Services Management** — create, edit, toggle, delete services with ₹ pricing
- **Admin Dashboard** — platform-wide stats (salons, owners, bookings, revenue), top salon list
- **Admin: Salons** — view all salons, activate/deactivate
- **Admin: Users** — view all registered users and roles

## Test credentials

| Role | Email | Password |
|---|---|---|
| Admin | admin@stylesync.com | Admin@123 |
| Salon Owner | raju@luckysalon.com | Owner@123 |
| Salon Owner | mohan@modernsalon.com | Owner@123 |

## User preferences

_Populate as you build — explicit user instructions worth remembering across sessions._

## Gotchas

- Always run `pnpm --filter @workspace/api-spec run codegen` after editing `openapi.yaml`
- Run `pnpm --filter @workspace/db run push` after schema changes, then restart api-server
- Do not run `pnpm dev` at the workspace root — use workflows or `pnpm --filter <pkg> run dev`

## Pointers

- See the `pnpm-workspace` skill for workspace structure, TypeScript setup, and package details
