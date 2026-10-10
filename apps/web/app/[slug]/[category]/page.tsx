import { CATEGORIES, CITIES } from "@repo/shared";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { findCategory, findCity } from "@/lib/listing-routes";

// Only real City × Category pairs exist; anything else (e.g. /restaurants-cafes/pune) is a 404.
export const dynamicParams = false;

export function generateStaticParams() {
  return CITIES.flatMap((city) =>
    CATEGORIES.map((category) => ({ slug: city.slug, category: category.slug })),
  );
}

type Props = { params: Promise<{ slug: string; category: string }> };

// The heading for /{city}/{category}, or undefined when either slug isn't real.
async function headingFor(params: Props["params"]): Promise<string | undefined> {
  const { slug, category: categorySlug } = await params;
  const city = findCity(slug);
  const category = findCategory(categorySlug);
  if (city && category) return `Top ${category.name} in ${city.name}`;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const heading = await headingFor(params);
  return heading ? { title: `${heading} · Nambanao` } : {};
}

// /{city}/{category}, e.g. /pune/restaurants-cafes. Listings come later; for now the page only
// names what it shows.
export default async function CityCategoryPage({ params }: Props) {
  const heading = await headingFor(params);
  if (!heading) notFound();

  return (
    <main className="mx-auto w-full max-w-310 px-4 py-8 sm:px-6">
      <h1 className="text-2xl font-semibold tracking-tight">{heading}</h1>
    </main>
  );
}
