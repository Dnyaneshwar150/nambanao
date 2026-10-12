import type { Request, Response } from "express";
import { sendSuccess } from "../lib/response.js";
import { sendOtp, verifyOtp } from "../services/otp.service.js";
import { validateSendOtp, validateVerifyOtp } from "../validators/otp.validator.js";

// POST /otp/send — texts a fresh code to the phone for the given purpose.
export async function postSendOtp(req: Request, res: Response) {
  const input = validateSendOtp(req.body);
  const result = await sendOtp(input);
  sendSuccess(res, { message: "OTP sent", data: result });
}

// POST /otp/verify — checks the code and returns a single-use verification token.
export async function postVerifyOtp(req: Request, res: Response) {
  const input = validateVerifyOtp(req.body);
  const result = await verifyOtp(input);
  sendSuccess(res, { message: "OTP verified", data: result });
}
