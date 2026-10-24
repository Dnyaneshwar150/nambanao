"use server";

import { expireListingCaches } from "@/lib/listing-cache";

// Called by the Owner view after it changes a Business (fields, Logo or Photos): expires every
// cached Ranking and Business Page, so none keeps showing old details or a deleted Logo or Photo.
export async function businessChanged(): Promise<void> {
  expireListingCaches();
}
