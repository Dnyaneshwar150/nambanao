import { env } from "@repo/env/web";
import { getVisitorCounts } from "@/lib/api-client";

const formatCount = (n: number) => n.toLocaleString("en-IN");

// Outline Visitor Counts chip with a pulsing live dot, shown next to the brand in the site
// header: "12 live · 1,597 today · 48,210 visitors", or only the all-Visitors count on phones.
// Renders (and fetches) nothing while SHOW_VISITOR_COUNTS is off, and nothing when the counts
// can't be fetched. The dot is decorative, so the chip reads as one sentence.
export async function VisitorChip() {
  if (!env.SHOW_VISITOR_COUNTS) return null;
  const counts = await getVisitorCounts();
  if (!counts) return null;

  return (
    <span className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-border px-2.5 py-1 text-xs text-muted-foreground">
      <span aria-hidden="true" className="relative inline-flex size-2">
        <span className="absolute inline-flex size-full animate-ping rounded-full bg-live opacity-75 motion-reduce:animate-none" />
        <span className="relative inline-flex size-2 rounded-full bg-live" />
      </span>
      <span>
        <span className="hidden sm:inline">
          {`${formatCount(counts.liveVisitors)} live · ${formatCount(counts.visitorsToday)} today · `}
        </span>
        {`${formatCount(counts.allVisitors)} visitors`}
      </span>
    </span>
  );
}
