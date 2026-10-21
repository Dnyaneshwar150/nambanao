import type { Metadata } from "next";
import { connection } from "next/server";
import { SearchResultCard } from "@/components/search-result-card";
import { SearchBar } from "@/components/search-bar";
import { searchBusinesses } from "@/lib/api-client";
import { businessPath } from "@/lib/listing-routes";

type Props = { searchParams: Promise<{ q?: string | string[] }> };

export async function generateMetadata({ searchParams }: Props): Promise<Metadata> {
  const { q } = await searchParams;
  const term = Array.isArray(q) ? q[0] : q;
  return { title: term ? `Search: ${term} · Nambanao` : "Search · Nambanao" };
}

// /search?q=<term>: Business Search results page. Rendered at request time (not cached) so
// results reflect the current state of the database.
export default async function SearchPage({ searchParams }: Props) {
  await connection();

  const { q } = await searchParams;
  const term = (Array.isArray(q) ? q[0] : q)?.trim() ?? "";

  const { businesses } = term ? await searchBusinesses(term) : { businesses: [] };
  const count = businesses.length;

  return (
    <main className="mx-auto w-full max-w-310 px-4 py-8 sm:px-6">
      <SearchBar defaultValue={term} />

      <h1 className="mt-8 text-3xl font-bold tracking-tight">Search</h1>

      {term && (
        <p className="mt-2 text-muted-foreground">
          {count === 0 ? (
            <>No businesses found for &ldquo;{term}&rdquo;.</>
          ) : (
            <>
              <span className="font-semibold text-foreground tabular-nums">{count}</span>{" "}
              {count === 1 ? "result" : "results"} for &ldquo;{term}&rdquo;.
            </>
          )}
        </p>
      )}

      {businesses.length > 0 && (
        <ol className="mt-6 flex flex-col gap-3">
          {businesses.map((business) => (
            <SearchResultCard key={business.id} business={business} href={businessPath(business.id)} />
          ))}
        </ol>
      )}
    </main>
  );
}
