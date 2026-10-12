import type { Response } from "express";
import type { ApiSuccessResponse, Pagination } from "@repo/shared";

interface SendSuccessOptions<T> {
  statusCode?: number;
  message: string;
  data: T;
  pagination?: Pagination;
}

export function sendSuccess<T>(res: Response, options: SendSuccessOptions<T>): void {
  const { statusCode = 200, message, data, pagination } = options;
  const body: ApiSuccessResponse<T> = { success: true, message, data, ...(pagination && { pagination }) };
  res.status(statusCode).json(body);
}
