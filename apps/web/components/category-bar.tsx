"use client";

import type { CatalogueResponse, CategorySlug } from "@repo/shared";
import { usePathname } from "next/navigation";
import { HoverIconLink } from "@/components/hover-icon-link";
import GlobeIcon from "@/components/ui/globe-icon";
import LayoutDashboardIcon from "@/components/ui/layout-dashboard-icon";
import { categoryIcon } from "@/lib/category-icons";
import { categoriesIn, findCity } from "@/lib/catalogue";
import { listingPath, parseListingPath } from "@/lib/listing-routes";

// Short pill labels so the bar fits without scrolling; a Category without one shows its full
// name. Every Category (full names) is on /categories, behind "Explore".
const SHORT_LABELS: Partial<Record<CategorySlug, string>> = {
  "hotels-accommodation": "Hotels",
  "restaurants-cafes": "Restaurants",
  "healthcare-clinics": "Healthcare",
  "education-coaching": "Education",
  "gyms-fitness": "Fitness",
  "salons-beauty": "Salons",
  "retail-shopping": "Shopping",
  "events-venues": "Events",
  "wellness-yoga": "Wellness",
  "arts-music-hobby-classes": "Hobby Classes",
  "wedding-party-services": "Weddings",
  "childcare-daycare": "Childcare",
  "sports-activities": "Sports",
};

// One entry per pill, so the bar holds at most this many Categories; the rest are reached
// through "Explore". Narrow screens show fewer (by position in the bar) rather than scrolling.
const VISIBLE_FROM = [
  "",
  "hidden sm:block",
  "hidden md:block",
  "hidden md:block",
  "hidden lg:block",
  "hidden lg:block",
  "hidden xl:block",
  "hidden xl:block",
];

const PILL =
  "inline-flex h-9 items-center gap-1.5 rounded-full px-3.5 text-sm font-semibold whitespace-nowrap transition-colors outline-none focus-visible:ring-3 focus-visible:ring-ring/50";
const PILL_IDLE = "text-foreground hover:bg-background hover:shadow-xs";
const PILL_SELECTED = "bg-primary text-primary-foreground";
// Idle pill icons are coral in light mode and follow the text colour in dark mode.
const ICON_IDLE = "text-primary dark:text-inherit";

// The header's "Categories" nav: "All", the first 8 Categories in display order, then
// "Explore" (/categories) at the right end. On a City page the pills are that City's available
// Categories and keep the City: on /pune, "Restaurants" goes to /pune/restaurants-cafes and
// "All" back to /pune. With no City, they are the visible Categories. The selected Category
// is the coral pill.
export function CategoryBar({ catalogue }: { catalogue: CatalogueResponse }) {
  const pathname = usePathname();
  const { city, category } = parseListingPath(pathname);
  const categories = city && findCity(catalogue, city) ? categoriesIn(catalogue, city) : catalogue.categories;
  // "All" is only selected on a listing page with no Category (/ or /{city}).
  const onListing = pathname === "/" || city !== null;

  const pill = (slug: CategorySlug | null) => {
    const current = slug === null ? onListing && category === null : category === slug;
    return {
      href: listingPath(city, slug),
      "aria-current": current ? ("page" as const) : undefined,
      className: `${PILL} ${current ? PILL_SELECTED : PILL_IDLE}`,
      iconClassName: current ? "" : ICON_IDLE,
    };
  };

  return (
    <nav aria-label="Categories" className="rounded-full bg-muted p-1.5">
      <ul className="flex items-center gap-1 lg:gap-2">
        <li>
          <HoverIconLink Icon={LayoutDashboardIcon} {...pill(null)}>
            All
          </HoverIconLink>
        </li>
        {categories.slice(0, VISIBLE_FROM.length).map(({ slug, name }, i) => (
          <li key={slug} className={VISIBLE_FROM[i]}>
            <HoverIconLink Icon={categoryIcon(slug)} {...pill(slug)}>
              {SHORT_LABELS[slug] ?? name}
            </HoverIconLink>
          </li>
        ))}
        <li className="ml-auto">
          <HoverIconLink
            Icon={GlobeIcon}
            href="/categories"
            aria-current={pathname === "/categories" ? "page" : undefined}
            className={`${PILL} text-primary hover:bg-background hover:shadow-xs`}
          >
            Explore
          </HoverIconLink>
        </li>
      </ul>
    </nav>
  );
}
