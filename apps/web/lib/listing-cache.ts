import { updateTag } from "next/cache";
import { BUSINESS_TAG, RANKING_TAG } from "@/lib/api-client";

// Called from a Server Action after a Business or its Bid Total changes: expires every cached
// Ranking and Business Page immediately (updateTag), so the Owner's next render waits for fresh
// data instead of showing stale details, a deleted Logo or Photo, or an old Position.
export function expireListingCaches(): void {
  updateTag(RANKING_TAG);
  updateTag(BUSINESS_TAG);
}
