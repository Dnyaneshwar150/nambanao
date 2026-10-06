import { Router } from "express";
import { getProfile, updateProfile } from "../controllers/profile.controller.js";
import { authMiddleware } from "../middleware/auth.middleware.js";

export const profileRouter = Router();

profileRouter.use(authMiddleware);
profileRouter.get("/", getProfile);
profileRouter.patch("/", updateProfile);
