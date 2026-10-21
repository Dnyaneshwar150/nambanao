// Tailwind classes shared by the Owner dialogs' inputs and buttons, and the Business Page's
// header buttons.

// The Business Page header's two buttons, in Instagram's Follow / Message spots: primary (Call,
// Edit Business) and secondary (Website, View public page).
export const PAGE_BUTTON_PRIMARY =
  "inline-flex h-10 items-center justify-center gap-2 rounded-lg bg-primary px-4 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary/85 focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none";

export const PAGE_BUTTON_SECONDARY =
  "inline-flex h-10 items-center justify-center gap-2 rounded-lg bg-muted px-4 text-sm font-semibold text-foreground transition-colors hover:bg-muted/70 focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none";

export const INPUT =
  "h-11 w-full rounded-xl border border-input bg-background px-3.5 text-sm outline-none transition-colors placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 aria-invalid:border-destructive read-only:bg-muted read-only:text-muted-foreground";

// The OTP code input, on top of INPUT.
export const CODE_INPUT = "max-w-48 text-center text-lg font-semibold tracking-[0.4em] tabular-nums";

export const PRIMARY_BUTTON =
  "h-11 rounded-full bg-primary px-6 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary/85 disabled:opacity-60";

export const DANGER_BUTTON =
  "h-11 rounded-full bg-destructive px-6 text-sm font-semibold text-primary-foreground transition-colors hover:bg-destructive/85 disabled:opacity-60";

export const GHOST_BUTTON =
  "inline-flex h-11 items-center gap-1.5 rounded-full px-4 text-sm font-semibold text-muted-foreground transition-colors hover:bg-muted hover:text-foreground";
