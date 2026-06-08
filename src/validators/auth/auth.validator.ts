import Joi from "joi";

import { UserRole } from "../../entities/user.entity";

export const authValidationSchemas = {
  register: Joi.object({
    name: Joi.string().trim().min(2).max(120).required(),
    email: Joi.string().trim().lowercase().email().max(255).required(),
    phone: Joi.string()
      .trim()
      .pattern(/^[0-9+\-\s()]{7,20}$/)
      .allow(null)
      .optional()
      .messages({
        "string.pattern.base": "phone must be a valid phone number",
      }),
    password: Joi.string().min(8).max(72).required(),
    role: Joi.string()
      .valid(...Object.values(UserRole))
      .optional(),
  }),

  login: Joi.object({
    email: Joi.string().trim().lowercase().email().max(255).required(),
    password: Joi.string().required(),
  }),

  refreshToken: Joi.object({
    refreshToken: Joi.string().trim().required(),
  }),
};
