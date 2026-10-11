"use client";

import type { CatalogueCity, CitySlug } from "@repo/shared";
import { usePathname } from "next/navigation";
import { HoverIconLink } from "@/components/hover-icon-link";
import type { AnimatedIcon } from "@/components/ui/animated-icon";
import GatewayOfIndiaIcon from "@/components/ui/gateway-of-india-icon";
import IndiaGateIcon from "@/components/ui/india-gate-icon";
import ShaniwarWadaIcon from "@/components/ui/shaniwar-wada-icon";
import VidhanaSoudhaIcon from "@/components/ui/vidhana-soudha-icon";
import { listingPath, parseListingPath } from "@/lib/listing-routes";

// Each City's landmark icon.
const CITY_ICONS: Record<CitySlug, AnimatedIcon> = {
  mumbai: GatewayOfIndiaIcon,
  pune: ShaniwarWadaIcon,
  delhi: IndiaGateIcon,
  bengaluru: VidhanaSoudhaIcon,
};

// The header's "Cities" nav: one link per active City showing its landmark icon and name (name
// visually hidden on narrow screens). Links keep the current Category where that City has it:
// on /restaurants-cafes, "Pune" goes to /pune/restaurants-cafes, or to /pune if Pune doesn't.
// The City in the current path is marked current.
export function CityNav({ cities }: { cities: CatalogueCity[] }) {
  const { city: currentCity, category } = parseListingPath(usePathname());

  return (
    <nav aria-label="Cities">
      <ul className="flex items-center gap-1 md:gap-3 lg:gap-5">
        {cities.map(({ slug, name, categories }) => {
          const current = slug === currentCity;
          const keptCategory = category && categories.includes(category) ? category : null;
          return (
            <li key={slug}>
              <HoverIconLink
                href={listingPath(slug, keptCategory)}
                Icon={CITY_ICONS[slug]}
                iconSize={22}
                aria-current={current ? "page" : undefined}
                className="flex items-center gap-2 rounded-full px-2.5 py-1.5 text-base font-medium text-muted-foreground transition-colors outline-none hover:bg-accent hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring/50 aria-[current=page]:text-primary"
              >
                <span className="sr-only md:not-sr-only">{name}</span>
              </HoverIconLink>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
