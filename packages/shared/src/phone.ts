import { z } from "zod";

// An Indian mobile number as typed: 10 digits starting 6–9, without the +91 country code.
// Contact Phones are stored this way.
export const indianPhoneSchema = z
  .string()
  .trim()
  .regex(/^[6-9]\d{9}$/, "Enter a valid 10-digit Indian mobile number without +91");

// Turns a 10-digit number into the E.164 form (+919876543210) that Owner Phones are stored
// and sent to Better Auth in.
export const toOwnerPhone = (phone: string) => `+91${phone}`;

// An Owner Phone: +91 followed by a valid 10-digit Indian mobile number.
export const OWNER_PHONE_RE = /^\+91[6-9]\d{9}$/;

// Digits in an OTP. Twilio Verify's default; the web code input uses it too.
export const OTP_LENGTH = 6;

// Body of POST /owners/check: the 10-digit number typed into the login dialog.
export const ownerCheckSchema = z.object({ phone: indianPhoneSchema });

export type OwnerCheckInput = z.infer<typeof ownerCheckSchema>;

// POST /owners/check: whether the number is an Owner Phone holding at least one Business, so the
// login dialog only texts a code to Owners with something to manage.
export type OwnerCheckResponse = { hasBusinesses: boolean };
