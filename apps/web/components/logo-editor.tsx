"use client";

import { Menu } from "@base-ui/react/menu";
import { PHOTO_CONTENT_TYPES, photoFileProblem } from "@repo/shared";
import { Camera, ImageUp, LoaderCircle, Trash2 } from "lucide-react";
import { useRouter } from "next/navigation";
import { useRef, useState } from "react";
import { businessChanged } from "@/app/(site)/my-businesses/actions";
import { BusinessLogo } from "@/components/business-logo";
import { deleteLogo, uploadLogo } from "@/lib/api-client";

const ACCEPT = Object.keys(PHOTO_CONTENT_TYPES).join(",");

const MENU_ITEM =
  "flex cursor-default items-center gap-2 rounded-lg px-3 py-2 text-sm outline-none select-none data-highlighted:bg-muted";

// The Owner view's Logo: the circle with a camera badge, opening a menu to upload (or replace) and
// remove the Logo. Uses the same file rules as a Photo, checked before uploading. Each change
// expires the cached public pages so none shows a deleted Logo. A 401 sends the Owner to log in.
export function LogoEditor({
  businessId,
  name,
  logoUrl: initialLogoUrl,
  className,
}: {
  businessId: number;
  name: string;
  logoUrl: string | null;
  className: string;
}) {
  const router = useRouter();
  const fileInput = useRef<HTMLInputElement>(null);
  const [logoUrl, setLogoUrl] = useState(initialLogoUrl);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string>();

  async function onPick(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    setError(undefined);
    const problem = photoFileProblem(file);
    if (problem) return setError(problem);

    setBusy(true);
    const result = await uploadLogo(businessId, file);
    setBusy(false);
    if (result.ok) {
      setLogoUrl(result.data);
      return businessChanged();
    }
    if (result.status === 401) return router.push("/?login=1");
    setError(result.message);
  }

  async function onRemove() {
    setError(undefined);
    setBusy(true);
    const result = await deleteLogo(businessId);
    setBusy(false);
    if (result.ok) {
      setLogoUrl(null);
      return businessChanged();
    }
    if (result.status === 401) return router.push("/?login=1");
    setError(result.message);
  }

  return (
    <div className="flex w-min flex-col items-center gap-2">
      <Menu.Root>
        <Menu.Trigger
          aria-label={logoUrl ? "Change Logo" : "Add Logo"}
          disabled={busy}
          className="relative rounded-full outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
        >
          <BusinessLogo name={name} logoUrl={logoUrl} className={className} />
          <span className="absolute right-0 bottom-0 grid size-8 place-items-center rounded-full border-2 border-background bg-primary text-primary-foreground sm:right-1 sm:bottom-1 sm:size-9">
            {busy ? <LoaderCircle className="size-4 animate-spin" /> : <Camera className="size-4" />}
          </span>
        </Menu.Trigger>
        <Menu.Portal>
          <Menu.Positioner align="start" sideOffset={8} className="z-50">
            <Menu.Popup className="min-w-48 rounded-xl border border-border bg-popover p-1 text-popover-foreground shadow-lg transition-[opacity,scale] duration-150 data-ending-style:scale-95 data-ending-style:opacity-0 data-starting-style:scale-95 data-starting-style:opacity-0">
              <Menu.Item onClick={() => fileInput.current?.click()} className={MENU_ITEM}>
                <ImageUp className="size-4" /> {logoUrl ? "Replace Logo" : "Upload Logo"}
              </Menu.Item>
              {logoUrl && (
                <Menu.Item onClick={onRemove} className={`${MENU_ITEM} text-destructive`}>
                  <Trash2 className="size-4" /> Remove Logo
                </Menu.Item>
              )}
              <Menu.Item className={`${MENU_ITEM} text-muted-foreground`}>Cancel</Menu.Item>
            </Menu.Popup>
          </Menu.Positioner>
        </Menu.Portal>
      </Menu.Root>
      <input ref={fileInput} type="file" accept={ACCEPT} onChange={onPick} className="hidden" />
      {error && (
        <p role="alert" className="w-32 text-center text-xs text-destructive sm:w-40">
          {error}
        </p>
      )}
    </div>
  );
}
