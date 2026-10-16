import { Router } from "express";
import { getMyBusinesses } from "../controllers/owner.controller.js";
import { asyncHandler } from "../middleware/async.middleware.js";
import { requireSession } from "../middleware/auth.middleware.js";

// Routes about the logged-in Owner; every one needs a session.
export const meRouter = Router();

meRouter.use(requireSession);
meRouter.get("/businesses", asyncHandler(getMyBusinesses));
