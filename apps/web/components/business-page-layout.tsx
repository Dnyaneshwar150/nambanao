import type { PublicBusiness } from "@repo/shared";
import { Grid3x3, MapPin } from "lucide-react";
import { BusinessLogo } from "@/components/business-logo";
import { GalleryGrid } from "@/components/gallery-grid";
import { LogoEditor } from "@/components/logo-editor";

const LOGO = "size-20 rounded-full bg-primary/10 text-3xl text-primary sm:size-36 sm:text-5xl";

// The Instagram-style layout the Business Page and the Owner view share: the Logo circle beside the
// name, a stats row (Photos, the Position held, the Category), then the description and address;
// below them the two header buttons (`actions`), anything under them (`children`), and the Gallery
// grid. `editable` is the Owner view: the Logo and the Gallery become editable in place.
export function BusinessPageLayout({
  business,
  actions,
  editable = false,
  children,
}: {
  business: PublicBusiness;
  actions: React.ReactNode;
  editable?: boolean;
  children?: React.ReactNode;
}) {
  const photoCount = business.photos.length;

  return (
    <>
      <header className="grid grid-cols-[auto_minmax(0,1fr)] items-center gap-x-5 gap-y-4 sm:items-start sm:gap-x-12">
        <div className="sm:row-span-2">
          {editable ? (
            <LogoEditor businessId={business.id} name={business.name} logoUrl={business.logoUrl} className={LOGO} />
          ) : (
            <BusinessLogo name={business.name} logoUrl={business.logoUrl} className={LOGO} />
          )}
        </div>

        <div className="min-w-0">
          <h1 className="text-xl font-semibold tracking-tight break-words sm:text-2xl">{business.name}</h1>
          <ul className="mt-2 flex flex-wrap gap-x-5 gap-y-1 text-sm sm:mt-4 sm:text-base">
            <li>
              <span className="font-semibold tabular-nums">{photoCount}</span> {photoCount === 1 ? "Photo" : "Photos"}
            </li>
            {business.position !== null && (
              <li>
                <span className="font-semibold tabular-nums">#{business.position}</span> in {business.city.name}
              </li>
            )}
            <li className="font-semibold">{business.category.name}</li>
          </ul>
        </div>

        <div className="col-span-2 text-sm sm:col-span-1 sm:col-start-2">
          {business.description && <p className="whitespace-pre-line">{business.description}</p>}
          <p className="mt-2 flex items-start gap-1.5 text-muted-foreground">
            <MapPin className="mt-0.5 size-4 shrink-0" />
            <span>
              {business.addressLine}, {business.locality}, {business.city.name} {business.pincode}
            </span>
          </p>
        </div>
      </header>

      <div className="mt-6 flex gap-2 *:flex-1">{actions}</div>
      {children && <div className="mt-3 flex flex-wrap items-center gap-3">{children}</div>}

      <div className="mt-8 mb-1 flex justify-center border-t border-border">
        <span className="-mt-px inline-flex items-center gap-1.5 border-t border-foreground pt-3 pb-2 text-xs font-semibold tracking-widest uppercase">
          <Grid3x3 className="size-3.5" /> Photos
        </span>
      </div>
      <GalleryGrid
        photos={business.photos}
        businessName={business.name}
        businessId={editable ? business.id : undefined}
      />
    </>
  );
}
