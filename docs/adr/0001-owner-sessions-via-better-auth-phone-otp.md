# Owner sessions via Better Auth phone OTP, cookies shared across subdomains

Owners log in with only their phone number and an OTP; there is no email or password. We use Better Auth's phone-number plugin for this, replacing our hand-rolled OTP table and single-use verification tokens, because those proved a phone but never created an Owner or a session, so nobody could see or manage what they had listed. Twilio Verify still generates and checks the codes (through the plugin's `verifyOTP` override), and we rely only on Better Auth's per-IP rate limit, dropping our own per-phone cooldown and hourly limit to keep things simple.

The web app and the API are deployed on the same parent domain (e.g. `nambanao.com` and `api.nambanao.com`), and the session cookie is shared across those subdomains (Better Auth's `crossSubDomainCookies`). We chose this over proxying `/api/*` through Next.js, which Better Auth's docs recommend, so browser requests don't take an extra hop through the web server.

## Consequences

- The web and API must stay on one registrable domain; moving the API to a different domain breaks login.
- A phone number can still be sent many OTPs from many IPs; if SMS cost or abuse becomes a problem, add a per-phone limit in front of the send-OTP route.
