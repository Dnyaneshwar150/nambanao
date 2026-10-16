import type { ReactNode } from "react";

// One labelled form row with its error message underneath.
export function FormField({ label, error, children, optional }: { label: string; error?: string; children: ReactNode; optional?: boolean }) {
  return (
    <label className="flex flex-col gap-1.5">
      <span className="text-sm font-medium">
        {label}
        {optional && <span className="font-normal text-muted-foreground"> (optional)</span>}
      </span>
      {children}
      {error && <span className="text-xs text-destructive">{error}</span>}
    </label>
  );
}
