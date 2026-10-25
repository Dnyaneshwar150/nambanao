import { env } from "@repo/env/server";
import type { VisitorCountsResponse } from "@repo/shared";
import { BadGatewayError } from "../errors/bad-gateway.error.js";
import { ERROR_CODES } from "../errors/error.codes.js";
import { ServiceUnavailableError } from "../errors/service-unavailable.error.js";

// The only code that reads from PostHog. Page Views are captured by the web app's proxy, with the
// Visitor's cookie id as the distinct id.

const QUERY_TIMEOUT_MS = 5000;

// count(DISTINCT if(…, id, NULL)) skips the NULLs, so each column counts only matching Visitors.
const VISITOR_COUNTS_QUERY = `
  SELECT
    count(DISTINCT distinct_id),
    count(DISTINCT if(toDate(toTimeZone(timestamp, 'Asia/Kolkata')) = toDate(toTimeZone(now(), 'Asia/Kolkata')), distinct_id, NULL)),
    count(DISTINCT if(timestamp > now() - INTERVAL 5 MINUTE, distinct_id, NULL))
  FROM events
  WHERE event = '$pageview'
`;

// Runs the Visitor Counts query. ServiceUnavailableError while the PostHog key or project id is
// unset, BadGatewayError when PostHog refuses, times out or can't be reached.
export async function queryVisitorCounts(): Promise<VisitorCountsResponse> {
  const { POSTHOG_API_HOST: host, POSTHOG_PERSONAL_API_KEY: apiKey, POSTHOG_PROJECT_ID: projectId } = env;
  if (!apiKey || !projectId) {
    throw new ServiceUnavailableError("Visitor counts aren't set up yet", ERROR_CODES.VISITOR_COUNTS_UNAVAILABLE);
  }

  try {
    const res = await fetch(`${host}/api/projects/${projectId}/query/`, {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${apiKey}` },
      body: JSON.stringify({ query: { kind: "HogQLQuery", query: VISITOR_COUNTS_QUERY } }),
      signal: AbortSignal.timeout(QUERY_TIMEOUT_MS),
    });
    if (!res.ok) throw new Error(`PostHog query failed with status ${res.status}`);
    const { results } = (await res.json()) as { results: [[number, number, number]] };
    const [allVisitors, visitorsToday, liveVisitors] = results[0];
    return { allVisitors, visitorsToday, liveVisitors };
  } catch {
    throw new BadGatewayError("Couldn't fetch visitor counts", ERROR_CODES.VISITOR_COUNTS_FAILED);
  }
}
