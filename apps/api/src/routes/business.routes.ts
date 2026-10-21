import { Router } from "express";
import { getBusiness, getBusinesses, postBusiness } from "../controllers/business.controller.js";
import { asyncHandler } from "../middleware/async.middleware.js";
import { requireSession } from "../middleware/auth.middleware.js";

export const businessRouter = Router();

businessRouter.get("/", asyncHandler(getBusinesses));
businessRouter.get("/:id", asyncHandler(getBusiness));
businessRouter.post("/", requireSession, asyncHandler(postBusiness));
