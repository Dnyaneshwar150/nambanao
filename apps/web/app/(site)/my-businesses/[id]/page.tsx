import type { Metadata } from "next";
import { ArrowLeft } from "lucide-react";
import { headers } from "next/headers";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { EditBusinessForm } from "@/components/edit-business-form";
import { GalleryEditor } from "@/components/gallery-editor";
import { getMyBusiness } from "@/lib/api-client";

export const metadata: Metadata = { title: "Edit Business · Nambanao", robots: { index: false } };

type Props = { params: Promise<{ id: string }> };

// /my-businesses/:id: a plain edit page for one of the Owner's Businesses, opened from its card on
// My Businesses. Stands in for the Owner view of the Business Page until that exists. Fixed
// fields show as text; the editable ones are the form. Rendered per request with the visitor's
// cookie; without a session it redirects home with the login dialog open, and a Business the
// Owner doesn't hold is a 404.
export default async function EditBusinessPage({ params }: Props) {
  const { id } = await params;
  const cookie = (await headers()).get("cookie") ?? "";
  const business = await getMyBusiness(cookie, id);
  if (business === "unauthorized") redirect("/?login=1");
  if (business === "not-found") notFound();

  const fixed = [
    ["City", business.city.name],
    ["Category", business.category.name],
    ["Address", business.addressLine],
    ["Locality", business.locality],
    ["Pincode", business.pincode],
  ];

  return (
    <main className="mx-auto w-full max-w-2xl px-4 py-8 sm:px-6">
      <Link
        href="/my-businesses"
        className="inline-flex items-center gap-1.5 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground"
      >
        <ArrowLeft className="size-4" /> My Businesses
      </Link>
      <h1 className="mt-4 text-3xl font-bold tracking-tight">{business.name}</h1>

      <dl className="mt-6 grid gap-x-6 gap-y-3 rounded-2xl border border-border bg-card px-5 py-5 sm:grid-cols-2">
        {fixed.map(([label, value]) => (
          <div key={label} className={label === "Address" ? "sm:col-span-2" : undefined}>
            <dt className="text-xs font-medium text-muted-foreground">{label}</dt>
            <dd className="mt-0.5 text-sm">{value}</dd>
          </div>
        ))}
        <p className="text-xs text-muted-foreground sm:col-span-2">
          The name, City, Category and address are fixed once listed.
        </p>
      </dl>

      <GalleryEditor businessId={business.id} initialPhotos={business.photos} />

      <EditBusinessForm business={business} />
    </main>
  );
}
