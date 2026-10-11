import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ClaimBar } from "@/components/claim-bar";
import { getCatalogue } from "@/lib/api-client";
import { findCategory, findCity } from "@/lib/catalogue";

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

// /{city}/{category}, e.g. /pune/restaurants-cafes: the claim bar, then (later) the Ranking.
export default async function CityCategoryPage({ params }: Props) {
  const page = await pageFor(params);
  if (!page) notFound();

  return (
    <main className="mx-auto w-full max-w-310 px-4 py-8 sm:px-6">
      <h1 className="text-2xl font-semibold tracking-tight">{page.heading}</h1>
      <ClaimBar catalogue={page.catalogue} city={page.city.slug} category={page.category.slug} />
    </main>
  );
}
