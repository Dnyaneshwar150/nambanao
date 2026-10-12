import { z } from "zod";

// An Indian mobile number: 10 digits starting 6–9, stored without the +91 country code.
export const indianPhoneSchema = z
  .string()
  .trim()
  .regex(/^[6-9]\d{9}$/, "Enter a valid 10-digit Indian mobile number without +91");

// What a code is for. A code verified for one purpose can't be spent on another; add a new
// purpose here when another flow needs phone verification.
export const OTP_PURPOSES = ["business_listing"] as const;
export type OtpPurpose = (typeof OTP_PURPOSES)[number];

// Digits in a code. The API generates and checks codes of this length; the web input uses it too.
export const OTP_LENGTH = 6;

// POST /otp/send: text a fresh code to `phone`.
export const sendOtpSchema = z.object({
  phone: indianPhoneSchema,
  purpose: z.enum(OTP_PURPOSES),
});
export type SendOtpInput = z.infer<typeof sendOtpSchema>;

// POST /otp/send response: how long the code lives and when another may be requested.
export type SendOtpResponse = { expiresInSeconds: number; resendInSeconds: number };

// POST /otp/verify: check the code most recently sent to `phone` for `purpose`.
export const verifyOtpSchema = z.object({
  phone: indianPhoneSchema,
  purpose: z.enum(OTP_PURPOSES),
  code: z
    .string()
    .trim()
    .regex(new RegExp(`^\\d{${OTP_LENGTH}}$`), `Enter the ${OTP_LENGTH}-digit code`),
});
export type VerifyOtpInput = z.infer<typeof verifyOtpSchema>;

// POST /otp/verify response: a single-use token proving `phone` was verified, which the flow's
// own request (e.g. POST /businesses) sends back within `expiresInSeconds`.
export type VerifyOtpResponse = { verificationToken: string; expiresInSeconds: number };
