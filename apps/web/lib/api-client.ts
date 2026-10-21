import { env } from "@repo/env/web";
import type {
  ApiErrorResponse,
  ApiSuccessResponse,
  BusinessRankingResponse,
  BusinessResponse,
  BusinessSearchResponse,
  CatalogueResponse,
  ClaimFirstResponse,
  ConfirmPhotoInput,
  CreateBusinessInput,
  DeletePhotosInput,
  ErrorDetail,
  MyBusiness,
  MyBusinessesResponse,
  MyBusinessResponse,
  OwnedBusiness,
  OwnerCheckResponse,
  Photo,
  PhotoResponse,
  PhotoUploadUrlResponse,
  PublicBusiness,
  PublicBusinessResponse,
  RankedBusiness,
  UpdateBusinessInput,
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

// Cache tag on every Ranking fetch, expired after a Claim #1 so the claimer sees the new order.
export const RANKING_TAG = "ranking";

export async function getRanking(
  city: string | undefined,
  category: string | undefined,
  page: number,
): Promise<BusinessRankingResponse> {
  const query = new URLSearchParams({ page: String(page) });
  if (city) query.set("city", city);
  if (category) query.set("category", category);
  const res = await fetch(`${env.NEXT_PUBLIC_SERVER_URL}/businesses?${query}`, {
    next: { revalidate: 60, tags: [RANKING_TAG] },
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
): Promise<BusinessSearchResponse> {
  const query = new URLSearchParams({ q });
  const res = await fetch(`${env.NEXT_PUBLIC_SERVER_URL}/businesses?${query}`, {
    cache: "no-store",
  });
  if (!res.ok)
    throw new Error(`GET /businesses?q= failed with status ${res.status}`);
  const json = (await res.json()) as ApiSuccessResponse<
    Pick<BusinessSearchResponse, "businesses">
  >;
  return {
    businesses: json.data.businesses,
    page: json.pagination?.page ?? 1,
    pageSize: json.pagination?.pageSize ?? json.data.businesses.length,
    total: json.pagination?.total ?? json.data.businesses.length,
  };
}

// One Business for its Business Page, or null when it doesn't exist or isn't public. Cached for a
// minute like a Ranking, so an Owner's edits show up shortly after.
export async function getBusiness(id: string): Promise<PublicBusiness | null> {
  const res = await fetch(`${env.NEXT_PUBLIC_SERVER_URL}/businesses/${encodeURIComponent(id)}`, {
    next: { revalidate: 60 },
  });
  if (res.status === 404) return null;
  if (!res.ok)
    throw new Error(`GET /businesses/:id failed with status ${res.status}`);
  const json = (await res.json()) as ApiSuccessResponse<PublicBusinessResponse>;
  return json.data.business;
}

// Server-side only: the Owner's Businesses, newest first, each with its Position, or null when
// `cookie` (the incoming request's Cookie header) carries no valid session.
export async function getMyBusinesses(cookie: string): Promise<OwnedBusiness[] | null> {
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

// Server-side only: one of the Owner's Businesses for the edit page, "unauthorized" when `cookie`
// carries no valid session, or "not-found" when the Owner doesn't hold it.
export async function getMyBusiness(
  cookie: string,
  id: string,
): Promise<MyBusiness | "unauthorized" | "not-found"> {
  const res = await fetch(`${env.NEXT_PUBLIC_SERVER_URL}/me/businesses/${encodeURIComponent(id)}`, {
    headers: { cookie },
    cache: "no-store",
  });
  if (res.status === 401) return "unauthorized";
  if (res.status === 404) return "not-found";
  if (!res.ok)
    throw new Error(`GET /me/businesses/:id failed with status ${res.status}`);
  const json = (await res.json()) as ApiSuccessResponse<MyBusinessResponse>;
  return json.data.business;
}

// Sends JSON to the API with the Owner's session cookie: the browser's own, or on the server the
// incoming request's Cookie header passed as `cookie`.
async function send<T>(
  method: "POST" | "PATCH" | "DELETE",
  path: string,
  body: unknown,
  cookie?: string,
): Promise<ApiResult<T>> {
  try {
    const res = await fetch(`${env.NEXT_PUBLIC_SERVER_URL}${path}`, {
      method,
      headers: { "Content-Type": "application/json", ...(cookie !== undefined && { cookie }) },
      credentials: "include",
      body: JSON.stringify(body),
    });
    if (res.status === 204) return { ok: true, data: undefined as T };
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
  return send<OwnerCheckResponse>("POST", "/owners/check", { phone });
}

// Lists a Business for the logged-in Owner; fails with status 401 without a session.
export function postBusiness(
  input: CreateBusinessInput,
): Promise<ApiResult<BusinessResponse>> {
  return send<{ business: BusinessResponse }>("POST", "/businesses", input).then(
    (result) => (result.ok ? { ok: true, data: result.data.business } : result),
  );
}

// Saves the editable fields of one of the Owner's Businesses; fails with status 401 without a
// session and 404 when the Owner doesn't hold it.
export function patchMyBusiness(
  id: number,
  input: UpdateBusinessInput,
): Promise<ApiResult<MyBusiness>> {
  return send<MyBusinessResponse>("PATCH", `/me/businesses/${id}`, input).then(
    (result) => (result.ok ? { ok: true, data: result.data.business } : result),
  );
}

// Server-side only (via the claimFirst Server Action): Claim #1 for one of the Owner's
// Businesses, forwarding `cookie`. Fails with status 401 without a session and 404 when the Owner
// doesn't hold it.
export function postClaimFirst(cookie: string, id: number): Promise<ApiResult<ClaimFirstResponse>> {
  return send<ClaimFirstResponse>("POST", `/me/businesses/${id}/claim`, {}, cookie);
}

// Adds one file to the Gallery of one of the Owner's Businesses: asks the API for a presigned
// POST, sends the file straight to storage, then has the API check it and make it a Photo. The
// caller checks the file against the shared limits first. Fails with status 401 without a
// session, 409 when the Gallery is full, and status 0 when storage can't be reached or refuses it.
export async function uploadPhoto(businessId: number, file: File): Promise<ApiResult<Photo>> {
  const upload = await send<PhotoUploadUrlResponse>(
    "POST",
    `/me/businesses/${businessId}/photos/upload-url`,
    { contentType: file.type, size: file.size },
  );
  if (!upload.ok) return upload;

  const form = new FormData();
  for (const [name, value] of Object.entries(upload.data.fields)) form.append(name, value);
  form.append("file", file);
  try {
    const res = await fetch(upload.data.url, { method: "POST", body: form });
    if (!res.ok) throw new Error(`Storage refused the upload with status ${res.status}`);
  } catch {
    return { ok: false, status: 0, message: "The upload failed. Please try again.", details: [] };
  }

  const confirmed = await send<PhotoResponse>("POST", `/me/businesses/${businessId}/photos`, {
    key: upload.data.key,
  } satisfies ConfirmPhotoInput);
  return confirmed.ok ? { ok: true, data: confirmed.data.photo } : confirmed;
}

// Removes Photos from the Gallery of one of the Owner's Businesses; fails with status 401 without
// a session and 404 when the Owner doesn't hold it.
export function deletePhotos(businessId: number, photoIds: number[]): Promise<ApiResult<void>> {
  return send<void>("DELETE", `/me/businesses/${businessId}/photos`, {
    photoIds,
  } satisfies DeletePhotosInput);
}
