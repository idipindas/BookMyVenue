import { Router } from "express";

import { venueController } from "../controllers/venue.controller";
import { UserRole } from "../entities/user.entity";
import { authenticate, authorize } from "../middlewares/auth";
import { upload } from "../middlewares/upload";
import { validateRequest } from "../middlewares/validate-request";
import { venueValidationSchemas } from "../validators";

export const venueRouter = Router();

// Public routes
venueRouter.get("/", venueController.list.bind(venueController));
venueRouter.get("/:id", venueController.findOne.bind(venueController));

// Owner routes
venueRouter.post(
  "/",
  authenticate,
  authorize(UserRole.OWNER),
  validateRequest(venueValidationSchemas.create),
  venueController.create.bind(venueController),
);

venueRouter.patch(
  "/:id",
  authenticate,
  authorize(UserRole.OWNER, UserRole.ADMIN),
  validateRequest(venueValidationSchemas.update),
  venueController.update.bind(venueController),
);

venueRouter.delete(
  "/:id",
  authenticate,
  authorize(UserRole.OWNER, UserRole.ADMIN),
  venueController.remove.bind(venueController),
);

venueRouter.post(
  "/:id/assets",
  authenticate,
  authorize(UserRole.OWNER),
  upload.single("file"),
  venueController.uploadAsset.bind(venueController),
);

venueRouter.delete(
  "/:id/assets/:assetId",
  authenticate,
  authorize(UserRole.OWNER, UserRole.ADMIN),
  venueController.deleteAsset.bind(venueController),
);

// Admin routes
venueRouter.patch(
  "/:id/status",
  authenticate,
  authorize(UserRole.ADMIN),
  validateRequest(venueValidationSchemas.updateStatus),
  venueController.updateStatus.bind(venueController),
);
