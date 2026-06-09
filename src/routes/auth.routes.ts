import { Router } from "express";

import { authController } from "../controllers/auth.controller";
import { validateRequest } from "../middlewares/validate-request";
import { authValidationSchemas } from "../validators";

export const authRouter = Router();

authRouter.post(
  "/register",
  validateRequest(authValidationSchemas.register),
  authController.register.bind(authController),
);
authRouter.post(
  "/login",
  validateRequest(authValidationSchemas.login),
  authController.login.bind(authController),
);
authRouter.post(
  "/refresh-token",
  validateRequest(authValidationSchemas.refreshToken),
  authController.refreshToken.bind(authController),
);
