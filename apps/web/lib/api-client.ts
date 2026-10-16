import { env } from "@repo/env/web";
import type {
  ApiErrorResponse,
  ApiSuccessResponse,
  BusinessRankingResponse,
  BusinessResponse,
  CatalogueResponse,
  CreateBusinessInput,
  BusinessSummary,
  ErrorDetail,
  MyBusinessesResponse,
  OwnerCheckResponse,
  RankedBusiness,
} from "@repo/shared";

// `status` is the HTTP status of a failed request, or 0 when the server couldn't be reached.
export type ApiResult<T> =
  | { ok: true; data: T }
  | { ok: false; status: number; message: string; details: ErrorDetail[] };

export async function getCatalogue(): Promise<CatalogueResponse> {
  const res = await fetch(`${env.NEXT_PUBLIC_SERVER_URL}/catalogue`, {
    next: { revalidate: 300 },
  });
  if (!res.ok)
    throw new Error(`GET /catalogue failed with status ${res.status}`);
  const json = (await res.json()) as ApiSuccessResponse<CatalogueResponse>;
  return json.data;
}

export async function getRanking(
  city: string | undefined,
  category: string | undefined,
  page: number,
): Promise<BusinessRankingResponse> {
  const query = new URLSearchParams({ page: String(page) });
  if (city) query.set("city", city);
  if (category) query.set("category", category);
  const res = await fetch(`${env.NEXT_PUBLIC_SERVER_URL}/businesses?${query}`, {
    next: { revalidate: 60 },
  });
  if (!res.ok)
    throw new Error(`GET /businesses failed with status ${res.status}`);
  const json = (await res.json()) as ApiSuccessResponse<{
    businesses: RankedBusiness[];
  }>;
  return {
    businesses: json.data.businesses,
    page: json.pagination!.page,
    pageSize: json.pagination!.pageSize,
    total: json.pagination!.total,
  };
}

export async function searchBusinesses(
  q: string,
): Promise<BusinessRankingResponse> {
  const query = new URLSearchParams({ q });
  const res = await fetch(`${env.NEXT_PUBLIC_SERVER_URL}/businesses?${query}`, {
    cache: "no-store",
  });
  if (!res.ok)
    throw new Error(`GET /businesses?q= failed with status ${res.status}`);
  const json = (await res.json()) as ApiSuccessResponse<{
    businesses: RankedBusiness[];
  }>;
  return {
    businesses: json.data.businesses,
    page: json.pagination?.page ?? 1,
    pageSize: json.pagination?.pageSize ?? json.data.businesses.length,
    total: json.pagination?.total ?? json.data.businesses.length,
  };
}

// Server-side only: the Owner's Businesses, newest first, or null when `cookie` (the incoming
// request's Cookie header) carries no valid session.
export async function getMyBusinesses(cookie: string): Promise<BusinessSummary[] | null> {
  const res = await fetch(`${env.NEXT_PUBLIC_SERVER_URL}/me/businesses`, {
    headers: { cookie },
    cache: "no-store",
  });
  if (res.status === 401) return null;
  if (!res.ok)
    throw new Error(`GET /me/businesses failed with status ${res.status}`);
  const json = (await res.json()) as ApiSuccessResponse<MyBusinessesResponse>;
  return json.data.businesses;
}

// POSTs JSON to the API with the Owner's session cookie.
async function post<T>(path: string, body: unknown): Promise<ApiResult<T>> {
  try {
    const res = await fetch(`${env.NEXT_PUBLIC_SERVER_URL}${path}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      credentials: "include",
      body: JSON.stringify(body),
    });
    if (res.ok) {
      const json = (await res.json()) as ApiSuccessResponse<T>;
      return { ok: true, data: json.data };
    }
    const error = (await res.json()) as ApiErrorResponse;
    return { ok: false, status: res.status, message: error.message, details: error.error.details };
  } catch {
    return {
      ok: false,
      status: 0,
      message: "Couldn't reach the server. Please try again.",
      details: [],
    };
  }
}

// Whether a 10-digit number is an Owner Phone holding at least one Business. Checked before
// texting a login code.
export function checkOwner(phone: string): Promise<ApiResult<OwnerCheckResponse>> {
  return post<OwnerCheckResponse>("/owners/check", { phone });
}

// Lists a Business for the logged-in Owner; fails with status 401 without a session.
export function postBusiness(
  input: CreateBusinessInput,
): Promise<ApiResult<BusinessResponse>> {
  return post<{ business: BusinessResponse }>("/businesses", input).then(
    (result) => (result.ok ? { ok: true, data: result.data.business } : result),
  );
}
