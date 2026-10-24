"use server";

import type { VerifyBidInput, VerifyBidResponse } from "@repo/shared";
import { revalidateTag } from "next/cache";
import { headers } from "next/headers";
import { BUSINESS_TAG, postVerifyBid, RANKING_TAG, type ApiResult } from "@/lib/api-client";

// Called by the Claim rank flow with what Razorpay Checkout returned on success: the API checks
// the signature and settles the Bid as the Owner whose cookie came with this request, then every
// cached Ranking and Business Page is expired (`expire: 0`, so the next render waits for fresh
// data) and the Owner sees the Position actually reached straight away. See ADR 0003.
export async function settleBid(input: VerifyBidInput): Promise<ApiResult<VerifyBidResponse>> {
  const cookie = (await headers()).get("cookie") ?? "";
  const result = await postVerifyBid(input, cookie);
  if (result.ok) {
    revalidateTag(RANKING_TAG, { expire: 0 });
    revalidateTag(BUSINESS_TAG, { expire: 0 });
  }
  return result;
}
