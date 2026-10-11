import { CATEGORIES, CITIES } from "@repo/shared";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ClaimBar } from "@/components/claim-bar";
import { findCategory, findCity } from "@/lib/listing-routes";

// Only City and Category slugs exist at this level; anything else is a 404.
export const dynamicParams = false;

export function generateStaticParams() {
  return [...CITIES, ...CATEGORIES].map(({ slug }) => ({ slug }));
}

type Props = { params: Promise<{ slug: string }> };

// The heading for /{slug}: a City (/pune) or a Category across all Cities (/restaurants-cafes).
function headingFor(slug: string): string | undefined {
  const city = findCity(slug);
  if (city) return `Top businesses in ${city.name}`;
  const category = findCategory(slug);
  if (category) return `Top ${category.name} across all cities`;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const heading = headingFor((await params).slug);
  return heading ? { title: `${heading} · Nambanao` } : {};
}

// /{city} or /{category}. A City page also shows the claim bar; listings come later.
export default async function CityOrCategoryPage({ params }: Props) {
  const { slug } = await params;
  const heading = headingFor(slug);
  if (!heading) notFound();
  const city = findCity(slug);

  return (
    <main className="mx-auto w-full max-w-310 px-4 py-8 sm:px-6">
      <h1 className="text-2xl font-semibold tracking-tight">{heading}</h1>
      {city && <ClaimBar city={city.slug} />}
    </main>
  );
}
