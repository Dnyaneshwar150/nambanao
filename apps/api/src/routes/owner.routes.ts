import { Router } from "express";
import { postOwnerCheck } from "../controllers/owner.controller.js";
import { asyncHandler } from "../middleware/async.middleware.js";
import { rateLimitMiddleware } from "../middleware/rate-limit.middleware.js";

export const ownerRouter = Router();

// 10 a minute per IP, matching the phone-number auth routes, so numbers can't be probed in bulk.
ownerRouter.post("/check", rateLimitMiddleware(10, 60), asyncHandler(postOwnerCheck));
