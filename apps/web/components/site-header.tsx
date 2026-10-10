import Link from "next/link";
import { CategoryBar } from "@/components/category-bar";
import { CityNav } from "@/components/city-nav";
import { VisitorChip } from "@/components/visitor-chip";

// The site-wide header, rendered once from the root layout: brand, visitor chip and City
// links on the first row; the Category pill bar on the second.
export function SiteHeader() {
  return (
    <header className="bg-background text-foreground">
      <div className="mx-auto flex w-full max-w-310 flex-col gap-5 px-4 pt-6 pb-4 sm:px-6">
        <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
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
          <div className="ml-auto">
            <CityNav />
          </div>
        </div>
        <CategoryBar />
      </div>
    </header>
  );
}
