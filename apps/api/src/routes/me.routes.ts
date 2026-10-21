import { Router } from "express";
import { getMyBusiness, getMyBusinesses, patchMyBusiness, postClaimFirst } from "../controllers/owner.controller.js";
import { deleteLogo, postLogo, postLogoUploadUrl } from "../controllers/logo.controller.js";
import { deletePhotos, postPhoto, postPhotoUploadUrl } from "../controllers/photo.controller.js";
import { asyncHandler } from "../middleware/async.middleware.js";
import { requireSession } from "../middleware/auth.middleware.js";

// Routes about the logged-in Owner; every one needs a session.
export const meRouter = Router();

meRouter.use(requireSession);
meRouter.get("/businesses", asyncHandler(getMyBusinesses));
meRouter.get("/businesses/:id", asyncHandler(getMyBusiness));
meRouter.patch("/businesses/:id", asyncHandler(patchMyBusiness));
meRouter.post("/businesses/:id/claim", asyncHandler(postClaimFirst));
meRouter.post("/businesses/:id/photos/upload-url", asyncHandler(postPhotoUploadUrl));
meRouter.post("/businesses/:id/photos", asyncHandler(postPhoto));
meRouter.delete("/businesses/:id/photos", asyncHandler(deletePhotos));
meRouter.post("/businesses/:id/logo/upload-url", asyncHandler(postLogoUploadUrl));
meRouter.post("/businesses/:id/logo", asyncHandler(postLogo));
meRouter.delete("/businesses/:id/logo", asyncHandler(deleteLogo));
