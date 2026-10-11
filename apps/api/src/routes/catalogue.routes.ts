import { Router } from "express";
import { getCatalogue } from "../controllers/catalogue.controller.js";
import { asyncHandler } from "../middleware/async.middleware.js";

export const catalogueRouter = Router();

catalogueRouter.get("/", asyncHandler(getCatalogue));
