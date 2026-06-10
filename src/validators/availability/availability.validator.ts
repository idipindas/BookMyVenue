import Joi from "joi";

import { VALID_SLOT_TIMES } from "../../entities/availability.entity";

const DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/;

export const availabilityValidationSchemas = {
  create: Joi.object({
    date: Joi.string()
      .pattern(DATE_PATTERN)
      .required()
      .messages({ "string.pattern.base": "date must be in YYYY-MM-DD format" }),
  }),

  generate: Joi.object({
    from: Joi.string()
      .pattern(DATE_PATTERN)
      .required()
      .messages({ "string.pattern.base": "from must be in YYYY-MM-DD format" }),
    to: Joi.string()
      .pattern(DATE_PATTERN)
      .required()
      .messages({ "string.pattern.base": "to must be in YYYY-MM-DD format" }),
    daysOfWeek: Joi.array()
      .items(Joi.number().integer().min(0).max(6))
      .min(1)
      .required()
      .messages({
        "array.min": "daysOfWeek must include at least one day (0=Sun … 6=Sat)",
        "number.min": "daysOfWeek values must be 0 (Sun) through 6 (Sat)",
        "number.max": "daysOfWeek values must be 0 (Sun) through 6 (Sat)",
      }),
  }),

  updateSlots: Joi.object({
    slots: Joi.array()
      .items(
        Joi.object({
          time: Joi.string()
            .valid(...VALID_SLOT_TIMES)
            .required()
            .messages({
              "any.only": `time must be one of: ${VALID_SLOT_TIMES.join(", ")}`,
            }),
          available: Joi.boolean().required(),
        }),
      )
      .length(VALID_SLOT_TIMES.length)
      .required()
      .messages({
        "array.length": `slots must contain exactly ${VALID_SLOT_TIMES.length} entries (one per hour from 05:00 to 23:00)`,
      }),
  }),

  listQuery: Joi.object({
    from: Joi.string().pattern(DATE_PATTERN).optional(),
    to: Joi.string().pattern(DATE_PATTERN).optional(),
  }),
};
