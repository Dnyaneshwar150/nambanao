"use server";

import type { ClaimFirstResponse } from "@repo/shared";
import { updateTag } from "next/cache";
import { headers } from "next/headers";
import { BUSINESS_TAG, postClaimFirst, RANKING_TAG, type ApiResult } from "@/lib/api-client";

// Claim #1 for one of the logged-in Owner's Businesses, then expire every cached Ranking and
// Business Page so the redirect to its Ranking shows it at #1 rather than the order from before
// the claim.
export async function claimFirst(id: number): Promise<ApiResult<ClaimFirstResponse>> {
  const cookie = (await headers()).get("cookie") ?? "";
  const result = await postClaimFirst(cookie, id);
  if (result.ok) expireBusinessPages();
  return result;
}

// Called by the Owner view after it changes a Business (fields, Logo or Photos): expires every
// cached Ranking and Business Page, so none keeps showing old details or a deleted Logo or Photo.
export async function businessChanged(): Promise<void> {
  expireBusinessPages();
}

function expireBusinessPages() {
  updateTag(RANKING_TAG);
  updateTag(BUSINESS_TAG);
}
