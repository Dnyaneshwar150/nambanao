# Design Guide (apps/web)

Design rules for the web app. Update the tokens below as the brand is decided.

## Principles
- Clean and minimal: lots of whitespace, few colors, clear hierarchy.
- Mobile-first: design for small screens, then scale up with `sm:`, `md:`, `lg:`.
- Accessible by default: semantic HTML, visible focus states, WCAG AA contrast.
- Consistent: use the tokens below instead of one-off values.

## Colors
Define as CSS variables in `app/globals.css` using Tailwind v4 `@theme`.

| Token | Value | Use |
| --- | --- | --- |
| `--color-background` | `#ffffff` | Page background |
| `--color-foreground` | `#111827` | Body text |
| `--color-primary` | `#2563eb` | Buttons, links, key actions |
| `--color-primary-foreground` | `#ffffff` | Text on primary |
| `--color-muted` | `#f3f4f6` | Cards, subtle sections |
| `--color-muted-foreground` | `#6b7280` | Secondary text |
| `--color-border` | `#e5e7eb` | Dividers, input borders |
| `--color-danger` | `#dc2626` | Errors, destructive actions |
| `--color-success` | `#16a34a` | Success states |

Dark mode: support via `prefers-color-scheme`, swapping the same tokens. Do not hardcode hex values in components.

## Typography
- Font: system sans stack (swap for `next/font` when a brand font is chosen).
- Scale: `text-sm` (14), `text-base` (16), `text-lg` (18), `text-2xl`, `text-4xl` for headings.
- Weights: 400 body, 500 labels, 600-700 headings.
- Body line height `leading-relaxed`; headings `tracking-tight`.

## Spacing and layout
- Use Tailwind's 4px scale; prefer `4, 6, 8, 12, 16, 24` between elements and sections.
- Content container: `mx-auto w-full max-w-6xl px-4 sm:px-6`.
- Use flex/grid for layout; avoid fixed pixel widths.

## Shape and elevation
- Radius: `rounded-md` for inputs and buttons, `rounded-xl` for cards.
- Borders over shadows; use `shadow-sm` only for floating elements (menus, modals).

## Components
- **Button**: variants `primary`, `secondary`, `ghost`, `danger`; sizes `sm`, `md`, `lg`. Height 36/40/44px. Disabled state at 50% opacity.
- **Input**: full width, `border`, `rounded-md`, `px-3 py-2`, visible `focus-visible` ring in primary.
- **Card**: `rounded-xl border bg-background p-6`.
- Put reusable components in `components/`; page-specific ones next to the page.

## Interaction
- Every interactive element needs hover, focus-visible, and disabled styles.
- Transitions: `transition-colors duration-150`; avoid heavy animation.
- Respect `prefers-reduced-motion`.

## Accessibility checklist
- Text contrast at least 4.5:1 (3:1 for large text).
- Images have `alt`; icon-only buttons have `aria-label`.
- Forms: every input has a `<label>`; errors are announced and linked with `aria-describedby`.
- Full keyboard navigation; never remove focus outlines without a replacement.
