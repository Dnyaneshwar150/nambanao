import Link from "next/link";

// The 404 for unknown URLs and for any City, Category or City Category that is switched off.
// It renders without the site header: it is prerendered at build, which must not need the API.
export default function NotFound() {
  return (
    <main className="mx-auto flex w-full max-w-310 flex-1 flex-col items-start gap-4 px-4 py-16 sm:px-6">
      <Link href="/" className="flex items-center gap-2 rounded-lg outline-none focus-visible:ring-3 focus-visible:ring-ring/50">
        <span
          aria-hidden="true"
          className="flex size-8 items-center justify-center rounded-lg bg-primary text-base font-bold text-primary-foreground"
        >
          N
        </span>
        <span className="text-xl font-semibold tracking-tight">Nambanao</span>
      </Link>
      <h1 className="text-2xl font-semibold tracking-tight">Page not found</h1>
      <p className="text-muted-foreground">
        There&apos;s no ranking here.{" "}
        <Link href="/categories" className="font-medium text-primary hover:underline">
          Explore all categories
        </Link>
      </p>
    </main>
  );
}
