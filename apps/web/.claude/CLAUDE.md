# Web (apps/web)

Next.js 16 App Router + React + Tailwind CSS v4.

## Commands
- `pnpm --filter web dev` – http://localhost:3000
- `pnpm --filter web build`
- `pnpm --filter web typecheck`

## Conventions
- Pages and layouts live in `app/`; Server Components by default, add `"use client"` only when needed.
- Styling with Tailwind utility classes; global import is in `app/globals.css` (`@import "tailwindcss"`).
- Import shared types from `@repo/shared` (already in `transpilePackages`).
- Call the API via `NEXT_PUBLIC_API_URL`.
- Path alias `@/*` maps to the app root.
- Ask the user before installing any package.
