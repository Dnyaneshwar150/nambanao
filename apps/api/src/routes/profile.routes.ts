import { Router } from "express";
import { getProfile, updateProfile } from "../controllers/profile.controller.js";
import { requireSession } from "../middleware/auth.middleware.js";

export const profileRouter = Router();

profileRouter.use(requireSession);
profileRouter.get("/", getProfile);
profileRouter.patch("/", updateProfile);
