import { AppError, type ErrorDetail } from "./app.error.js";

export class UnauthorizedError extends AppError {
  constructor(message: string, code: string, details: ErrorDetail[] = []) {
    super(401, message, code, details);
    this.name = "UnauthorizedError";
    Object.setPrototypeOf(this, UnauthorizedError.prototype);
  }
}
