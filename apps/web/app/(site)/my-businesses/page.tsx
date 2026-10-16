import type { Metadata } from "next";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { Trophy } from "lucide-react";
import { ClaimFirstButton } from "@/components/claim-first-button";
import { ListBusinessButton } from "@/components/list-business-button";
import { SearchResultCard } from "@/components/search-result-card";
import { getCatalogue, getMyBusinesses } from "@/lib/api-client";

export const metadata: Metadata = { title: "My Businesses · Nambanao", robots: { index: false } };

// /my-businesses: the logged-in Owner's Businesses, newest first, as the cards visitors see, each
// with the Position it holds and, unless already #1, a "Pay and claim #1" button.
// Rendered on every request with the visitor's cookie (reading headers makes it dynamic, so it
// is never cached). Without a session it redirects home with the login dialog open.
export default async function MyBusinessesPage() {
  const cookie = (await headers()).get("cookie") ?? "";
  const [businesses, catalogue] = await Promise.all([getMyBusinesses(cookie), getCatalogue()]);
  if (!businesses) redirect("/?login=1");

  return (
    <main className="mx-auto w-full max-w-310 px-4 py-8 sm:px-6">
      <h1 className="text-3xl font-bold tracking-tight">My Businesses</h1>

      {businesses.length === 0 ? (
        <div className="mt-8 flex flex-col items-center gap-4 rounded-3xl border border-dashed border-border px-6 py-16 text-center">
          <p className="text-lg font-semibold">You haven&rsquo;t listed a Business yet</p>
          <p className="max-w-sm text-sm text-muted-foreground">
            List your Business so people in your City can find it.
          </p>
          <ListBusinessButton catalogue={catalogue} />
        </div>
      ) : (
        <ol className="mt-6 flex flex-col gap-3">
          {businesses.map((business) => (
            <SearchResultCard key={business.id} business={business} href={`/my-businesses/${business.id}`}>
              {business.position !== null && (
                <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-primary">
                  <Trophy className="size-4" />#{business.position} in {business.city.name} · {business.category.name}
                </span>
              )}
              {business.position !== 1 && <ClaimFirstButton businessId={business.id} businessName={business.name} />}
            </SearchResultCard>
          ))}
        </ol>
      )}
    </main>
  );
}
