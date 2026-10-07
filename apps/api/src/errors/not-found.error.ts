import { AppError, type ErrorDetail } from "./app.error.js";

export class NotFoundError extends AppError {
  constructor(message: string, code: string, details: ErrorDetail[] = []) {
    super(404, message, code, details);
    this.name = "NotFoundError";
    Object.setPrototypeOf(this, NotFoundError.prototype);
  }
}
