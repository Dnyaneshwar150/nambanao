import type { VisitorCountsResponse } from "@repo/shared";
import { queryVisitorCounts } from "../lib/posthog.js";

const CACHE_MS = 60_000;

let cached: { counts: VisitorCountsResponse; at: number } | undefined;

// The Visitor Counts, from PostHog at most once a minute (per API instance). Failures aren't
// cached, so the next request tries PostHog again.
export async function countVisitors(): Promise<VisitorCountsResponse> {
  if (cached && Date.now() - cached.at < CACHE_MS) return cached.counts;
  const counts = await queryVisitorCounts();
  cached = { counts, at: Date.now() };
  return counts;
}
