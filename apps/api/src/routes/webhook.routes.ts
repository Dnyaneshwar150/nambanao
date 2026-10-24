import express, { Router } from "express";
import { postRazorpayWebhook } from "../controllers/bid.controller.js";
import { asyncHandler } from "../middleware/async.middleware.js";

// Routes third parties call. Mounted before express.json(), since signatures cover the raw body.
export const webhookRouter = Router();

webhookRouter.post("/razorpay", express.raw({ type: "*/*" }), asyncHandler(postRazorpayWebhook));
