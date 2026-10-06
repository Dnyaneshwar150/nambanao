# Monorepo

A Turborepo monorepo with a Next.js frontend and an Express API, written in TypeScript.

## Tech stack
- [Turborepo](https://turbo.build) + [pnpm](https://pnpm.io) workspaces
- [Next.js](https://nextjs.org) 16 (App Router) + [Tailwind CSS](https://tailwindcss.com) v4
- [Express](https://expressjs.com) + TypeScript
- Shared types and tsconfigs as internal packages

## Structure
```
apps/
  web/                    Next.js app (http://localhost:3000)
  api/                    Express API (http://localhost:4000)
packages/
  shared/                 Shared types (@repo/shared)
  typescript-config/      Shared tsconfigs (base, nextjs, node)
turbo.json                Turborepo task pipeline
pnpm-workspace.yaml       Workspace definition
```

## Prerequisites
- Node.js 20 or newer
- pnpm 10 (`npm install -g pnpm`)

## Getting started
```bash
pnpm install
cp .env.example .env
pnpm dev
```

- Web: http://localhost:3000
- API: http://localhost:4000 (health check at `/health`)

## Scripts
Run from the repo root:

| Command | Description |
| --- | --- |
| `pnpm dev` | Start web and api in dev mode |
| `pnpm build` | Build all apps and packages |
| `pnpm typecheck` | Typecheck all packages |
| `pnpm lint` | Run lint tasks (none configured yet) |

Target a single package with `--filter`:
```bash
pnpm --filter web dev
pnpm --filter api build
pnpm --filter web add <package>
```

## Environment variables
Defined in `.env.example`:

| Variable | Default | Used by |
| --- | --- | --- |
| `API_PORT` | `4000` | api |
| `NEXT_PUBLIC_API_URL` | `http://localhost:4000` | web |

Never commit `.env` files.

## Shared code
Put types and utilities used by more than one app in `packages/shared` and import them as `@repo/shared`.

## Further docs
- [apps/web/DESIGN.md](apps/web/DESIGN.md) – design guidelines
- `.claude/CLAUDE.md` in the root, `apps/web` and `apps/api` – conventions for Claude Code
