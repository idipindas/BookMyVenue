import { Router } from "express";

import { availabilityController } from "../controllers/availability.controller";
import { UserRole } from "../entities/user.entity";
import { authenticate, authorize } from "../middlewares/auth";
import { validateRequest } from "../middlewares/validate-request";
import { availabilityValidationSchemas } from "../validators";

export const availabilityRouter = Router({ mergeParams: true });

// Public — list availability for a venue
availabilityRouter.get("/", availabilityController.list.bind(availabilityController));

// Owner — list own venue's availability
availabilityRouter.get(
  "/manage",
  authenticate,
  authorize(UserRole.OWNER),
  availabilityController.listOwner.bind(availabilityController),
);

// Owner — create availability for a single date
availabilityRouter.post(
  "/",
  authenticate,
  authorize(UserRole.OWNER),
  validateRequest(availabilityValidationSchemas.create),
  availabilityController.create.bind(availabilityController),
);

// Owner — bulk generate availability over a date range
availabilityRouter.post(
  "/generate",
  authenticate,
  authorize(UserRole.OWNER),
  validateRequest(availabilityValidationSchemas.generate),
  availabilityController.generate.bind(availabilityController),
);

// Owner — update which slots are available/unavailable for a date
availabilityRouter.patch(
  "/:availabilityId",
  authenticate,
  authorize(UserRole.OWNER),
  validateRequest(availabilityValidationSchemas.updateSlots),
  availabilityController.updateSlots.bind(availabilityController),
);

// Owner — delete a date's availability record
availabilityRouter.delete(
  "/:availabilityId",
  authenticate,
  authorize(UserRole.OWNER),
  availabilityController.remove.bind(availabilityController),
);
