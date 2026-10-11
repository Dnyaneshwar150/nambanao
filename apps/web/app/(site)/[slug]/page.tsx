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

type Props = { params: Promise<{ slug: string }> };

// What /{slug} shows: an active City (/pune) or a visible Category across all Cities
// (/restaurants-cafes). Undefined for anything else, which is a 404.
async function pageFor(params: Props["params"]) {
  const { slug } = await params;
  const catalogue = await getCatalogue();
  const city = findCity(catalogue, slug);
  if (city) return { catalogue, city, heading: `Top businesses in ${city.name}` };
  const category = findCategory(catalogue, slug);
  if (category) return { catalogue, city: undefined, heading: `Top ${category.name} across all cities` };
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const page = await pageFor(params);
  return page ? { title: `${page.heading} · Nambanao` } : {};
}

// /{city} or /{category}. A City page also shows the claim bar; listings come later.
export default async function CityOrCategoryPage({ params }: Props) {
  const page = await pageFor(params);
  if (!page) notFound();

  return (
    <main className="mx-auto w-full max-w-310 px-4 py-8 sm:px-6">
      <h1 className="text-2xl font-semibold tracking-tight">{page.heading}</h1>
      {page.city && <ClaimBar catalogue={page.catalogue} city={page.city.slug} />}
    </main>
  );
}
