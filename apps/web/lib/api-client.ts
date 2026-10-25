import { env } from "@repo/env/web";
import type {
  ApiErrorResponse,
  ApiSuccessResponse,
  BusinessRankingResponse,
  BusinessResponse,
  BusinessSearchResponse,
  CatalogueResponse,
  ConfirmPhotoInput,
  CreateBidInput,
  CreateBidResponse,
  CreateBusinessInput,
  DeletePhotosInput,
  ErrorDetail,
  LogoResponse,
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
  VerifyBidInput,
  VerifyBidResponse,
  VisitorCountsResponse,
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

// The Visitor Counts for the site header, refreshed at most once a minute. Null when the API or
// PostHog can't give them, so the header shows no chip rather than a wrong number.
export async function getVisitorCounts(): Promise<VisitorCountsResponse | null> {
  try {
    const res = await fetch(`${env.NEXT_PUBLIC_SERVER_URL}/stats/visitors`, {
      next: { revalidate: 60 },
    });
    if (!res.ok) return null;
    const json = (await res.json()) as ApiSuccessResponse<VisitorCountsResponse>;
    return json.data;
  } catch {
    return null;
  }
}

// Cache tag on every Ranking fetch, expired when a Business changes or a Bid is settled so no
// Ranking shows stale details or Positions.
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

// Cache tag on every Business Page fetch, expired (with RANKING_TAG) after any Owner change, so
// cached pages never point at a deleted Logo or Photo.
export const BUSINESS_TAG = "business";

// One Business for its Business Page, or null when it doesn't exist or isn't public. Cached for a
// minute like a Ranking.
export async function getBusiness(id: string): Promise<PublicBusiness | null> {
  const res = await fetch(`${env.NEXT_PUBLIC_SERVER_URL}/businesses/${encodeURIComponent(id)}`, {
    next: { revalidate: 60, tags: [BUSINESS_TAG] },
  });
  if (res.status === 404) return null;
  if (!res.ok)
    throw new Error(`GET /businesses/:id failed with status ${res.status}`);
  const json = (await res.json()) as ApiSuccessResponse<PublicBusinessResponse>;
  return json.data.business;
}

// The Owner's Businesses, newest first, each with its Position and Bid Total, or null when there
// is no valid session. On the server pass `cookie` (the incoming request's Cookie header); in the
// browser omit it and the browser's own cookie is sent.
export async function getMyBusinesses(cookie?: string): Promise<OwnedBusiness[] | null> {
  const res = await fetch(`${env.NEXT_PUBLIC_SERVER_URL}/me/businesses`, {
    headers: cookie !== undefined ? { cookie } : undefined,
    credentials: "include",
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

// Starts a Bid of `amount` paise on one of the Owner's Businesses: the Razorpay Order to open
// Checkout for. Fails with status 401 without a session, 404 when the Owner doesn't hold the
// Business and 503 while the API's Razorpay keys aren't set.
export function postBid(businessId: number, amount: number): Promise<ApiResult<CreateBidResponse>> {
  return send<CreateBidResponse>("POST", `/me/businesses/${businessId}/bids`, { amount } satisfies CreateBidInput);
}

// Server-side only (the settleBid Server Action): settles a paid Bid from what Checkout returned,
// as the Owner whose Cookie header is `cookie`. Fails with status 400 on a bad signature.
export function postVerifyBid(input: VerifyBidInput, cookie: string): Promise<ApiResult<VerifyBidResponse>> {
  return send<VerifyBidResponse>("POST", "/me/bids/verify", input, cookie);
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

// Uploads a picture the way Photos and the Logo both go: asks `path`/upload-url for a presigned
// POST, sends the file straight to storage, then POSTs the key to `path` for the API to check it.
// The caller checks the file against the shared limits first. Status 0 when storage can't be
// reached or refuses it.
async function uploadPicture<T>(path: string, file: File): Promise<ApiResult<T>> {
  const upload = await send<PhotoUploadUrlResponse>("POST", `${path}/upload-url`, {
    contentType: file.type,
    size: file.size,
  });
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

  return send<T>("POST", path, { key: upload.data.key } satisfies ConfirmPhotoInput);
}

// Adds one file to the Gallery of one of the Owner's Businesses as a Photo. Fails with status 401
// without a session, 409 when the Gallery is full, and status 0 when storage fails.
export async function uploadPhoto(businessId: number, file: File): Promise<ApiResult<Photo>> {
  const result = await uploadPicture<PhotoResponse>(`/me/businesses/${businessId}/photos`, file);
  return result.ok ? { ok: true, data: result.data.photo } : result;
}

// Makes one file the Logo of one of the Owner's Businesses, replacing any previous one; resolves
// to its URL. Fails with status 401 without a session and status 0 when storage fails.
export async function uploadLogo(businessId: number, file: File): Promise<ApiResult<string>> {
  const result = await uploadPicture<LogoResponse>(`/me/businesses/${businessId}/logo`, file);
  return result.ok ? { ok: true, data: result.data.logo.url } : result;
}

// Removes the Logo of one of the Owner's Businesses; fails with status 401 without a session.
export function deleteLogo(businessId: number): Promise<ApiResult<void>> {
  return send<void>("DELETE", `/me/businesses/${businessId}/logo`, {});
}

// Removes Photos from the Gallery of one of the Owner's Businesses; fails with status 401 without
// a session and 404 when the Owner doesn't hold it.
export function deletePhotos(businessId: number, photoIds: number[]): Promise<ApiResult<void>> {
  return send<void>("DELETE", `/me/businesses/${businessId}/photos`, {
    photoIds,
  } satisfies DeletePhotosInput);
}
