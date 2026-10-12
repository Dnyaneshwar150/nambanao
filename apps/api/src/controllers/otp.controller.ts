import type { Request, Response } from "express";
import { sendOtpSchema, verifyOtpSchema } from "@repo/shared";
import { ERROR_CODES } from "../errors/error.codes.js";
import { ValidationError } from "../errors/validation.error.js";
import { sendOtp, verifyOtp } from "../services/otp.service.js";

// POST /otp/send — texts a fresh code to the phone for the given purpose.
export async function postSendOtp(req: Request, res: Response) {
  const parsed = sendOtpSchema.safeParse(req.body);

  if (!parsed.success) {
    throw new ValidationError(
      "Invalid OTP request",
      ERROR_CODES.VALIDATION_ERROR,
      parsed.error.issues.map((issue) => ({ field: issue.path.join("."), message: issue.message })),
    );
  }

  res.json(await sendOtp(parsed.data));
}

// POST /otp/verify — checks the code and returns a single-use verification token.
export async function postVerifyOtp(req: Request, res: Response) {
  const parsed = verifyOtpSchema.safeParse(req.body);

  if (!parsed.success) {
    throw new ValidationError(
      "Invalid OTP",
      ERROR_CODES.VALIDATION_ERROR,
      parsed.error.issues.map((issue) => ({ field: issue.path.join("."), message: issue.message })),
    );
  }

  res.json(await verifyOtp(parsed.data));
}
