import { Router } from "express";
import { listCategories } from "../controllers/category.controller.js";
import { asyncHandler } from "../middleware/async.middleware.js";

export const categoryRouter = Router();

categoryRouter.get("/", asyncHandler(listCategories));
