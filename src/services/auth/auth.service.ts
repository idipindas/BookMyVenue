import { Repository } from "typeorm";

import { AppDataSource } from "../../config/data-source";
import { User, UserRole } from "../../entities/user.entity";
import {
  AuthResponse,
  AuthUser,
  LoginUserInput,
  RegisterUserInput,
} from "./auth.types";
import { passwordService } from "./password.service";
import { tokenService } from "./token.service";

class AuthService {
  private readonly userRepository: Repository<User>;

  constructor() {
    this.userRepository = AppDataSource.getRepository(User);
  }

  async register(input: RegisterUserInput): Promise<AuthResponse> {
    const email = this.normalizeEmail(input.email);
    const existingUser = await this.userRepository.findOne({ where: { email } });

    if (existingUser) {
      throw new Error("Email is already registered");
    }

    const passwordHash = await passwordService.hash(input.password);

    const user = this.userRepository.create({
      name: input.name.trim(),
      email,
      phone: input.phone ?? null,
      password: passwordHash,
      role: input.role ?? UserRole.USER,
    });

    const savedUser = await this.userRepository.save(user);

    return {
      user: this.toAuthUser(savedUser),
      tokens: tokenService.generateTokens(savedUser),
    };
  }

  async login(input: LoginUserInput): Promise<AuthResponse> {
    const email = this.normalizeEmail(input.email);
    const user = await this.userRepository.findOne({ where: { email } });

    if (!user) {
      throw new Error("Invalid email or password");
    }

    if (user.isSuspended) {
      throw new Error("User account is suspended");
    }

    const isPasswordValid = await passwordService.compare(
      input.password,
      user.password,
    );

    if (!isPasswordValid) {
      throw new Error("Invalid email or password");
    }

    return {
      user: this.toAuthUser(user),
      tokens: tokenService.generateTokens(user),
    };
  }

  async refreshToken(refreshToken: string): Promise<AuthResponse> {
    const payload = tokenService.verifyRefreshToken(refreshToken);
    const user = await this.userRepository.findOne({ where: { id: payload.sub } });

    if (!user) {
      throw new Error("User not found");
    }

    if (user.isSuspended) {
      throw new Error("User account is suspended");
    }

    return {
      user: this.toAuthUser(user),
      tokens: tokenService.generateTokens(user),
    };
  }

  private toAuthUser(user: User): AuthUser {
    return {
      id: user.id,
      name: user.name,
      email: user.email,
      phone: user.phone,
      role: user.role,
      isSuspended: user.isSuspended,
      isVerified: user.isVerified,
      createdAt: user.createdAt,
      updatedAt: user.updatedAt,
    };
  }

  private normalizeEmail(email: string) {
    return email.trim().toLowerCase();
  }
}

export const authService = new AuthService();
