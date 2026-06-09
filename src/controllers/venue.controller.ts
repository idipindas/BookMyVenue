import { Request, Response } from "express";

import { UserRole } from "../entities/user.entity";
import { venueService } from "../services/venue/venue.service";
import { venueValidationSchemas } from "../validators";

const handleVenueError = (error: unknown, res: Response): void => {
  const message = error instanceof Error ? error.message : "An unexpected error occurred";

  const statusCode =
    message === "Venue not found" || message === "Asset not found"
      ? 404
      : message === "Forbidden"
        ? 403
        : message.startsWith("capacityMax") ||
            message.startsWith("At least one pricing") ||
            message.startsWith("rejectionNote")
          ? 422
          : 500;

  res.status(statusCode).json({ success: false, message });
};

class VenueController {
  async create(req: Request, res: Response): Promise<void> {
    try {
      const venue = await venueService.create(req.user!.sub, req.body);
      res.status(201).json({ success: true, message: "Venue created successfully", data: venue });
    } catch (error) {
      handleVenueError(error, res);
    }
  }

  async list(req: Request, res: Response): Promise<void> {
    try {
      const { error, value: filters } = venueValidationSchemas.listQuery.validate(req.query, {
        abortEarly: false,
        stripUnknown: true,
      });

      if (error) {
        res.status(400).json({
          success: false,
          message: "Validation failed",
          errors: error.details.map((d) => ({ field: d.path.join("."), message: d.message })),
        });
        return;
      }

      const result = await venueService.list(
        filters,
        req.user?.sub,
        req.user?.role as UserRole | undefined,
      );

      res.status(200).json({ success: true, data: result });
    } catch (error) {
      handleVenueError(error, res);
    }
  }

  async findOne(req: Request, res: Response): Promise<void> {
    try {
      const venue = await venueService.findOne(
        req.params.id,
        req.user?.sub,
        req.user?.role as UserRole | undefined,
      );
      res.status(200).json({ success: true, data: venue });
    } catch (error) {
      handleVenueError(error, res);
    }
  }

  async update(req: Request, res: Response): Promise<void> {
    try {
      const venue = await venueService.update(
        req.params.id,
        req.user!.sub,
        req.user!.role,
        req.body,
      );
      res.status(200).json({ success: true, message: "Venue updated successfully", data: venue });
    } catch (error) {
      handleVenueError(error, res);
    }
  }

  async updateStatus(req: Request, res: Response): Promise<void> {
    try {
      const venue = await venueService.updateStatus(req.params.id, req.body);
      res.status(200).json({ success: true, message: "Venue status updated", data: venue });
    } catch (error) {
      handleVenueError(error, res);
    }
  }

  async remove(req: Request, res: Response): Promise<void> {
    try {
      await venueService.remove(req.params.id, req.user!.sub, req.user!.role);
      res.status(200).json({ success: true, message: "Venue deleted successfully" });
    } catch (error) {
      handleVenueError(error, res);
    }
  }

  async uploadAsset(req: Request, res: Response): Promise<void> {
    try {
      if (!req.file) {
        res.status(400).json({ success: false, message: "No file uploaded" });
        return;
      }

      const { error, value } = venueValidationSchemas.uploadAsset.validate(req.body, {
        abortEarly: false,
        stripUnknown: true,
      });

      if (error) {
        res.status(400).json({
          success: false,
          message: "Validation failed",
          errors: error.details.map((d) => ({ field: d.path.join("."), message: d.message })),
        });
        return;
      }

      const asset = await venueService.uploadAsset({
        venueId: req.params.id,
        requesterId: req.user!.sub,
        assetLocation: value.assetLocation ?? null,
        buffer: req.file.buffer,
        mimetype: req.file.mimetype,
      });

      res.status(201).json({ success: true, message: "Asset uploaded successfully", data: asset });
    } catch (error) {
      handleVenueError(error, res);
    }
  }

  async deleteAsset(req: Request, res: Response): Promise<void> {
    try {
      await venueService.deleteAsset(
        req.params.id,
        req.params.assetId,
        req.user!.sub,
        req.user!.role,
      );
      res.status(200).json({ success: true, message: "Asset deleted successfully" });
    } catch (error) {
      handleVenueError(error, res);
    }
  }
}

export const venueController = new VenueController();
