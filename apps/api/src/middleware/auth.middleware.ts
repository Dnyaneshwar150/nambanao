import { fromNodeHeaders } from "better-auth/node";
import { ERROR_CODES } from "../errors/error.codes.js";
import { UnauthorizedError } from "../errors/unauthorized.error.js";
import { auth } from "../lib/auth.js";
import { asyncHandler } from "./async.middleware.js";

declare global {
  namespace Express {
    interface Request {
      // The logged-in Owner's id. Set by requireSession, so only read it behind that middleware.
      ownerId?: string;
    }
  }
}

// Route middleware for Owner-only endpoints: puts the session's Owner id on `req.ownerId`, or
// throws UnauthorizedError when there's no valid session cookie.
export const requireSession = asyncHandler(async (req, _res, next) => {
  const session = await auth.api.getSession({ headers: fromNodeHeaders(req.headers) });
  if (!session) throw new UnauthorizedError("Log in to continue", ERROR_CODES.UNAUTHORIZED);

  req.ownerId = session.user.id;
  next();
});
