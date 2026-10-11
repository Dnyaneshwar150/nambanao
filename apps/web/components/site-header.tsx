import Link from "next/link";
import { CategoryBar } from "@/components/category-bar";
import { HeaderTopRow } from "@/components/header-top-row";
import { VisitorChip } from "@/components/visitor-chip";
import { getCatalogue } from "@/lib/api-client";

// The site-wide header, rendered once from the root layout: brand, visitor chip, City links,
// search button and theme toggle on the first row (plus the search row when open); the
// Category pill bar below. Both navs list only what the catalogue has switched on.
export async function SiteHeader() {
  const catalogue = await getCatalogue();

  return (
    <header className="bg-background text-foreground">
      <div className="mx-auto flex w-full max-w-310 flex-col gap-5 px-4 pt-6 pb-4 sm:px-6">
        <HeaderTopRow cities={catalogue.cities}>
          <Link
            href="/"
            className="flex shrink-0 items-center gap-2 rounded-lg outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
          >
            <span
              aria-hidden="true"
              className="flex size-8 items-center justify-center rounded-lg bg-primary text-base font-bold text-primary-foreground"
            >
              N
            </span>
            <span className="text-xl font-semibold tracking-tight">Nambanao</span>
          </Link>
          <VisitorChip />
        </HeaderTopRow>
        <CategoryBar catalogue={catalogue} />
      </div>
    </header>
  );
}
