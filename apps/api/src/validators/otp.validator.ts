import type { ErrorDetail, SendOtpInput, VerifyOtpInput } from "@repo/shared";
import { OTP_LENGTH, OTP_PURPOSES } from "@repo/shared";
import { ERROR_CODES } from "../errors/error.codes.js";
import { ValidationError } from "../errors/validation.error.js";

const INDIAN_PHONE_RE = /^[6-9]\d{9}$/;
const OTP_CODE_RE = new RegExp(`^\\d{${OTP_LENGTH}}$`);

// Validates POST /otp/send body.
export function validateSendOtp(body: unknown): SendOtpInput {
  const { phone, purpose } = (body ?? {}) as Record<string, unknown>;
  const details: ErrorDetail[] = [];

  if (typeof phone !== "string" || !INDIAN_PHONE_RE.test(phone.trim())) {
    details.push({ field: "phone", message: "Enter a valid 10-digit Indian mobile number without +91" });
  }

  if (typeof purpose !== "string" || !(OTP_PURPOSES as readonly string[]).includes(purpose)) {
    details.push({ field: "purpose", message: `purpose must be one of: ${OTP_PURPOSES.join(", ")}` });
  }

  if (details.length > 0) {
    throw new ValidationError("Invalid OTP request", ERROR_CODES.VALIDATION_ERROR, details);
  }

  return { phone: (phone as string).trim(), purpose: purpose as SendOtpInput["purpose"] };
}

// Validates POST /otp/verify body.
export function validateVerifyOtp(body: unknown): VerifyOtpInput {
  const { phone, purpose, code } = (body ?? {}) as Record<string, unknown>;
  const details: ErrorDetail[] = [];

  if (typeof phone !== "string" || !INDIAN_PHONE_RE.test(phone.trim())) {
    details.push({ field: "phone", message: "Enter a valid 10-digit Indian mobile number without +91" });
  }

  if (typeof purpose !== "string" || !(OTP_PURPOSES as readonly string[]).includes(purpose)) {
    details.push({ field: "purpose", message: `purpose must be one of: ${OTP_PURPOSES.join(", ")}` });
  }

  if (typeof code !== "string" || !OTP_CODE_RE.test(code.trim())) {
    details.push({ field: "code", message: `Enter the ${OTP_LENGTH}-digit code` });
  }

  if (details.length > 0) {
    throw new ValidationError("Invalid OTP", ERROR_CODES.VALIDATION_ERROR, details);
  }

  return {
    phone: (phone as string).trim(),
    purpose: purpose as VerifyOtpInput["purpose"],
    code: (code as string).trim(),
  };
}
