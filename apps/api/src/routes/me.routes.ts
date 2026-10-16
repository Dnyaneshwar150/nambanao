import { Router } from "express";
import { getMyBusiness, getMyBusinesses, patchMyBusiness, postClaimFirst } from "../controllers/owner.controller.js";
import { asyncHandler } from "../middleware/async.middleware.js";
import { requireSession } from "../middleware/auth.middleware.js";

// Routes about the logged-in Owner; every one needs a session.
export const meRouter = Router();

meRouter.use(requireSession);
meRouter.get("/businesses", asyncHandler(getMyBusinesses));
meRouter.get("/businesses/:id", asyncHandler(getMyBusiness));
meRouter.patch("/businesses/:id", asyncHandler(patchMyBusiness));
meRouter.post("/businesses/:id/claim", asyncHandler(postClaimFirst));
