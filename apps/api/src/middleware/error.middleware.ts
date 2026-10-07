import type { NextFunction, Request, Response } from "express";
import type { ApiErrorResponse } from "@repo/shared";
import { AppError } from "../errors/app.error.js";
import { ERROR_CODES } from "../errors/error.codes.js";

// Global error handler; register it last, after all routes.
export function errorHandler(err: unknown, _req: Request, res: Response, _next: NextFunction): void {
  if (err instanceof AppError) {
    const body: ApiErrorResponse = {
      success: false,
      message: err.message,
      error: { code: err.code, details: err.details },
    };
    res.status(err.statusCode).json(body);
    return;
  }

  console.error("[api] Unexpected error:", err);

  const body: ApiErrorResponse = {
    success: false,
    message: "Internal server error",
    error: { code: ERROR_CODES.INTERNAL_SERVER_ERROR, details: [] },
  };
  res.status(500).json(body);
}
