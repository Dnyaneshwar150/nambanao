# CLAUDE.md — apps/api

Guidance for Claude Code when working in this package. See the root
[CLAUDE.md](../../../.claude/CLAUDE.md) for monorepo-wide conventions.

## Project context

This is the Express backend for Nambanao, a city-specific business listing and marketing app.
It's an API-only Node service (no server-rendered views). It owns persistence and the business
logic for listings and per-city ranking, and exposes REST endpoints that the Next.js frontend
([apps/web](../../web/.claude/CLAUDE.md)) consumes. The API decides ranking order, so the web
app never has to recompute it.

## Architecture

Express 5 on Node, `"type": "module"`, Prisma 7 on Postgres via `@prisma/adapter-pg`. Extends
`@repo/typescript-config/node.json`; `tsc` builds `src/` to `dist/`. Relative imports need
explicit `.js` extensions (`import { profileRouter } from "./routes/profile.routes.js"`).

The entry point is split into two files on purpose:
- [app.ts](../src/app.ts) — `createApp()` builds the Express app (middleware, routers, the 404
  handler, then `errorHandler` last) and never listens, so it stays importable without opening a
  port.
- [server.ts](../src/server.ts) — reads the port (`API_PORT`, default 8080), calls `listen()`, and
  handles SIGINT/SIGTERM shutdown. This is what `dev` and `start` run.

Mount new routers in `app.ts`, before the 404 handler.

Each resource is a vertical slice, layered `routes → controller → service → repository`.
The `profile` files are the reference for a new resource:
[routes/profile.routes.ts](../src/routes/profile.routes.ts) →
[controllers/profile.controller.ts](../src/controllers/profile.controller.ts) → service →
repository, with input checked by [validators/profile.validator.ts](../src/validators/profile.validator.ts).
Routers mount under their own prefix (`/profile`).

- `routes/` — HTTP layer: map endpoints to controllers and attach middleware.
- `controllers/` — parse the request, call a service, send the response. No database access.
- `services/` — business logic. Called by controllers, call repositories.
- `repositories/` — data access only. Called by services; the only layer that touches Prisma.
- `middleware/` — cross-cutting request handlers (auth, errors, logging).
- `validators/` — Zod schemas for request input.

## Code style and naming conventions

- Keep functions small and focused on one thing. A controller calls a service, a service calls a
  repository — don't fold several responsibilities into one function because it's convenient.
- Don't create an abstraction (a helper, a wrapper, a new file) for something used once or that's
  a one-liner — inline it where it's used.
- Services and repositories export named functions, imported by name
  (`import { listByCity } from "../repositories/business.repository.js"`), never as a namespace
  (`import * as businessRepository`), so the source of a function is visible at its import.
- Files are `kebab-case`, dot-suffixed with the role the file plays, suffix always singular:

  | Folder | Pattern | Example |
  | --- | --- | --- |
  | routes | `<feature>.routes.ts` | `profile.routes.ts` |
  | controllers | `<feature>.controller.ts` | `profile.controller.ts` |
  | middleware | `<name>.middleware.ts` | `auth.middleware.ts` |
  | validators | `<feature>.validator.ts` | `profile.validator.ts` |
  | services | `<feature>.service.ts` | `profile.service.ts` |
  | repositories | `<feature>.repository.ts` | `profile.repository.ts` |

  Follow the existing `profile.*` files rather than picking a suffix by feel.
- Exports: routers as `<feature>Router`, Zod schemas as `<action><Feature>Schema`, middleware as
  `<name>Middleware`. Exported functions are `camelCase` verbs (`getUser`, not `fetchUser`),
  classes are `PascalCase`, and `as const` constant groups use `SCREAMING_SNAKE_CASE` keys.
- Types live in the file that owns the concept. A validator owns its input type
  (`z.infer` of its schema). A repository only imports types to shape its parameters — it doesn't
  declare them. If a type crosses the api/web boundary (request or response shapes), it goes in
  `@repo/shared`, not in either app. Use `import type` for type-only imports.
