import { env } from "@repo/env/web";
import type {
  ApiErrorResponse,
  BusinessResponse,
  CatalogueResponse,
  CreateBusinessInput,
  ErrorDetail,
} from "@repo/shared";

export type ApiResult<T> = { ok: true; data: T } | { ok: false; message: string; details: ErrorDetail[] };

// GET /catalogue, for Server Components only. Fetched once per render (fetch memoization) and
// cached across requests for 5 minutes. Throws when the API fails: there is no fallback to the
// code lists, so a cached page keeps its last good version and a never-cached one errors.
export async function getCatalogue(): Promise<CatalogueResponse> {
  const res = await fetch(`${env.NEXT_PUBLIC_SERVER_URL}/catalogue`, { next: { revalidate: 300 } });
  if (!res.ok) throw new Error(`GET /catalogue failed with status ${res.status}`);
  return (await res.json()) as CatalogueResponse;
}

// POST /businesses. Never throws: a network failure or an error response comes back as
// { ok: false } with the API's field details, so a form can show them next to its inputs.
export async function postBusiness(input: CreateBusinessInput): Promise<ApiResult<BusinessResponse>> {
  try {
    const res = await fetch(`${env.NEXT_PUBLIC_SERVER_URL}/businesses`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(input),
    });
    if (res.ok) return { ok: true, data: ((await res.json()) as { business: BusinessResponse }).business };

    const body = (await res.json()) as ApiErrorResponse;
    return { ok: false, message: body.message, details: body.error.details };
  } catch {
    return { ok: false, message: "Couldn't reach the server. Please try again.", details: [] };
  }
}
