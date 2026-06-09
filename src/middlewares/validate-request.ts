import { NextFunction, Request, Response } from "express";
import { ObjectSchema } from "joi";

const BODY_METHODS = new Set(["POST", "PUT", "PATCH"]);

export const validateRequest =
  (schema: ObjectSchema) => (req: Request, res: Response, next: NextFunction) => {
    if (!BODY_METHODS.has(req.method)) {
      next();
      return;
    }

    const { error, value } = schema.validate(req.body, {
      abortEarly: false,
      stripUnknown: true,
    });

    if (error) {
      res.status(400).json({
        success: false,
        message: "Validation failed",
        errors: error.details.map((detail) => ({
          field: detail.path.join("."),
          message: detail.message,
        })),
      });
      return;
    }

    req.body = value;
    next();
  };
