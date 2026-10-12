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

export type ApiResult<T> =
  | { ok: true; data: T }
  | { ok: false; message: string; details: ErrorDetail[] };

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
    return {
      ok: false,
      message: "Couldn't reach the server. Please try again.",
      details: [],
    };
  }
}

export function sendOtp(
  input: SendOtpInput,
): Promise<ApiResult<SendOtpResponse>> {
  return post("/otp/send", input);
}

export function verifyOtp(
  input: VerifyOtpInput,
): Promise<ApiResult<VerifyOtpResponse>> {
  return post("/otp/verify", input);
}

export function postBusiness(
  input: CreateBusinessRequest,
): Promise<ApiResult<BusinessResponse>> {
  return post<{ business: BusinessResponse }>("/businesses", input).then(
    (result) => (result.ok ? { ok: true, data: result.data.business } : result),
  );
}
