import { UserRole } from "../../entities/user.entity";

export interface RegisterUserInput {
  name: string;
  email: string;
  phone?: string | null;
  password: string;
  role?: UserRole;
}

export interface LoginUserInput {
  email: string;
  password: string;
}

export interface AuthUser {
  id: string;
  name: string;
  email: string;
  phone: string | null;
  role: UserRole;
  isSuspended: boolean;
  isVerified: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export interface AuthTokens {
  accessToken: string;
  refreshToken: string;
}

export interface AuthResponse {
  user: AuthUser;
  tokens: AuthTokens;
}

export interface AuthTokenPayload {
  sub: string;
  role: UserRole;
  type: "access" | "refresh";
}
