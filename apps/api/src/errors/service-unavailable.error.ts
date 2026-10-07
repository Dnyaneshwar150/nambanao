import { AppError, type ErrorDetail } from "./app.error.js";

export class ServiceUnavailableError extends AppError {
  constructor(message: string, code: string, details: ErrorDetail[] = []) {
    super(503, message, code, details);
    this.name = "ServiceUnavailableError";
    Object.setPrototypeOf(this, ServiceUnavailableError.prototype);
  }
}
