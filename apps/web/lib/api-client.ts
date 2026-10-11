import { env } from "@repo/env/web";
import type {
  ApiErrorResponse,
  BusinessResponse,
  CreateBusinessInput,
  ErrorDetail,
} from "@repo/shared";

export type ApiResult<T> = { ok: true; data: T } | { ok: false; message: string; details: ErrorDetail[] };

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
