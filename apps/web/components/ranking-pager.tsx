import { ChevronLeft, ChevronRight } from "lucide-react";
import Link from "next/link";
import { rankingPageHref } from "@/lib/listing-routes";

const BUTTON =
  "inline-flex h-10 min-w-10 items-center justify-center gap-1 rounded-full px-3 text-sm font-medium transition-colors outline-none focus-visible:ring-3 focus-visible:ring-ring/50";

// Page numbers to show around `page`: always the first and last, the current one and its
// neighbours, with "…" filling the gaps (1 … 4 5 6 … 12).
function pageList(page: number, totalPages: number): (number | "…")[] {
  const pages: (number | "…")[] = [];
  for (let n = 1; n <= totalPages; n++) {
    if (n === 1 || n === totalPages || Math.abs(n - page) <= 1) pages.push(n);
    else if (pages.at(-1) !== "…") pages.push("…");
  }
  return pages;
}

// Prev / page numbers / Next links under a Ranking, as plain links so every page is crawlable.
// Phones get "Page 2 of 5" in place of the numbers. Renders nothing for a single page.
export function RankingPager({ path, page, totalPages }: { path: string; page: number; totalPages: number }) {
  if (totalPages <= 1) return null;

  const edge = (target: number, label: string, children: React.ReactNode) =>
    target < 1 || target > totalPages ? (
      <span aria-disabled className={`${BUTTON} text-muted-foreground/50`}>{children}</span>
    ) : (
      <Link href={rankingPageHref(path, target)} aria-label={label} className={`${BUTTON} hover:bg-muted`}>
        {children}
      </Link>
    );

  return (
    <nav aria-label="Ranking pages" className="mt-8 flex items-center justify-between gap-2 sm:justify-center">
      {edge(page - 1, "Previous page", <><ChevronLeft className="size-4" /> Prev</>)}

      <span className="text-sm text-muted-foreground sm:hidden">
        Page {page} of {totalPages}
      </span>
      <ol className="hidden items-center gap-1 sm:flex">
        {pageList(page, totalPages).map((n, i) =>
          n === "…" ? (
            <li key={`gap-${i}`} aria-hidden className="px-1 text-muted-foreground">…</li>
          ) : (
            <li key={n}>
              <Link
                href={rankingPageHref(path, n)}
                aria-current={n === page ? "page" : undefined}
                className={`${BUTTON} ${n === page ? "bg-primary text-primary-foreground" : "hover:bg-muted"}`}
              >
                {n}
              </Link>
            </li>
          ),
        )}
      </ol>

      {edge(page + 1, "Next page", <>Next <ChevronRight className="size-4" /></>)}
    </nav>
  );
}
