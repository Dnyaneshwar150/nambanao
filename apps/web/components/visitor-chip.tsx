// Hardcoded until there's real analytics.
const VISITORS_TODAY = 1597;

// Outline "N visitors today" chip with a pulsing live dot, shown next to the brand in the site
// header. The dot is decorative, so the chip reads as one sentence.
export function VisitorChip() {
  return (
    <span className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-border px-2.5 py-1 text-xs text-muted-foreground">
      <span aria-hidden="true" className="relative inline-flex size-2">
        <span className="absolute inline-flex size-full animate-ping rounded-full bg-live opacity-75 motion-reduce:animate-none" />
        <span className="relative inline-flex size-2 rounded-full bg-live" />
      </span>
      <span>{`${VISITORS_TODAY.toLocaleString("en-IN")} visitors today`}</span>
    </span>
  );
}
