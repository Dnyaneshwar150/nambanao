# Monorepo

Turborepo + pnpm workspaces. TypeScript everywhere.

## Layout
- `apps/web` – Next.js 16 (App Router) + Tailwind v4, port 3000
- `apps/api` – Express + TypeScript, port 4000
- `packages/shared` – shared types (`@repo/shared`)
- `packages/typescript-config` – shared tsconfigs (`base`, `nextjs`, `node`)

## Commands (run from root)
- `pnpm dev` – run web and api
- `pnpm build` – build everything via Turborepo
- `pnpm typecheck` – typecheck all packages
- `pnpm --filter <name> add <pkg>` – add a dependency to one package

## Conventions
- Always ask the user before running any package install command.
- Use pnpm only; never npm or yarn.
- Shared types/code go in `packages/shared`, not duplicated across apps.
- Internal packages use the `workspace:*` protocol.
- Env vars: document them in `.env.example`; never commit `.env`.
