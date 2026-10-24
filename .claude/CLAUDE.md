# CLAUDE.md

I am Dnyaneshwar. I love to build, and I focus on building complex things as simply as
possible — I love finding ways to reduce complexity when solving problems.

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project

Nambanao is a city-specific local business discovery and marketing app. Owners of offline
businesses — cafes, restaurants, or anything that needs marketing — list their business on the
platform. Listings are ranked per city, and the top-ranked business in a city's results shows
up first. Users browse the output for their city, so the ranking is the core of the product.

Built as a pnpm/Turborepo monorepo: the web app is Next.js + Tailwind, the API is Express on
Node with Prisma on Postgres, and shared packages carry the code and types that cross the
web/api boundary. The project is being set up for cloud deployment.

## Repository layout

- `apps/web` – Next.js (App Router) + Tailwind, port 3000
- `apps/api` – Express + TypeScript, port 8080. Source is split by layer under `src/`:
  `routes`, `controllers`, `services`, `repositories`, `validators`, `middleware`
- `packages/shared` – types/code consumed by both apps (`@repo/shared`)
- `packages/env` – typed, Zod-validated env schemas (`@repo/env/server`, `@repo/env/web`)
- `packages/typescript-config` – shared tsconfigs (`base`, `nextjs`, `node`)

## Architecture

**`packages/shared`** is the seam between the two apps. Any type or value used on both
sides — API response shapes, request payload types, validation rules/constants — belongs here,
not duplicated by hand in each app. Import it as `@repo/shared` from `apps/api` and `apps/web`.
Internal packages use the `workspace:*` protocol.

**`packages/env`** validates env vars with `@t3-oss/env-core` / `@t3-oss/env-nextjs` + Zod, one
schema per consumer (`@repo/env/server` for the API, `@repo/env/web` for the web app), so a
missing or malformed var fails at import time with a clear message instead of surfacing as
`undefined` deep in the app.

**API layering:** route → controller → service → repository. Controllers handle HTTP only,
services hold business logic, repositories are the only layer that talks to Prisma.

**Turborepo** (`turbo.json`): `build` depends on `^build`; `dev` is persistent and uncached;
`lint` and `typecheck` depend on their upstream packages' tasks. Build outputs cached:
`.next/**` (excluding `.next/cache`) and `dist/**`.

## Installed versions

Taken from the installed packages in this repo; keep this list in sync when upgrading.

| Package | Version |
| --- | --- |
| pnpm | 10.33.2 |
| turbo | 2.11.7 |
| typescript | 7.0.2 |
| next | 16.3.8 |
| react / react-dom | 19.3.0 |
| tailwindcss / @tailwindcss/postcss | 4.3.3 |
| express | 5.2.1 |
| prisma / @prisma/client | 7.10.0 |
| @prisma/adapter-pg | 7.10.0 |
| better-auth | 1.7.10 |
| pg | 8.23.1 |
| zod | 4.6.5 |
| @t3-oss/env-core / env-nextjs | 0.13.11 |
| dotenv | 18.0.5 |
| tsx | 4.23.15 |
| @aws-sdk/client-s3 / s3-presigned-post | 3.1154.0 |
| razorpay | 2.9.8 |

## Commands

Run from the repo root; Turborepo fans each task out to every package that defines it.

```bash
pnpm dev         # web + api together
pnpm build       # build everything
pnpm lint
pnpm typecheck
pnpm --filter <name> add <pkg>   # add a dependency to one package
```

Avoid starting a long-running dev server (`pnpm dev`, or a per-app `dev`) by default — assume
the user may already have one running unless the task explicitly requires starting one.

## Conventions

- **Always ask the user before running any package install command.**
- Use pnpm only; never npm or yarn.
- Shared types/code go in `packages/shared`, not duplicated across apps.
- Env vars: document them in `.env.example`; never commit `.env`.
- Typecheck (`pnpm typecheck`) before committing.

## Comments

Don't comment every line — describe concisely how a function is used above its definition, and
keep comments in sync with the code when you change it.

## Env files

**IMPORTANT: never read `.env`/`.env.local` (any app or package).** They hold real secrets
(DB URLs, auth secrets, OAuth credentials). Read `.env.example` instead for variable names and
shape.

## Agent skills

### Issue tracker

Issues live in GitHub Issues (via the `gh` CLI). See `docs/agents/issue-tracker.md`.

### Triage labels

Default vocabulary: `needs-triage`, `needs-info`, `ready-for-agent`, `ready-for-human`, `wontfix`. See `docs/agents/triage-labels.md`.

### Domain docs

Single-context: one `CONTEXT.md` and `docs/adr/` at the repo root. See `docs/agents/domain.md`.
