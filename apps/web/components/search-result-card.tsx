import type { BusinessSummary } from "@repo/shared";
import { ChevronRight, MapPin, Phone } from "lucide-react";
import Link from "next/link";

// A Business's public card. With `href` the whole card links there (the name's link is stretched
// over it, the phone link sits above): Business Search opens the Business Page, My Businesses the
// edit page. `children`
// render under the details and above the stretched link, e.g. My Businesses' Position and claim.
export function SearchResultCard({
  business,
  href,
  children,
}: {
  business: BusinessSummary;
  href?: string;
  children?: React.ReactNode;
}) {
  return (
    <li className='relative flex items-center gap-3 rounded-2xl border border-border bg-card px-4 py-4 transition-colors has-[a[data-card-link]:hover]:border-primary/50 sm:gap-4 sm:px-5'>
      <Tile name={business.name} />
      <div className='min-w-0 flex-1'>
        <h3 className='truncate font-semibold sm:text-lg'>
          {href ? (
            <Link
              href={href}
              data-card-link
              className='rounded after:absolute after:inset-0 after:rounded-2xl focus-visible:outline-none focus-visible:after:ring-3 focus-visible:after:ring-ring/50'
            >
              {business.name}
            </Link>
          ) : (
            business.name
          )}
        </h3>
        {business.description && (
          <p className='line-clamp-2 text-sm text-muted-foreground'>
            {business.description}
          </p>
        )}
        <p className='mt-1 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-muted-foreground'>
          <span className='font-medium text-foreground'>
            {business.category.name}
          </span>
          <span aria-hidden>·</span>
          <span className='inline-flex items-center gap-1'>
            <MapPin className='size-3' />
            {business.locality}, {business.city.name}
          </span>
          <span aria-hidden>·</span>
          <a
            href={`tel:+91${business.contactPhone}`}
            className='relative inline-flex items-center gap-1 rounded hover:text-primary focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none'
          >
            <Phone className='size-3' />
            {business.contactPhone}
          </a>
        </p>
        {children && <div className='relative mt-3 flex flex-wrap items-center gap-x-3 gap-y-2'>{children}</div>}
      </div>
      {href && <ChevronRight aria-hidden className='size-5 shrink-0 text-muted-foreground' />}
    </li>
  );
}

function Tile({ name }: { name: string }) {
  return (
    <span
      aria-hidden
      className='grid size-12 shrink-0 place-items-center rounded-xl bg-primary/10 text-xl font-semibold text-primary sm:size-16 sm:rounded-2xl sm:text-2xl'
    >
      {name.charAt(0).toUpperCase()}
    </span>
  );
}
