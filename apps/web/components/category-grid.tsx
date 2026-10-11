"use client";

import type { CatalogueCategory } from "@repo/shared";
import { HoverIconLink } from "@/components/hover-icon-link";
import { categoryIcon } from "@/lib/category-icons";
import { listingPath } from "@/lib/listing-routes";

// Each of `categories` as a card with its hover icon and full name, linking to that Category's
// page across all Cities (`/{slug}`). Used by the /categories page.
export function CategoryGrid({ categories }: { categories: CatalogueCategory[] }) {
  return (
    <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
      {categories.map(({ slug, name }) => (
        <li key={slug}>
          <HoverIconLink
            href={listingPath(null, slug)}
            Icon={categoryIcon(slug)}
            iconSize={22}
            className="flex items-center gap-3 rounded-2xl border border-border bg-card px-4 py-3.5 font-medium text-card-foreground transition-colors outline-none hover:bg-muted focus-visible:ring-3 focus-visible:ring-ring/50"
          >
            {name}
          </HoverIconLink>
        </li>
      ))}
    </ul>
  );
}
