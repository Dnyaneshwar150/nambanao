import type { Metadata } from "next";
import { Globe, Phone } from "lucide-react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { BusinessPageLayout } from "@/components/business-page-layout";
import { getBusiness } from "@/lib/api-client";
import { PAGE_BUTTON_PRIMARY, PAGE_BUTTON_SECONDARY } from "@/lib/form-styles";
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
// Search. For visitors only, never editable (the Owner edits from My Businesses), so it reads no
// session and stays cached. Call and Website are the header buttons. A Business that doesn't
// exist or isn't public is a 404.
export default async function BusinessPage({ params }: Props) {
  const business = await getBusiness((await params).id);
  if (!business) notFound();

  const { slug: city } = business.city;
  const { slug: category } = business.category;

  return (
    <main className="mx-auto w-full max-w-4xl px-4 py-8 sm:px-6">
      <nav aria-label="Breadcrumb" className="mb-6 flex flex-wrap items-center gap-1.5 text-sm text-muted-foreground">
        <Link href={listingPath(city, null)} className="hover:text-foreground">
          {business.city.name}
        </Link>
        <span aria-hidden>/</span>
        <Link href={listingPath(city, category)} className="hover:text-foreground">
          {business.category.name}
        </Link>
      </nav>

      <BusinessPageLayout
        business={business}
        actions={
          <>
            <a href={`tel:+91${business.contactPhone}`} className={PAGE_BUTTON_PRIMARY}>
              <Phone className="size-4" /> Call
            </a>
            {business.website && (
              <a href={business.website} target="_blank" rel="noopener noreferrer nofollow" className={PAGE_BUTTON_SECONDARY}>
                <Globe className="size-4" /> Website
              </a>
            )}
          </>
        }
      />
    </main>
  );
}
