import { betterAuth } from "better-auth";
import { prismaAdapter } from "better-auth/adapters/prisma";
import { APIError } from "better-auth/api";
import { phoneNumber } from "better-auth/plugins/phone-number";
import { env } from "@repo/env/server";
import { OTP_LENGTH, OWNER_PHONE_RE } from "@repo/shared";
import { AppError } from "../errors/app.error.js";
import { ERROR_CODES } from "../errors/error.codes.js";
import { otpProvider } from "../providers/otp/otp.provider.js";
import { prisma } from "./prisma.js";

const DAY_SECONDS = 24 * 60 * 60;

// Rethrows an AppError from the OTP provider as Better Auth's APIError, so the auth handler
// answers with its message and code instead of a generic 500. Providers only throw 429
// (too many codes) or 502 (provider failed).
function rethrowAsApiError(error: unknown): never {
  if (error instanceof AppError) {
    const status = error.statusCode === 429 ? "TOO_MANY_REQUESTS" : "BAD_GATEWAY";
    throw new APIError(status, { message: error.message, code: error.code });
  }
  throw error;
}

// Better Auth, mounted at /api/auth/* in app.ts. Owners log in with their Owner Phone and an
// OTP only: verifying a code signs a new phone up as an Owner, or logs an existing one in. The
// OTP provider (console or Twilio Verify) generates and checks codes, so the code Better Auth
// generates is ignored. Sessions live in the database, last 30 days and renew daily while used.
// Imports prisma directly (not via a repository) because Better Auth owns its tables.
export const auth = betterAuth({
  baseURL: env.BETTER_AUTH_URL,
  secret: env.BETTER_AUTH_SECRET,
  trustedOrigins: [env.WEB_ORIGIN],
  database: prismaAdapter(prisma, { provider: "postgresql" }),
  session: { expiresIn: 30 * DAY_SECONDS, updateAge: DAY_SECONDS },
  // Per-IP only; the phone-number plugin allows 10 requests a minute on its routes. On by
  // default only in production, so switched on here for development too.
  rateLimit: { enabled: true },
  advanced: {
    crossSubDomainCookies: { enabled: env.COOKIE_DOMAIN !== undefined, domain: env.COOKIE_DOMAIN },
  },
  plugins: [
    phoneNumber({
      otpLength: OTP_LENGTH,
      phoneNumberValidator: (phone) => OWNER_PHONE_RE.test(phone),
      signUpOnVerification: {
        getTempEmail: (phone) => `${phone.slice(1)}@owners.nambanao.invalid`,
        getTempName: (phone) => phone,
      },
      sendOTP: async ({ phoneNumber: phone }) => {
        await otpProvider.start(phone).catch(rethrowAsApiError);
      },
      verifyOTP: async ({ phoneNumber: phone, code }) => {
        const result = await otpProvider.check(phone, code).catch(rethrowAsApiError);
        if (result === "expired") {
          throw new APIError("BAD_REQUEST", {
            message: "This code has expired. Request a new one.",
            code: ERROR_CODES.OTP_EXPIRED,
          });
        }
        return result === "approved";
      },
    }),
  ],
});
