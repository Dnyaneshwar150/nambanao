# CLAUDE.md — apps/web

Guidance for Claude Code when working in this package. See the root
[CLAUDE.md](../../../.claude/CLAUDE.md) for monorepo-wide conventions.

## Stack

Next.js 16 (App Router) + React 19 + Tailwind CSS v4 via `@tailwindcss/postcss`. Extends
`@repo/typescript-config/nextjs.json`. `@/*` resolves to the app root (`./*`) — there is no `src/`
directory, so pages live in `app/` at the top level.

## Commands

```bash
pnpm --filter web dev        # http://localhost:3000
pnpm --filter web build
pnpm --filter web typecheck
```

## Notes

- Reaches the API through `NEXT_PUBLIC_SERVER_URL` (default `http://localhost:8080`). Read env vars
  through `env` from `@repo/env/web`, not `process.env`, so a missing or malformed value fails
  at startup. Add any new client var to `packages/env/src/web.ts` and `.env.example`.
- Consumes shared types/code from `@repo/shared`, listed in `transpilePackages` in
  [next.config.ts](../next.config.ts). `@repo/shared` points at TypeScript source, so edits are
  picked up without a build step. Any new workspace package imported here must be added to
  `transpilePackages` too.
- `.env.local` holds local values and is never read or committed; use `.env.example` as the
  reference.
- This is Next.js 16, which has breaking changes from older versions. Before writing Next-specific
  code, read the relevant guide in `node_modules/next/dist/docs/` (resolve it from this package; it
  may not be visible from the repo root) and heed deprecation notices.
- Claude guidance for this package lives only in this `.claude/` folder. `agentRules: false` in
  [next.config.ts](../next.config.ts) stops `next dev` from generating a second `CLAUDE.md` and
  an `AGENTS.md` in `apps/web/`. Don't re-add them.

## Conventions

- Server Components by default; add `"use client"` only to the smallest component that needs
  state, effects or browser APIs.
- Styling is Tailwind utility classes. The only global CSS is `@import "tailwindcss"` in
  [app/globals.css](../app/globals.css); put design tokens in an `@theme` block there rather than
  hard-coding raw values in components.
- Types shared with the API (response shapes, request payloads, validation rules) come from
  `@repo/shared`. Don't redeclare them in this app.
- Ask the user before installing any package.

## Naming conventions

- `page.tsx`, `layout.tsx` and the other special files in `app/` use Next.js's fixed names. Route
  segments and `(group)` folders are `kebab-case`.
- Component files are `kebab-case` and named for what they do (`business-card.tsx`,
  `city-picker.tsx`). Each file exports a single `PascalCase` component matching its purpose
  (`business-card.tsx` exports `BusinessCard`).
- Utility modules in `lib/` are `kebab-case` and named for what they wrap, not what they export
  (`api-client.ts`).

## Data fetching

- The Express API is the source of truth for listings and city rankings. The web app must not
  recompute rank order; it renders the order the API returns, with the top-ranked business first.
- Fetch listing and ranking data in Server Components where possible, so the page arrives
  rendered and is crawlable. City pages are public-facing and depend on SEO.
- Keep the city as part of the route (for example `app/[city]/...`) so each city's results have
  their own URL.
- Which Cities and Categories the site shows comes from `GET /catalogue` via `getCatalogue()` in
  [lib/api-client.ts](../lib/api-client.ts) (cached 5 minutes), never from `CITIES`/`CATEGORIES`
  in `@repo/shared`, which are only the universe of what can exist (icons, labels, typed slugs).
- The build must not need the API. Public pages live in the `app/(site)` route group, whose
  layout renders the catalogue-reading header. Dynamic routes return `[]` from
  `generateStaticParams` (rendered on first visit, then cached); static pages there call
  `await connection()` so they render at request time. The 404 page sits outside the group.
