import { AppError, type ErrorDetail } from "./app.error.js";

export class TooManyRequestsError extends AppError {
  constructor(message: string, code: string, details: ErrorDetail[] = []) {
    super(429, message, code, details);
    this.name = "TooManyRequestsError";
    Object.setPrototypeOf(this, TooManyRequestsError.prototype);
  }
}
