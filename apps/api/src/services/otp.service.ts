import { createHmac, randomBytes } from "node:crypto";
import { env } from "@repo/env/server";
import type {
  OtpPurpose,
  SendOtpInput,
  SendOtpResponse,
  VerifyOtpInput,
  VerifyOtpResponse,
} from "@repo/shared";
import { ERROR_CODES } from "../errors/error.codes.js";
import { TooManyRequestsError } from "../errors/too-many-requests.error.js";
import { ValidationError } from "../errors/validation.error.js";
import { otpProvider } from "../providers/otp/otp.provider.js";
import {
  consumeOtpToken,
  countOtpCodesSince,
  findLatestOtpCode,
  incrementOtpAttempts,
  insertOtpCode,
  markOtpVerified,
} from "../repositories/otp.repository.js";

// Matches Twilio Verify's default code lifetime, so our record and the provider agree.
const CODE_TTL_SECONDS = 10 * 60;
const RESEND_COOLDOWN_SECONDS = 30;
const MAX_SENDS_PER_HOUR = 5;
const MAX_ATTEMPTS = 5;
const TOKEN_TTL_SECONDS = 15 * 60;

// HMAC of a verification token under OTP_SECRET, so a leaked table can't be replayed.
const hashToken = (token: string) => createHmac("sha256", env.OTP_SECRET).update(token).digest("hex");

const secondsUntil = (date: Date) => Math.max(0, Math.ceil((date.getTime() - Date.now()) / 1000));

// Indian numbers only for now; providers take E.164.
const toE164 = (phone: string) => `+91${phone}`;

// Has the OTP provider text a fresh code to +91`phone`, recording the send in otp_codes.
// Throws TooManyRequestsError inside the resend cooldown or past the hourly limit. The row is
// saved before sending, so failed sends still count toward the limits.
export async function sendOtp({ phone, purpose }: SendOtpInput): Promise<SendOtpResponse> {
  const latest = await findLatestOtpCode(phone, purpose);
  if (latest && !env.OTP_CONSOLE_MODE) {
    const wait = secondsUntil(new Date(latest.createdAt.getTime() + RESEND_COOLDOWN_SECONDS * 1000));
    if (wait > 0) {
      throw new TooManyRequestsError(`Please wait ${wait}s before requesting another code`, ERROR_CODES.OTP_RESEND_TOO_SOON);
    }
  }

  const sentLastHour = await countOtpCodesSince(phone, purpose, new Date(Date.now() - 60 * 60 * 1000));
  if (sentLastHour >= MAX_SENDS_PER_HOUR) {
    throw new TooManyRequestsError("Too many codes requested. Try again in an hour.", ERROR_CODES.OTP_SEND_LIMIT);
  }

  await insertOtpCode({ phone, purpose, expiresAt: new Date(Date.now() + CODE_TTL_SECONDS * 1000) });
  await otpProvider.start(toE164(phone));

  return { expiresInSeconds: CODE_TTL_SECONDS, resendInSeconds: RESEND_COOLDOWN_SECONDS };
}

// Has the OTP provider check `code` for this phone and, when it's right, issues a single-use
// verification token. Wrong, expired or used-up codes throw with field "code".
export async function verifyOtp({ phone, purpose, code }: VerifyOtpInput): Promise<VerifyOtpResponse> {
  const codeError = (message: string, errorCode: string) =>
    new ValidationError(message, errorCode, [{ field: "code", message }]);
  const expired = () => codeError("This code has expired. Request a new one.", ERROR_CODES.OTP_EXPIRED);

  const latest = await findLatestOtpCode(phone, purpose);
  if (!latest || latest.verifiedAt) throw codeError("Request a new code", ERROR_CODES.OTP_INVALID);
  if (latest.expiresAt <= new Date()) throw expired();
  if (latest.attempts >= MAX_ATTEMPTS) {
    throw new TooManyRequestsError("Too many wrong attempts. Request a new code.", ERROR_CODES.OTP_TOO_MANY_ATTEMPTS, [
      { field: "code", message: "Too many wrong attempts. Request a new code." },
    ]);
  }

  const result = await otpProvider.check(toE164(phone), code);
  if (result === "expired") throw expired();
  if (result === "wrong") {
    await incrementOtpAttempts(latest.id);
    const left = MAX_ATTEMPTS - latest.attempts - 1;
    throw codeError(
      left > 0 ? `Incorrect code. ${left} ${left === 1 ? "attempt" : "attempts"} left.` : "Incorrect code. Request a new one.",
      ERROR_CODES.OTP_INVALID,
    );
  }

  const verificationToken = randomBytes(32).toString("base64url");
  const { count } = await markOtpVerified(
    latest.id,
    hashToken(verificationToken),
    new Date(Date.now() + TOKEN_TTL_SECONDS * 1000),
  );
  if (count === 0) throw codeError("Request a new code", ERROR_CODES.OTP_INVALID);

  return { verificationToken, expiresInSeconds: TOKEN_TTL_SECONDS };
}

// Spends a token from verifyOtp for this phone and purpose. Call it right before the action the
// verification protects; throws ValidationError on field "phone" if the token is unknown, for a
// different phone or purpose, expired or already spent.
export async function consumePhoneVerification(token: string, phone: string, purpose: OtpPurpose): Promise<void> {
  const { count } = await consumeOtpToken(hashToken(token), phone, purpose);
  if (count === 0) {
    throw new ValidationError("Phone number not verified", ERROR_CODES.PHONE_NOT_VERIFIED, [
      { field: "phone", message: "Verify your phone number again" },
    ]);
  }
}
