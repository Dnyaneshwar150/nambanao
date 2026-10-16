import type { BusinessSummary } from "@repo/shared";
import { MapPin, Phone } from "lucide-react";

export function SearchResultCard({ business }: { business: BusinessSummary }) {
  return (
    <li className='flex items-center gap-3 rounded-2xl border border-border bg-card px-4 py-4 sm:gap-4 sm:px-5'>
      <Tile name={business.name} />
      <div className='min-w-0 flex-1'>
        <h3 className='truncate font-semibold sm:text-lg'>{business.name}</h3>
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
            className='inline-flex items-center gap-1 rounded hover:text-primary focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none'
          >
            <Phone className='size-3' />
            {business.contactPhone}
          </a>
        </p>
      </div>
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
