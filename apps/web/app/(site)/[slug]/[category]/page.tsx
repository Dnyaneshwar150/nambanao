import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { BusinessRanking } from "@/components/business-ranking";
import { ClaimBar } from "@/components/claim-bar";
import { getCatalogue, getRanking } from "@/lib/api-client";
import { findCategory, findCity } from "@/lib/catalogue";
import { listingPath, rankingPage } from "@/lib/listing-routes";

// Nothing is built at deploy time: each page renders on first visit and is cached, refreshing
// with the catalogue (every 5 minutes), so the build never needs the API.
export function generateStaticParams() {
  return [];
}

type Props = { params: Promise<{ slug: string; category: string }> };

// What /{city}/{category} shows, or undefined when the Category isn't available in that active
// City (including /restaurants-cafes/pune and slugs outside the code lists), which is a 404.
async function pageFor(params: Props["params"]) {
  const { slug, category: categorySlug } = await params;
  const catalogue = await getCatalogue();
  const city = findCity(catalogue, slug);
  const category = findCategory(catalogue, categorySlug);
  if (city && category && city.categories.includes(category.slug)) {
    return { catalogue, city, category, heading: `Top ${category.name} in ${city.name}` };
  }
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const page = await pageFor(params);
  return page ? { title: `${page.heading} · Nambanao` } : {};
}

// /{city}/{category} (?page=N), e.g. /pune/restaurants-cafes: the claim bar, then one page of
// the Ranking, claimable (card tooltips set the bar's amount; the last page ends with the open
// row). The claim bar always reads page 1 (the same cached fetch on page 1), so its amount
// starts above #1 and its heading can tell the Position an amount reaches. A malformed or
// past-the-end page number is a 404.
export default async function CityCategoryPage({
  params,
  searchParams,
}: Props & { searchParams: Promise<{ page?: string | string[] }> }) {
  const page = await pageFor(params);
  const rankPage = rankingPage((await searchParams).page);
  if (!page || !rankPage) notFound();

  const ranking = await getRanking(page.city.slug, page.category.slug, rankPage);
  if (rankPage > 1 && ranking.businesses.length === 0) notFound();
  const top = rankPage === 1 ? ranking : await getRanking(page.city.slug, page.category.slug, 1);

  return (
    <main className="mx-auto w-full max-w-310 px-4 py-8 sm:px-6">
      <h1 className="text-2xl font-semibold tracking-tight">{page.heading}</h1>
      <ClaimBar
        catalogue={page.catalogue}
        city={page.city.slug}
        category={page.category.slug}
        ranking={{ totals: top.businesses.map((b) => b.bidTotal), size: top.total }}
      />
      <BusinessRanking ranking={ranking} path={listingPath(page.city.slug, page.category.slug)} claimable />
    </main>
  );
}
