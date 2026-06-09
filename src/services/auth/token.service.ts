import jwt, { JwtPayload, SignOptions } from "jsonwebtoken";

import { env } from "../../config/env";
import { User, UserRole } from "../../entities/user.entity";
import { AuthTokenPayload, AuthTokens } from "./auth.types";

class TokenService {
  generateTokens(user: User): AuthTokens {
    const accessPayload: AuthTokenPayload = {
      sub: user.id,
      role: user.role,
      type: "access",
    };

    const refreshPayload: AuthTokenPayload = {
      sub: user.id,
      role: user.role,
      type: "refresh",
    };

    return {
      accessToken: jwt.sign(accessPayload, env.jwt.secret, {
        expiresIn: env.jwt.expiresIn as SignOptions["expiresIn"],
      }),
      refreshToken: jwt.sign(refreshPayload, env.jwt.refreshSecret, {
        expiresIn: env.jwt.refreshExpiresIn as SignOptions["expiresIn"],
      }),
    };
  }

  verifyRefreshToken(refreshToken: string): AuthTokenPayload {
    try {
      const payload = jwt.verify(refreshToken, env.jwt.refreshSecret) as JwtPayload;

      if (
        typeof payload.sub !== "string" ||
        !this.isUserRole(payload.role) ||
        payload.type !== "refresh"
      ) {
        throw new Error("Invalid refresh token");
      }

      return {
        sub: payload.sub,
        role: payload.role,
        type: "refresh",
      };
    } catch {
      throw new Error("Invalid refresh token");
    }
  }

  private isUserRole(role: unknown): role is UserRole {
    return Object.values(UserRole).includes(role as UserRole);
  }
}

export const tokenService = new TokenService();
