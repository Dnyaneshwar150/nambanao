import { AppError, type ErrorDetail } from "./app.error.js";

export class ForbiddenError extends AppError {
  constructor(message: string, code: string, details: ErrorDetail[] = []) {
    super(403, message, code, details);
    this.name = "ForbiddenError";
    Object.setPrototypeOf(this, ForbiddenError.prototype);
  }
}
