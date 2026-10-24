"use server";

import type { VerifyBidInput, VerifyBidResponse } from "@repo/shared";
import { headers } from "next/headers";
import { postVerifyBid, type ApiResult } from "@/lib/api-client";
import { expireListingCaches } from "@/lib/listing-cache";

// Passed to payBid by the Claim rank flow, with what Razorpay Checkout returned on success: the
// API checks the signature and settles the Bid as the Owner whose cookie came with this request,
// then every cached Ranking and Business Page is expired immediately, so the Owner sees the
// Position actually reached straight away. See ADR 0003.
export async function settleBid(input: VerifyBidInput): Promise<ApiResult<VerifyBidResponse>> {
  const cookie = (await headers()).get("cookie") ?? "";
  const result = await postVerifyBid(input, cookie);
  if (result.ok) expireListingCaches();
  return result;
}
