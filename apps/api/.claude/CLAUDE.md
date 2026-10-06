# API (apps/api)

Express + TypeScript service. ESM (`"type": "module"`), NodeNext resolution.

## Commands
- `pnpm --filter api dev` – tsx watch, http://localhost:4000
- `pnpm --filter api build` – tsc to `dist/`
- `pnpm --filter api typecheck`

## Conventions
- Source in `src/`, entry is `src/index.ts`.
- Relative imports must include the `.js` extension (NodeNext).
- Import shared types from `@repo/shared` (use `import type`).
- Port comes from `API_PORT` (default 4000).
- Keep routes in separate modules as the app grows (`src/routes/*`).
- Ask the user before installing any package.

## Layering
- `src/routes/` – HTTP layer: map endpoints to controllers, attach middleware.
- `src/controllers/` – parse request, call services, send response. No DB access.
- `src/middleware/` – cross-cutting request handlers (auth, errors, logging).
- `src/validators/` – zod schemas for request input.
- `src/services/` – business logic. Called by controllers, call repositories.
- `src/repositories/` – data access only (database queries). Called by services.
- Flow: route -> middleware -> controller -> service -> repository.

## File naming convention
Files are named `<feature>.<type>.ts` in lowercase, one feature per file:

| Folder | Pattern | Example |
| --- | --- | --- |
| routes | `<feature>.routes.ts` | `profile.routes.ts` |
| controllers | `<feature>.controller.ts` | `profile.controller.ts` |
| middleware | `<name>.middleware.ts` | `auth.middleware.ts` |
| validators | `<feature>.validator.ts` | `profile.validator.ts` |
| services | `<feature>.service.ts` | `profile.service.ts` |
| repositories | `<feature>.repository.ts` | `profile.repository.ts` |

- Exports: routers as `<feature>Router`, zod schemas as `<action><Feature>Schema`, middleware as `<name>Middleware`.
