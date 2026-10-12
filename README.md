# fullstack-starter

A pnpm workspace: NestJS 12 API, Next.js 16 web app, and shared zod contracts.

```
apps/api         NestJS + plain pg (Postgres)
apps/web         Next.js (App Router)
apps/e2e         Playwright browser tests
packages/contracts   zod schemas + types shared by api and web
```

## Setup

```bash
mise install
pnpm install                    # also installs git hooks, builds @app/contracts
cp apps/api/.env.example apps/api/.env
cp apps/web/.env.example apps/web/.env
docker compose up -d postgres   # or podman compose up -d postgres
pnpm dev                        # api :3000, web :3001
```

Git hooks (lefthook): Prettier and ESLint on commit, Conventional Commits, unit tests on push. Skip once with `LEFTHOOK=0`.

## Scripts

| Command         | Description                                               |
| --------------- | --------------------------------------------------------- |
| `pnpm dev`      | Contracts (watch), api and web                            |
| `pnpm check`    | Build, typecheck, lint, unit tests, format (no DB needed) |
| `pnpm test`     | Unit tests                                                |
| `pnpm test:e2e` | API and browser e2e tests (needs Postgres)                |

Browser tests need `pnpm --filter @app/e2e browsers` once. Run a single package's tests with `pnpm --filter @app/api test:e2e` or `pnpm --filter @app/e2e test:e2e`.

## Containers

```bash
docker compose up -d --build   # or podman compose; postgres -> api -> web :3001 (localhost only)
```

## Database

The schema is one idempotent file, `apps/api/schema.sql`. There are no migrations yet; add a migration tool when the schema first has to change.

The Postgres container applies it on first start. Init scripts only run on a fresh volume, so after changing `schema.sql` recreate it with `compose down -v`. For any other database: `psql "$DATABASE_URL" -f apps/api/schema.sql`.

## Design notes

- **Nest owns the data.** The web app calls the API server-side only (`API_URL`), so the browser never talks to the API and no CORS is needed. `API_URL` must be set in production; locally it defaults to `http://localhost:3000`.
- **Contracts are the source of truth** for request/response shapes. They compile to `dist`, so rebuild them after editing (`pnpm test` and `pnpm check` do).
- **Logging:** the API logs structured JSON (pino) with one line per request, a generated `x-request-id` (also returned to the client) on every line of that request, and no headers or bodies. `/health` is not logged. `LOG_LEVEL` sets the level (`info` by default); in development the output is human readable.
- **API:** decorators need `tsc` emit, so it is built, not run with native TS. Relative imports use `.ts` extensions and are rewritten on build.
- **Web:** Cache Components are enabled; the notes list is request-time data inside `<Suspense>`. `src/server/*` is the data access layer and is `server-only`.
