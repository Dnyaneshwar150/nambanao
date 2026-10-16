"use client";

import { Menu } from "@base-ui/react/menu";
import type { CatalogueResponse } from "@repo/shared";
import { CircleUserRound, LayoutGrid, LogOut } from "lucide-react";
import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import { ClaimBusinessDialog } from "@/components/claim-business-dialog";
import { OwnerLoginDialog } from "@/components/owner-login-dialog";
import { buttonVariants } from "@/components/ui/button";
import { authClient } from "@/lib/auth-client";

const ICON_BUTTON = buttonVariants({
  size: "icon",
  variant: "ghost",
  className: "rounded-full text-muted-foreground hover:text-foreground aria-expanded:text-foreground",
});

const MENU_ITEM =
  "flex cursor-default items-center gap-2 rounded-lg px-3 py-2 text-sm outline-none select-none data-highlighted:bg-muted";

// The header's Owner icon. Logged out, it opens the login dialog, which can hand a number with
// no Businesses on to the listing dialog. Logged in, it opens a menu with "My Businesses" and
// "Log out"; logging out ends this device's session and leaves My Businesses for the home page.
// `?login` in the URL (from My Businesses' redirect when there's no session) opens the login
// dialog (unless already logged in) and is then removed. Reads the URL, so render it inside a <Suspense>.
export function OwnerMenu({ catalogue }: { catalogue: CatalogueResponse }) {
  const { data: session, isPending } = authClient.useSession();
  const searchParams = useSearchParams();
  const pathname = usePathname();
  const router = useRouter();
  const [loginOpen, setLoginOpen] = useState(false);
  const [listOpen, setListOpen] = useState(false);
  const [listPhone, setListPhone] = useState("");
  // Bumped on every open so each dialog starts empty.
  const [dialogKey, setDialogKey] = useState(0);

  function openLogin() {
    setDialogKey((k) => k + 1);
    setLoginOpen(true);
  }

  // Waits for the session check, and skips the dialog for an Owner who is already logged in.
  useEffect(() => {
    if (isPending || !searchParams.has("login")) return;
    if (!session) openLogin();
    const rest = new URLSearchParams(searchParams);
    rest.delete("login");
    router.replace(rest.size ? `${pathname}?${rest}` : pathname, { scroll: false });
  }, [isPending, session, searchParams, pathname, router]);

  function listBusiness(phone: string) {
    setLoginOpen(false);
    setListPhone(phone);
    setDialogKey((k) => k + 1);
    setListOpen(true);
  }

  async function logOut() {
    await authClient.signOut();
    if (pathname === "/my-businesses") router.push("/");
  }

  // The dialogs stay mounted across login, since verifying inside the listing dialog logs in.
  return (
    <>
      {session ? (
        <Menu.Root>
          <Menu.Trigger aria-label="Owner menu" className={ICON_BUTTON}>
            <CircleUserRound className="size-5" strokeWidth={1.5} />
          </Menu.Trigger>
          <Menu.Portal>
            <Menu.Positioner align="end" sideOffset={8} className="z-50">
              <Menu.Popup className="min-w-48 rounded-xl border border-border bg-popover p-1 text-popover-foreground shadow-lg transition-[opacity,scale] duration-150 data-ending-style:scale-95 data-ending-style:opacity-0 data-starting-style:scale-95 data-starting-style:opacity-0">
                <Menu.LinkItem render={<Link href="/my-businesses" />} className={MENU_ITEM}>
                  <LayoutGrid className="size-4" /> My Businesses
                </Menu.LinkItem>
                <Menu.Item onClick={logOut} className={MENU_ITEM}>
                  <LogOut className="size-4" /> Log out
                </Menu.Item>
              </Menu.Popup>
            </Menu.Positioner>
          </Menu.Portal>
        </Menu.Root>
      ) : (
        <button type="button" aria-label="Log in" disabled={isPending} onClick={openLogin} className={ICON_BUTTON}>
          <CircleUserRound className="size-5" strokeWidth={1.5} />
        </button>
      )}
      <OwnerLoginDialog key={`login-${dialogKey}`} open={loginOpen} onOpenChange={setLoginOpen} onListBusiness={listBusiness} />
      <ClaimBusinessDialog
        key={`list-${dialogKey}`}
        catalogue={catalogue}
        open={listOpen}
        onOpenChange={setListOpen}
        initial={{ ownerPhone: listPhone }}
      />
    </>
  );
}
