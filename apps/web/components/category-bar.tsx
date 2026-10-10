"use client";

import type { CategorySlug } from "@repo/shared";
import { usePathname } from "next/navigation";
import { HoverIconLink } from "@/components/hover-icon-link";
import GlobeIcon from "@/components/ui/globe-icon";
import LayoutDashboardIcon from "@/components/ui/layout-dashboard-icon";
import { categoryIcon } from "@/lib/category-icons";
import { listingPath, parseListingPath } from "@/lib/listing-routes";

// The Categories shown in the bar, with short labels so the bar fits without scrolling.
// Every Category (full names) is on /categories, behind "Explore".
const BAR_CATEGORIES: { slug: CategorySlug; label: string }[] = [
  { slug: "real-estate", label: "Real Estate" },
  { slug: "hotels-accommodation", label: "Hotels" },
  { slug: "restaurants-cafes", label: "Restaurants" },
  { slug: "healthcare-clinics", label: "Healthcare" },
  { slug: "education-coaching", label: "Education" },
  { slug: "gyms-fitness", label: "Fitness" },
  { slug: "salons-beauty", label: "Salons" },
  { slug: "retail-shopping", label: "Shopping" },
];

// Narrow screens show fewer Categories (by position in BAR_CATEGORIES) rather than scrolling.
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

// The header's "Categories" nav: "All", the BAR_CATEGORIES pills, then "Explore" (/categories)
// at the right end. Pills keep the current City: on /pune, "Restaurants" goes to
// /pune/restaurants-cafes and "All" back to /pune. The selected Category is the coral pill.
export function CategoryBar() {
  const pathname = usePathname();
  const { city, category } = parseListingPath(pathname);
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
        {BAR_CATEGORIES.map(({ slug, label }, i) => (
          <li key={slug} className={VISIBLE_FROM[i]}>
            <HoverIconLink Icon={categoryIcon(slug)} {...pill(slug)}>
              {label}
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
