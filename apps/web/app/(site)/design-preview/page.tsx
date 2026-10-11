import { connection } from "next/server";
import { DesignPreview } from "@/components/design-preview";
import { SiteHeader } from "@/components/site-header";

// /design-preview: temporary page comparing the components in light and dark.
export default async function DesignPreviewPage() {
  // The header reads the catalogue, so render at request time to keep the API out of the build.
  await connection();

  return <DesignPreview header={<SiteHeader />} />;
}
