import { CATEGORIES, CITIES } from "@repo/shared";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ClaimBar } from "@/components/claim-bar";
import { findCategory, findCity } from "@/lib/listing-routes";

// Only real City × Category pairs exist; anything else (e.g. /restaurants-cafes/pune) is a 404.
export const dynamicParams = false;

export function generateStaticParams() {
  return CITIES.flatMap((city) =>
    CATEGORIES.map((category) => ({ slug: city.slug, category: category.slug })),
  );
}

type Props = { params: Promise<{ slug: string; category: string }> };

// The City and Category for /{city}/{category}, or undefined when either slug isn't real.
async function pageFor(params: Props["params"]) {
  const { slug, category: categorySlug } = await params;
  const city = findCity(slug);
  const category = findCategory(categorySlug);
  if (city && category) return { city, category, heading: `Top ${category.name} in ${city.name}` };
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
      <ClaimBar city={page.city.slug} category={page.category.slug} />
    </main>
  );
}
