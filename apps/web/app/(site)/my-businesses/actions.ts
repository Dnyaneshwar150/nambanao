"use server";

import { updateTag } from "next/cache";
import { BUSINESS_TAG, RANKING_TAG } from "@/lib/api-client";

// Called by the Owner view after it changes a Business (fields, Logo or Photos): expires every
// cached Ranking and Business Page, so none keeps showing old details or a deleted Logo or Photo.
export async function businessChanged(): Promise<void> {
  updateTag(RANKING_TAG);
  updateTag(BUSINESS_TAG);
}
