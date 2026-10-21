import type { Metadata } from "next";
import { Globe, MapPin, Phone } from "lucide-react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getBusiness } from "@/lib/api-client";
import { listingPath } from "@/lib/listing-routes";

// Nothing is built at deploy time: each page renders on first visit and is cached, refreshing
// with the Business fetch (every minute), so the build never needs the API.
export function generateStaticParams() {
  return [];
}

type Props = { params: Promise<{ id: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const business = await getBusiness((await params).id);
  if (!business) return {};
  return {
    title: `${business.name}, ${business.locality} · Nambanao`,
    description: business.description ?? `${business.category.name} in ${business.locality}, ${business.city.name}`,
  };
}

// /business/:id: a Business's Business Page, opened by clicking its card in a Ranking or Business
// Search. Its details, Gallery and contact links. A Business that doesn't exist or isn't public
// is a 404.
export default async function BusinessPage({ params }: Props) {
  const business = await getBusiness((await params).id);
  if (!business) notFound();

  const { slug: city } = business.city;
  const { slug: category } = business.category;

  return (
    <main className="mx-auto w-full max-w-3xl px-4 py-8 sm:px-6">
      <nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-1.5 text-sm text-muted-foreground">
        <Link href={listingPath(city, null)} className="hover:text-foreground">
          {business.city.name}
        </Link>
        <span aria-hidden>/</span>
        <Link href={listingPath(city, category)} className="hover:text-foreground">
          {business.category.name}
        </Link>
      </nav>

      <h1 className="mt-3 text-3xl font-bold tracking-tight">{business.name}</h1>
      <p className="mt-1 inline-flex items-center gap-1 text-sm text-muted-foreground">
        <MapPin className="size-4" />
        {business.locality}, {business.city.name}
      </p>

      {business.description && <p className="mt-4 whitespace-pre-line">{business.description}</p>}

      <div className="mt-6 flex flex-wrap gap-3">
        <a
          href={`tel:+91${business.contactPhone}`}
          className="inline-flex items-center gap-2 rounded-full bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary/90 focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none"
        >
          <Phone className="size-4" /> Call {business.contactPhone}
        </a>
        {business.website && (
          <a
            href={business.website}
            target="_blank"
            rel="noopener noreferrer nofollow"
            className="inline-flex items-center gap-2 rounded-full border border-border px-5 py-2.5 text-sm font-semibold transition-colors hover:border-primary/50 focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none"
          >
            <Globe className="size-4" /> Website
          </a>
        )}
      </div>

      {business.photos.length > 0 && (
        <section aria-label="Gallery" className="mt-8">
          <h2 className="text-lg font-semibold">Gallery</h2>
          <ul className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-3">
            {business.photos.map((photo, index) => (
              <li key={photo.id} className="aspect-square overflow-hidden rounded-xl bg-muted">
                {/* Plain <img>: Photos come from the CDN as they are, without next/image remote config. */}
                <img
                  src={photo.url}
                  alt={`${business.name} photo ${index + 1}`}
                  loading={index < 3 ? "eager" : "lazy"}
                  className="size-full object-cover"
                />
              </li>
            ))}
          </ul>
        </section>
      )}

      <section aria-label="Address" className="mt-8 rounded-2xl border border-border bg-card px-5 py-5">
        <h2 className="text-lg font-semibold">Address</h2>
        <address className="mt-2 text-sm not-italic">
          {business.addressLine}
          <br />
          {business.locality}, {business.city.name} {business.pincode}
        </address>
      </section>
    </main>
  );
}
