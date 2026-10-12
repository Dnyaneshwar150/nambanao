import { Router } from "express";
import { postSendOtp, postVerifyOtp } from "../controllers/otp.controller.js";
import { asyncHandler } from "../middleware/async.middleware.js";

// Phone verification, usable by any flow via its `purpose`. Per-phone limits live in the
// service (Twilio Verify adds its own); add per-IP rate limiting here before going public.
export const otpRouter = Router();

otpRouter.post("/send", asyncHandler(postSendOtp));
otpRouter.post("/verify", asyncHandler(postVerifyOtp));
