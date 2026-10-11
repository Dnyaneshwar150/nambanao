import { SiteHeader } from "@/components/site-header";

// Every public page: the site header (which reads the catalogue) above the page.
export default function SiteLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <SiteHeader />
      {children}
    </>
  );
}
