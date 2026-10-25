import { env } from "@repo/env/web";
import { NextResponse, type NextFetchEvent, type NextRequest } from "next/server";

const VISITOR_COOKIE = "nb_vid";
const VISITOR_COOKIE_MAX_AGE = 60 * 60 * 24 * 365;
const BOT_USER_AGENT = /bot|crawl|spider|slurp|facebookexternalhit|whatsapp|preview|lighthouse|headless|curl|wget|python|axios|node-fetch/i;

// Records a Page View in PostHog for every page a Visitor opens (full loads and client-side
// navigations), keyed by the anonymous `nb_vid` cookie, set here on their first request. The
// matcher keeps out prefetches, API routes, Next internals and files; bots are skipped below.
// Capture is sent after the response and does nothing while POSTHOG_KEY is unset.
export function proxy(request: NextRequest, event: NextFetchEvent) {
  const response = NextResponse.next();
  const userAgent = request.headers.get("user-agent") ?? "";
  if (!env.POSTHOG_KEY || request.method !== "GET" || !userAgent || BOT_USER_AGENT.test(userAgent)) {
    return response;
  }

  let visitorId = request.cookies.get(VISITOR_COOKIE)?.value;
  if (!visitorId) {
    visitorId = crypto.randomUUID();
    response.cookies.set(VISITOR_COOKIE, visitorId, {
      httpOnly: true,
      sameSite: "lax",
      secure: request.nextUrl.protocol === "https:",
      maxAge: VISITOR_COOKIE_MAX_AGE,
      path: "/",
    });
  }

  // Client-side navigations carry an `_rsc` cache-buster that isn't part of the page's address.
  const url = new URL(request.url);
  url.searchParams.delete("_rsc");

  event.waitUntil(
    fetch(`${env.POSTHOG_HOST}/i/v0/e/`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        api_key: env.POSTHOG_KEY,
        event: "$pageview",
        distinct_id: visitorId,
        timestamp: new Date().toISOString(),
        properties: {
          $current_url: url.href,
          $host: url.host,
          $pathname: url.pathname,
          $referrer: request.headers.get("referer") ?? "$direct",
          // The Visitor's IP is never sent, so the only IP PostHog sees is this server's: skip geo.
          $geoip_disable: true,
          // Only whether a session cookie is present: the proxy doesn't verify it or know the Owner.
          signed_in: request.cookies.getAll().some(({ name }) => name.endsWith("better-auth.session_token")),
          // Visitors are counted by distinct id alone; no PostHog person profiles are kept.
          $process_person_profile: false,
        },
      }),
    }).catch(() => {}),
  );

  return response;
}

export const config = {
  matcher: [
    {
      // Everything but API routes, Next internals and paths with a file extension.
      source: "/((?!api|_next/static|_next/image|_next/data|.*\\..*).*)",
      missing: [
        { type: "header", key: "next-router-prefetch" },
        { type: "header", key: "purpose", value: "prefetch" },
      ],
    },
  ],
};
