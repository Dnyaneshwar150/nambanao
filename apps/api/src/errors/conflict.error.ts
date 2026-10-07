import { AppError, type ErrorDetail } from "./app.error.js";

export class ConflictError extends AppError {
  constructor(message: string, code: string, details: ErrorDetail[] = []) {
    super(409, message, code, details);
    this.name = "ConflictError";
    Object.setPrototypeOf(this, ConflictError.prototype);
  }
}
