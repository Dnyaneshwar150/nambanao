import { BadGatewayError } from "../../errors/bad-gateway.error.js";
import { ERROR_CODES } from "../../errors/error.codes.js";
import { TooManyRequestsError } from "../../errors/too-many-requests.error.js";
import type { OtpCheckResult, OtpProvider } from "./otp.provider.js";

type TwilioVerifyConfig = { accountSid: string; authToken: string; serviceSid: string };

// Twilio error codes we map to something other than "provider failed".
const TWILIO_MAX_SEND_ATTEMPTS = 60203; // too many codes sent to this number
const TWILIO_NOT_FOUND = 20404; // no pending verification: expired, approved or out of attempts

// Twilio Verify over its REST API with plain fetch (no SDK). Twilio generates, texts and checks
// the code, so it works on trial accounts (which can't send custom SMS text) for numbers
// verified in the Twilio console. Twilio's error text is logged, never returned to clients.
export function createTwilioVerifyProvider({ accountSid, authToken, serviceSid }: TwilioVerifyConfig): OtpProvider {
  const baseUrl = `https://verify.twilio.com/v2/Services/${serviceSid}`;
  const authorization = `Basic ${Buffer.from(`${accountSid}:${authToken}`).toString("base64")}`;
  const sendFailed = () => new BadGatewayError("Couldn't send the code. Please try again.", ERROR_CODES.OTP_SEND_FAILED);

  // POSTs a form to a Verify endpoint; returns the HTTP status and parsed body, or throws
  // BadGatewayError when Twilio can't be reached.
  async function post(path: string, form: Record<string, string>) {
    try {
      const res = await fetch(`${baseUrl}${path}`, {
        method: "POST",
        headers: { Authorization: authorization, "Content-Type": "application/x-www-form-urlencoded" },
        body: new URLSearchParams(form),
        signal: AbortSignal.timeout(10_000),
      });
      return { status: res.status, body: (await res.json()) as { status?: string; code?: number } };
    } catch (error) {
      console.error(`[otp:twilio-verify] ${path} request failed`, error);
      throw sendFailed();
    }
  }

  return {
    name: "twilio-verify",

    async start(to) {
      const { status, body } = await post("/Verifications", { To: to, Channel: "sms" });
      if (status < 300) return;

      console.error(`[otp:twilio-verify] start ${status}`, body);
      if (body.code === TWILIO_MAX_SEND_ATTEMPTS) {
        throw new TooManyRequestsError("Too many codes requested. Try again later.", ERROR_CODES.OTP_SEND_LIMIT);
      }
      throw sendFailed();
    },

    async check(to, code): Promise<OtpCheckResult> {
      const { status, body } = await post("/VerificationCheck", { To: to, Code: code });
      if (status < 300) return body.status === "approved" ? "approved" : "wrong";
      if (status === 404 || body.code === TWILIO_NOT_FOUND) return "expired";

      console.error(`[otp:twilio-verify] check ${status}`, body);
      throw new BadGatewayError("Couldn't check the code. Please try again.", ERROR_CODES.OTP_SEND_FAILED);
    },
  };
}
