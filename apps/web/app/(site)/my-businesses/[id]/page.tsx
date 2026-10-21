import type { Metadata } from "next";
import { ArrowLeft, ExternalLink } from "lucide-react";
import { headers } from "next/headers";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { BusinessPageLayout } from "@/components/business-page-layout";
import { ClaimFirstButton } from "@/components/claim-first-button";
import { EditBusinessDialog } from "@/components/edit-business-dialog";
import { getMyBusiness } from "@/lib/api-client";
import { PAGE_BUTTON_PRIMARY, PAGE_BUTTON_SECONDARY } from "@/lib/form-styles";
import { businessPath } from "@/lib/listing-routes";

export const metadata: Metadata = { title: "My Business · Nambanao", robots: { index: false } };

type Props = { params: Promise<{ id: string }> };

// /my-businesses/:id: the Owner view of one of the Owner's Businesses, opened from its card on My
// Businesses. The Business Page's layout with each section editable in place: Edit Business and
// View public page as the header buttons, Claim #1 under them (unless already #1), the Logo menu
// and the editable Gallery. Rendered per request with the visitor's cookie; without a session it
// redirects home with the login dialog open, and a Business the Owner doesn't hold is a 404.
export default async function OwnerBusinessPage({ params }: Props) {
  const { id } = await params;
  const cookie = (await headers()).get("cookie") ?? "";
  const business = await getMyBusiness(cookie, id);
  if (business === "unauthorized") redirect("/?login=1");
  if (business === "not-found") notFound();

  return (
    <main className="mx-auto w-full max-w-4xl px-4 py-8 sm:px-6">
      <Link
        href="/my-businesses"
        className="mb-6 inline-flex items-center gap-1.5 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground"
      >
        <ArrowLeft className="size-4" /> My Businesses
      </Link>

      <BusinessPageLayout
        business={business}
        editable
        actions={
          <>
            <EditBusinessDialog business={business} className={PAGE_BUTTON_PRIMARY} />
            <Link href={businessPath(business.id)} className={PAGE_BUTTON_SECONDARY}>
              <ExternalLink className="size-4" /> View public page
            </Link>
          </>
        }
      >
        {business.position !== 1 && <ClaimFirstButton businessId={business.id} businessName={business.name} />}
      </BusinessPageLayout>
    </main>
  );
}
