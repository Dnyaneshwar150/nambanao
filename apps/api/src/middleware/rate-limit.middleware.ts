import type { NextFunction, Request, Response } from "express";
import { getIP } from "better-auth/api";
import { fromNodeHeaders } from "better-auth/node";
import { ERROR_CODES } from "../errors/error.codes.js";
import { TooManyRequestsError } from "../errors/too-many-requests.error.js";
import { auth } from "../lib/auth.js";

// Route middleware allowing `max` requests per `windowSeconds` from one IP, the way Better Auth
// limits its own routes: the IP is resolved with Better Auth's rules and counts are kept in
// memory, so they reset on restart and aren't shared between instances. Each call gets its own
// counters. Over the limit, throws TooManyRequestsError.
export function rateLimitMiddleware(max: number, windowSeconds: number) {
  const windows = new Map<string, { count: number; resetAt: number }>();

  // Drops finished windows so the map only holds recently seen IPs.
  setInterval(() => {
    const now = Date.now();
    for (const [ip, window] of windows) if (window.resetAt <= now) windows.delete(ip);
  }, windowSeconds * 1000).unref();

  return (req: Request, _res: Response, next: NextFunction) => {
    const ip = getIP(fromNodeHeaders(req.headers), auth.options) ?? req.socket.remoteAddress ?? "unknown";
    const now = Date.now();
    const window = windows.get(ip);

    if (!window || window.resetAt <= now) {
      windows.set(ip, { count: 1, resetAt: now + windowSeconds * 1000 });
      return next();
    }
    if (window.count >= max) {
      return next(new TooManyRequestsError("Too many requests. Please try again shortly.", ERROR_CODES.RATE_LIMITED));
    }
    window.count++;
    next();
  };
}
