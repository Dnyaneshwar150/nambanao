import { AppError, type ErrorDetail } from "./app.error.js";

export class BadGatewayError extends AppError {
  constructor(message: string, code: string, details: ErrorDetail[] = []) {
    super(502, message, code, details);
    this.name = "BadGatewayError";
    Object.setPrototypeOf(this, BadGatewayError.prototype);
  }
}
