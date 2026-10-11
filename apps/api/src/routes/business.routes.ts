import { Router } from "express";
import { postBusiness } from "../controllers/business.controller.js";
import { asyncHandler } from "../middleware/async.middleware.js";

// Unauthenticated until Owners exist; add authMiddleware here then.
export const businessRouter = Router();

businessRouter.post("/", asyncHandler(postBusiness));
