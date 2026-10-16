"use client";

import type { CatalogueResponse } from "@repo/shared";
import { Plus } from "lucide-react";
import { useState } from "react";
import { ClaimBusinessDialog } from "@/components/claim-business-dialog";
import { PRIMARY_BUTTON } from "@/lib/form-styles";

// "List your business" button in My Businesses' empty state, opening an empty listing dialog.
export function ListBusinessButton({ catalogue }: { catalogue: CatalogueResponse }) {
  const [open, setOpen] = useState(false);
  // Bumped on every open so the dialog starts empty each time.
  const [dialogKey, setDialogKey] = useState(0);

  return (
    <>
      <button
        type="button"
        onClick={() => {
          setDialogKey((k) => k + 1);
          setOpen(true);
        }}
        className={`inline-flex items-center gap-2 ${PRIMARY_BUTTON}`}
      >
        <Plus className="size-4" /> List your business
      </button>
      <ClaimBusinessDialog key={dialogKey} catalogue={catalogue} open={open} onOpenChange={setOpen} initial={{}} />
    </>
  );
}
