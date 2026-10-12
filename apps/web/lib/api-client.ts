import { env } from "@repo/env/web";
import type {
  ApiErrorResponse,
  ApiSuccessResponse,
  BusinessRankingResponse,
  BusinessResponse,
  CatalogueResponse,
  CreateBusinessRequest,
  ErrorDetail,
  RankedBusiness,
  SendOtpInput,
  SendOtpResponse,
  VerifyOtpInput,
  VerifyOtpResponse,
} from "@repo/shared";

export type ApiResult<T> = { ok: true; data: T } | { ok: false; message: string; details: ErrorDetail[] };

// GET /catalogue, for Server Components only. Fetched once per render (fetch memoization) and
// cached across requests for 5 minutes. Throws when the API fails: there is no fallback to the
// code lists, so a cached page keeps its last good version and a never-cached one errors.
export async function getCatalogue(): Promise<CatalogueResponse> {
  const res = await fetch(`${env.NEXT_PUBLIC_SERVER_URL}/catalogue`, { next: { revalidate: 300 } });
  if (!res.ok) throw new Error(`GET /catalogue failed with status ${res.status}`);
  const json = (await res.json()) as ApiSuccessResponse<CatalogueResponse>;
  return json.data;
}

// GET /businesses: one page of the Ranking for a City and/or Category, for Server Components
// only. Rows come back in Ranking order with global ranks, cached for a minute so a new listing
// shows up quickly.
export async function getRanking(
  city: string | undefined,
  category: string | undefined,
  page: number,
): Promise<BusinessRankingResponse> {
  const query = new URLSearchParams({ page: String(page) });
  if (city) query.set("city", city);
  if (category) query.set("category", category);
  const res = await fetch(`${env.NEXT_PUBLIC_SERVER_URL}/businesses?${query}`, { next: { revalidate: 60 } });
  if (!res.ok) throw new Error(`GET /businesses failed with status ${res.status}`);
  const json = (await res.json()) as ApiSuccessResponse<{ businesses: RankedBusiness[] }>;
  return {
    businesses: json.data.businesses,
    page: json.pagination!.page,
    pageSize: json.pagination!.pageSize,
    total: json.pagination!.total,
  };
}

// POSTs `body` as JSON to `path`. Never throws: a network failure or an error response comes
// back as { ok: false } with the API's field details, so a form can show them next to its inputs.
async function post<T>(path: string, body: unknown): Promise<ApiResult<T>> {
  try {
    const res = await fetch(`${env.NEXT_PUBLIC_SERVER_URL}${path}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
    if (res.ok) {
      const json = (await res.json()) as ApiSuccessResponse<T>;
      return { ok: true, data: json.data };
    }
    const error = (await res.json()) as ApiErrorResponse;
    return { ok: false, message: error.message, details: error.error.details };
  } catch {
    return { ok: false, message: "Couldn't reach the server. Please try again.", details: [] };
  }
}

// POST /otp/send: texts a verification code to the phone.
export function sendOtp(input: SendOtpInput): Promise<ApiResult<SendOtpResponse>> {
  return post("/otp/send", input);
}

// POST /otp/verify: exchanges the code for a single-use verification token.
export function verifyOtp(input: VerifyOtpInput): Promise<ApiResult<VerifyOtpResponse>> {
  return post("/otp/verify", input);
}

// POST /businesses: lists a Business; needs a verification token for its phone.
export function postBusiness(input: CreateBusinessRequest): Promise<ApiResult<BusinessResponse>> {
  return post<{ business: BusinessResponse }>("/businesses", input).then((result) =>
    result.ok ? { ok: true, data: result.data.business } : result,
  );
}