- Only fetch and return the fields a response needs. A repository query selects the columns its
  caller uses (Prisma `select`), not the whole row, and a controller's response is shaped for
  the client, not whatever the repository returned. Don't forward a full Prisma model.

## Error handling

One path for every error: `throw` in a service or validator → `asyncHandler` on the route catches
it → the global `errorHandler` formats the response. Controllers never build error responses by
hand.

- [errors/app.error.ts](../src/errors/app.error.ts) — `AppError(statusCode, message, code,
  details?)` base class. One file per concrete error, each pinning its status via `super()`:
  `not-found` (404), `validation` (400), `unauthorized` (401), `forbidden` (403), `conflict`
  (409), `too-many-requests` (429), `bad-gateway` (502, a third-party provider failed),
  `service-unavailable` (503, an optional integration isn't configured). The subclass signature
  is `(message, code, details?)`. There is no separate auth error; `UnauthorizedError` and
  `ForbiddenError` cover those cases.
- [errors/error.codes.ts](../src/errors/error.codes.ts) — `ERROR_CODES` constants. Add new codes
  here; don't inline string literals.
- [middleware/async.middleware.ts](../src/middleware/async.middleware.ts) — `asyncHandler` wraps
  route handlers so thrown or rejected errors reach `next()` instead of crashing the process.
- [middleware/error.middleware.ts](../src/middleware/error.middleware.ts) — `errorHandler`,
  registered last, after all routes. Known `AppError`s map to their status, code and details;
  anything else becomes a generic `500 INTERNAL_SERVER_ERROR`. Never leak an unexpected error's
  message or stack.
- `ApiErrorResponse` and `ErrorDetail` are defined in `@repo/shared`
  ([packages/shared/src/index.ts](../../../packages/shared/src/index.ts)), so the web app reads
  the same error shape the API sends: `{ success: false, message, error: { code, details } }`.
  Only `errorHandler` builds this shape.
- A failed validation throws `ValidationError` instead of the controller checking fields by hand.
  See [validators/profile.validator.ts](../src/validators/profile.validator.ts).

## Prisma

The schema will live at `prisma/schema.prisma`. The client is generated, so it is gitignored and
needs regenerating after a fresh clone or a schema change. Connection URLs are not kept in
`schema.prisma`; the running app connects with `DATABASE_URL` (Neon's pooled URL) through the
`pg` driver adapter. The Prisma CLI (`prisma.config.ts`) uses `DIRECT_URL` (the direct,
non-pooler URL) when set, because migrations can't run through the pooler.

For ranking, index the columns used to filter and sort listings per city, and have the database
return rows already sorted and limited rather than sorting in application code.

## Commands

```bash
pnpm --filter api dev         # tsx watch, http://localhost:8080
pnpm --filter api build       # tsc to dist/
pnpm --filter api typecheck
```

## Critical rules

- **Never run a database migration yourself** (`prisma migrate`, `prisma db push`, or any script
  wrapping them). Edit `schema.prisma`, then stop and ask the user to run the migration.
  Regenerating the Prisma client from the schema is safe.
- **Never read `.env`** in this package — see the root [CLAUDE.md](../../../.claude/CLAUDE.md#env-files).
  Read `.env.example` at the repo root for variable names and shape.

## Notes

- Consumes shared types and code from `@repo/shared`, which points at TypeScript source, so
  edits are picked up without a build step.
- Env vars are validated by `@repo/env/server` (`packages/env/src/server.ts`), which wraps
  `process.env` in a Zod schema and throws at import time on a missing or invalid value. Add new
  server vars there and in `.env.example`, and read them through `env`, not `process.env`.
- `.env` is loaded by `import "dotenv/config"` at the top of the env package. It must run before
  anything reads `process.env`, so keep it the first import in that file.
- Ask the user before installing any package.
