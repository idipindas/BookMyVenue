import Joi from "joi";

import { VenueStatus, VenueType } from "../../entities/venue.entity";

const VENUE_TYPES = Object.values(VenueType);
const VENUE_STATUSES = Object.values(VenueStatus);

const pricingFields = {
  pricePerHour: Joi.number().min(0).precision(2).optional().allow(null),
  pricePerHalfDay: Joi.number().min(0).precision(2).optional().allow(null),
  pricePerFullDay: Joi.number().min(0).precision(2).optional().allow(null),
};

export const venueValidationSchemas = {
  create: Joi.object({
    name: Joi.string().trim().min(2).max(255).required(),
    description: Joi.string().trim().max(2000).optional().allow(null, ""),
    type: Joi.string()
      .valid(...VENUE_TYPES)
      .required()
      .messages({ "any.only": `type must be one of: ${VENUE_TYPES.join(", ")}` }),
    address: Joi.string().trim().min(5).max(500).required(),
    city: Joi.string().trim().min(2).max(100).required(),
    state: Joi.string().trim().min(2).max(100).required(),
    latitude: Joi.number().min(-90).max(90).precision(7).optional().allow(null).messages({
      "number.min": "latitude must be between -90 and 90",
      "number.max": "latitude must be between -90 and 90",
    }),
    longitude: Joi.number().min(-180).max(180).precision(7).optional().allow(null).messages({
      "number.min": "longitude must be between -180 and 180",
      "number.max": "longitude must be between -180 and 180",
    }),
    capacityMin: Joi.number().integer().min(0).required(),
    capacityMax: Joi.number()
      .integer()
      .min(0)
      .min(Joi.ref("capacityMin"))
      .required()
      .messages({ "number.min": "capacityMax must be greater than or equal to capacityMin" }),
    ...pricingFields,
    amenities: Joi.array().items(Joi.string().trim().max(100)).optional().allow(null),
  })
    .or("pricePerHour", "pricePerHalfDay", "pricePerFullDay")
    .messages({
      "object.missing":
        "At least one pricing field (pricePerHour, pricePerHalfDay, or pricePerFullDay) must be provided",
    }),

  update: Joi.object({
    name: Joi.string().trim().min(2).max(255).optional(),
    description: Joi.string().trim().max(2000).optional().allow(null, ""),
    type: Joi.string()
      .valid(...VENUE_TYPES)
      .optional()
      .messages({ "any.only": `type must be one of: ${VENUE_TYPES.join(", ")}` }),
    address: Joi.string().trim().min(5).max(500).optional(),
    city: Joi.string().trim().min(2).max(100).optional(),
    state: Joi.string().trim().min(2).max(100).optional(),
    latitude: Joi.number().min(-90).max(90).precision(7).optional().allow(null),
    longitude: Joi.number().min(-180).max(180).precision(7).optional().allow(null),
    capacityMin: Joi.number().integer().min(0).optional(),
    capacityMax: Joi.number().integer().min(0).optional(),
    ...pricingFields,
    amenities: Joi.array().items(Joi.string().trim().max(100)).optional().allow(null),
  }).min(1),

  updateStatus: Joi.object({
    status: Joi.string()
      .valid(...VENUE_STATUSES)
      .required()
      .messages({ "any.only": `status must be one of: ${VENUE_STATUSES.join(", ")}` }),
    rejectionNote: Joi.when("status", {
      is: VenueStatus.REJECTED,
      then: Joi.string().trim().min(10).max(1000).required().messages({
        "any.required": "rejectionNote is required when status is rejected",
        "string.min": "rejectionNote must be at least 10 characters",
      }),
      otherwise: Joi.string().trim().max(1000).optional().allow(null, ""),
    }),
  }),

  listQuery: Joi.object({
    city: Joi.string().trim().max(100).optional(),
    state: Joi.string().trim().max(100).optional(),
    type: Joi.string()
      .valid(...VENUE_TYPES)
      .optional(),
    status: Joi.string()
      .valid(...VENUE_STATUSES)
      .optional(),
    minCapacity: Joi.number().integer().min(0).optional(),
    page: Joi.number().integer().min(1).default(1),
    limit: Joi.number().integer().min(1).max(50).default(10),
  }),

  uploadAsset: Joi.object({
    assetLocation: Joi.string().trim().max(255).optional().allow(null, ""),
  }),
};
