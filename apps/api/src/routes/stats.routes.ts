import { Router } from "express";
import { getVisitorCounts } from "../controllers/stats.controller.js";
import { asyncHandler } from "../middleware/async.middleware.js";

export const statsRouter = Router();

statsRouter.get("/visitors", asyncHandler(getVisitorCounts));
