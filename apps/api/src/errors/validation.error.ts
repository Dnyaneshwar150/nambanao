import { AppError, type ErrorDetail } from "./app.error.js";

export class ValidationError extends AppError {
  constructor(message: string, code: string, details: ErrorDetail[] = []) {
    super(400, message, code, details);
    this.name = "ValidationError";
    Object.setPrototypeOf(this, ValidationError.prototype);
  }
}
