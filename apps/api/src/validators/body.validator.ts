import type { ErrorDetail } from "@repo/shared";
import type { z } from "zod";
import { ERROR_CODES } from "../errors/error.codes.js";
import { ValidationError } from "../errors/validation.error.js";

// Parses a request `body` with a shared schema, throwing ValidationError with one detail per issue.
// The per-resource validators call it with their schema.
export function parseBody<T>(schema: z.ZodType<T>, body: unknown): T {
  const parsed = schema.safeParse(body ?? {});
  if (parsed.success) return parsed.data;
  const details: ErrorDetail[] = parsed.error.issues.map((issue) => ({
    field: issue.path[0] === undefined ? undefined : String(issue.path[0]),
    message: issue.message,
  }));
  throw new ValidationError("Validation failed", ERROR_CODES.VALIDATION_ERROR, details);
}
