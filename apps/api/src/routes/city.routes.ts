import { Router } from "express";
import { getAvailableCategories } from "../controllers/city.controller.js";
import { asyncHandler } from "../middleware/async.middleware.js";

export const cityRouter = Router();

cityRouter.get("/:citySlug/categories", asyncHandler(getAvailableCategories));
