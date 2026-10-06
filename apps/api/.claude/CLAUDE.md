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
