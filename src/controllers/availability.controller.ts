import { Request, Response } from "express";

import { availabilityService } from "../services/availability/availability.service";
import { availabilityValidationSchemas } from "../validators";

const handleError = (error: unknown, res: Response): void => {
  const message = error instanceof Error ? error.message : "An unexpected error occurred";

  const statusCode =
    message === "Venue not found" || message === "Availability record not found"
      ? 404
      : message === "Forbidden"
        ? 403
        : message.startsWith("Availability already") ||
            message.startsWith("Cannot create") ||
            message.startsWith("No matching")
          ? 422
          : 500;

  res.status(statusCode).json({ success: false, message });
};

class AvailabilityController {
  async create(req: Request, res: Response): Promise<void> {
    try {
      const record = await availabilityService.create(
        req.params.venueId,
        req.user!.sub,
        req.body,
      );
      res.status(201).json({ success: true, message: "Availability created", data: record });
    } catch (error) {
      handleError(error, res);
    }
  }

  async generate(req: Request, res: Response): Promise<void> {
    try {
      const result = await availabilityService.generate(
        req.params.venueId,
        req.user!.sub,
        req.body,
      );
      res.status(201).json({
        success: true,
        message: `${result.created} date(s) created, ${result.skipped} skipped (already exists)`,
        data: result,
      });
    } catch (error) {
      handleError(error, res);
    }
  }

  async list(req: Request, res: Response): Promise<void> {
    try {
      const { error, value: filters } = availabilityValidationSchemas.listQuery.validate(
        req.query,
        { abortEarly: false, stripUnknown: true },
      );

      if (error) {
        res.status(400).json({
          success: false,
          message: "Validation failed",
          errors: error.details.map((d) => ({ field: d.path.join("."), message: d.message })),
        });
        return;
      }

      const records = await availabilityService.list(req.params.venueId, filters);
      res.status(200).json({ success: true, data: records });
    } catch (error) {
      handleError(error, res);
    }
  }

  async listOwner(req: Request, res: Response): Promise<void> {
    try {
      const { error, value: filters } = availabilityValidationSchemas.listQuery.validate(
        req.query,
        { abortEarly: false, stripUnknown: true },
      );

      if (error) {
        res.status(400).json({
          success: false,
          message: "Validation failed",
          errors: error.details.map((d) => ({ field: d.path.join("."), message: d.message })),
        });
        return;
      }

      const records = await availabilityService.listOwner(
        req.params.venueId,
        req.user!.sub,
        filters,
      );
      res.status(200).json({ success: true, data: records });
    } catch (error) {
      handleError(error, res);
    }
  }

  async updateSlots(req: Request, res: Response): Promise<void> {
    try {
      const record = await availabilityService.updateSlots(
        req.params.venueId,
        req.params.availabilityId,
        req.user!.sub,
        req.body,
      );
      res.status(200).json({ success: true, message: "Slots updated", data: record });
    } catch (error) {
      handleError(error, res);
    }
  }

  async remove(req: Request, res: Response): Promise<void> {
    try {
      await availabilityService.remove(
        req.params.venueId,
        req.params.availabilityId,
        req.user!.sub,
      );
      res.status(200).json({ success: true, message: "Availability deleted" });
    } catch (error) {
      handleError(error, res);
    }
  }
}

export const availabilityController = new AvailabilityController();
