import { Router } from "express";
import { getBusinesses, postBusiness } from "../controllers/business.controller.js";
import { asyncHandler } from "../middleware/async.middleware.js";

// Unauthenticated until Owners exist; add authMiddleware here then.
export const businessRouter = Router();

businessRouter.get("/", asyncHandler(getBusinesses));
businessRouter.post("/", asyncHandler(postBusiness));
