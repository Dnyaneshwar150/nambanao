"use client";

import { Dialog } from "@base-ui/react/dialog";
import { Trophy, X } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { claimFirst } from "@/app/(site)/my-businesses/actions";
import { GHOST_BUTTON, PRIMARY_BUTTON } from "@/lib/form-styles";

// "Pay and claim #1" on a My Businesses card. Opens a pretend-payment confirmation (the real
// payment gateway goes here later); confirming claims #1 and redirects to the Business's Ranking.
// A 401 sends the Owner to log in again.
export function ClaimFirstButton({ businessId, businessName }: { businessId: number; businessName: string }) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string>();

  async function onConfirm() {
    setError(undefined);
    setSubmitting(true);
    const result = await claimFirst(businessId);
    if (result.ok) return router.push(`/${result.data.citySlug}/${result.data.categorySlug}`);
    setSubmitting(false);
    if (result.status === 401) return router.push("/?login=1");
    setError(result.message);
  }

  return (
    <Dialog.Root open={open} onOpenChange={(next) => !submitting && setOpen(next)}>
      <Dialog.Trigger className="relative inline-flex h-9 shrink-0 items-center gap-1.5 rounded-full bg-primary px-4 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary/85">
        <Trophy className="size-4" /> Pay and claim #1
      </Dialog.Trigger>
      <Dialog.Portal>
        <Dialog.Backdrop className="fixed inset-0 z-50 bg-foreground/20 backdrop-blur-md transition-opacity duration-200 data-ending-style:opacity-0 data-starting-style:opacity-0" />
        <Dialog.Popup className="fixed top-1/2 left-1/2 z-50 flex w-[calc(100vw-2rem)] max-w-md -translate-x-1/2 -translate-y-1/2 flex-col overflow-hidden rounded-3xl border border-border bg-popover text-popover-foreground shadow-2xl transition-all duration-200 data-ending-style:scale-95 data-ending-style:opacity-0 data-starting-style:scale-95 data-starting-style:opacity-0">
          <div className="flex items-start justify-between gap-4 border-b border-border px-6 pt-6 pb-4">
            <div>
              <Dialog.Title className="text-xl font-semibold tracking-tight">Pretend payment — claim #1?</Dialog.Title>
              <Dialog.Description className="mt-1 text-sm text-muted-foreground">
                {businessName} goes to #1 in its Ranking, and every Business there moves down one. No
                money is taken.
              </Dialog.Description>
            </div>
            <Dialog.Close
              aria-label="Close"
              className="grid size-8 shrink-0 place-items-center rounded-full text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
            >
              <X className="size-4" />
            </Dialog.Close>
          </div>
          {error && <p className="px-6 pt-4 text-sm text-destructive">{error}</p>}
          <div className="flex justify-end gap-2 px-6 py-4">
            <Dialog.Close className={GHOST_BUTTON}>Cancel</Dialog.Close>
            <button type="button" onClick={onConfirm} disabled={submitting} className={PRIMARY_BUTTON}>
              {submitting ? "Claiming…" : "Pay and claim #1"}
            </button>
          </div>
        </Dialog.Popup>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
