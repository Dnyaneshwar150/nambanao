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

type Props = { params: Promise<{ slug: string }> };

// What /{slug} shows: an active City (/pune) or a visible Category across all Cities
// (/restaurants-cafes). Undefined for anything else, which is a 404.
async function pageFor(params: Props["params"]) {
  const { slug } = await params;
  const catalogue = await getCatalogue();
  const city = findCity(catalogue, slug);
  if (city) return { catalogue, city, category: undefined, heading: `Top businesses in ${city.name}` };
  const category = findCategory(catalogue, slug);
  if (category) return { catalogue, city: undefined, category, heading: `Top ${category.name} across all cities` };
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const page = await pageFor(params);
  return page ? { title: `${page.heading} · Nambanao` } : {};
}

// /{city} or /{category} (?page=N): the claim bar ("Claim a rank", asking the missing Category or
// City), then one page of the list for that City or Category, ordered by Bid Total. A Category
// page spans Cities, so each row names its City.
// A malformed or past-the-end page number is a 404.
export default async function CityOrCategoryPage({
  params,
  searchParams,
}: Props & { searchParams: Promise<{ page?: string | string[] }> }) {
  const page = await pageFor(params);
  const rankPage = rankingPage((await searchParams).page);
  if (!page || !rankPage) notFound();

  const ranking = await getRanking(page.city?.slug, page.category?.slug, rankPage);
  if (rankPage > 1 && ranking.businesses.length === 0) notFound();

  return (
    <main className="mx-auto w-full max-w-310 px-4 py-8 sm:px-6">
      <h1 className="text-2xl font-semibold tracking-tight">{page.heading}</h1>
      <ClaimBar catalogue={page.catalogue} city={page.city?.slug} category={page.category?.slug} />
      <BusinessRanking
        ranking={ranking}
        path={listingPath(page.city?.slug ?? null, page.category?.slug ?? null)}
        showCity={!page.city}
      />
    </main>
  );
}
