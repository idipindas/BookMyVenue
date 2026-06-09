import { Request, Response } from "express";

import { authService } from "../services/auth/auth.service";

const handleAuthError = (error: unknown, res: Response) => {
  const message =
    error instanceof Error ? error.message : "Authentication failed";

  const statusCode =
    message === "Email is already registered"
      ? 409
      : message === "Invalid email or password" ||
          message === "Invalid refresh token"
        ? 401
        : message === "User account is suspended"
          ? 403
          : 400;

  res.status(statusCode).json({
    success: false,
    message,
  });
};

class AuthController {
  async register(req: Request, res: Response) {
    try {
      const result = await authService.register(req.body);

      res.status(201).json({
        success: true,
        message: "User registered successfully",
        data: result,
      });
    } catch (error) {
      handleAuthError(error, res);
    }
  }

  async login(req: Request, res: Response) {
    try {
      const result = await authService.login(req.body);

      res.status(200).json({
        success: true,
        message: "User logged in successfully",
        data: result,
      });
    } catch (error) {
      handleAuthError(error, res);
    }
  }

  async refreshToken(req: Request, res: Response) {
    try {
      const refreshToken = req.body.refreshToken as string | undefined;

      if (!refreshToken) {
        res.status(400).json({
          success: false,
          message: "Refresh token is required",
        });
        return;
      }

      const result = await authService.refreshToken(refreshToken);

      res.status(200).json({
        success: true,
        message: "Token refreshed successfully",
        data: result,
      });
    } catch (error) {
      handleAuthError(error, res);
    }
  }
}

export const authController = new AuthController();
