"use client";

import { Dialog } from "@base-ui/react/dialog";
import type { MyBusiness } from "@repo/shared";
import { Lock, X } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { businessChanged } from "@/app/(site)/my-businesses/actions";
import { EditBusinessForm } from "@/components/edit-business-form";

// "Edit Business" in the Owner view, like Instagram's "Edit profile": a dialog with the fixed
// fields read-only and the form for the editable ones. Saving closes it, expires the cached public
// pages and refreshes this one so the header shows the new values. `className` styles the trigger.
export function EditBusinessDialog({ business, className }: { business: MyBusiness; className: string }) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  // Bumped on every open so the form starts from the saved values.
  const [formKey, setFormKey] = useState(0);

  const fixed = [
    ["Name", business.name],
    ["City", business.city.name],
    ["Category", business.category.name],
    ["Address", `${business.addressLine}, ${business.locality} ${business.pincode}`],
  ];

  function onOpenChange(next: boolean) {
    if (next) setFormKey((k) => k + 1);
    setOpen(next);
  }

  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange}>
      <Dialog.Trigger className={className}>Edit Business</Dialog.Trigger>
      <Dialog.Portal>
        <Dialog.Backdrop className="fixed inset-0 z-50 bg-foreground/20 backdrop-blur-md transition-opacity duration-200 data-ending-style:opacity-0 data-starting-style:opacity-0" />
        <Dialog.Popup className="fixed top-1/2 left-1/2 z-50 flex max-h-[calc(100dvh-2rem)] w-[calc(100vw-2rem)] max-w-lg -translate-x-1/2 -translate-y-1/2 flex-col overflow-hidden rounded-3xl border border-border bg-popover text-popover-foreground shadow-2xl transition-all duration-200 data-ending-style:scale-95 data-ending-style:opacity-0 data-starting-style:scale-95 data-starting-style:opacity-0">
          <div className="flex items-start justify-between gap-4 border-b border-border px-6 pt-6 pb-4">
            <Dialog.Title className="text-xl font-semibold tracking-tight">Edit Business</Dialog.Title>
            <Dialog.Close
              aria-label="Close"
              className="grid size-8 shrink-0 place-items-center rounded-full text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
            >
              <X className="size-4" />
            </Dialog.Close>
          </div>
          <div className="overflow-y-auto px-6 py-5">
            <dl className="grid gap-x-6 gap-y-3 rounded-2xl bg-muted/60 px-4 py-4 sm:grid-cols-2">
              {fixed.map(([label, value]) => (
                <div key={label} className={label === "Address" ? "sm:col-span-2" : undefined}>
                  <dt className="text-xs font-medium text-muted-foreground">{label}</dt>
                  <dd className="mt-0.5 text-sm">{value}</dd>
                </div>
              ))}
              <p className="inline-flex items-center gap-1.5 text-xs text-muted-foreground sm:col-span-2">
                <Lock className="size-3.5" /> The name, City, Category and address are fixed once listed.
              </p>
            </dl>
            <div className="mt-5">
              <EditBusinessForm
                key={formKey}
                business={business}
                onSaved={async () => {
                  setOpen(false);
                  await businessChanged();
                  router.refresh();
                }}
              />
            </div>
          </div>
        </Dialog.Popup>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
