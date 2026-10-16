import { Router } from "express";
import { getBusinesses, postBusiness } from "../controllers/business.controller.js";
import { asyncHandler } from "../middleware/async.middleware.js";
import { requireSession } from "../middleware/auth.middleware.js";

export const businessRouter = Router();

businessRouter.get("/", asyncHandler(getBusinesses));
businessRouter.post("/", requireSession, asyncHandler(postBusiness));
