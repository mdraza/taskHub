import mongoose from "mongoose";

import { AuthRepository } from "./auth.repository";

import { AppError } from "../../utils/AppError";
import { hashPassword, comparePassword } from "../../utils/password";

import {
  generateAccessToken,
  generateRefreshToken,
  hashToken,
  verifyRefreshToken,
} from "../../utils/jwt";

import type { RegisterInput, LoginInput } from "./auth.validation";

import type {
  AuthUserResponse,
  LoginResult,
  RefreshResult,
} from "./auth.types";

const REFRESH_TOKEN_LIFETIME = 7 * 24 * 60 * 60 * 1000;

export class AuthService {
  constructor(private readonly repository: AuthRepository) {}

  private toAuthUser(user: {
    _id: mongoose.Types.ObjectId;
    name: string;
    email: string;
  }): AuthUserResponse {
    return {
      id: user._id.toString(),
      name: user.name,
      email: user.email,
    };
  }

  private async createRefreshSession(userId: string, refreshToken: string) {
    await this.repository.createSession({
      userId,
      tokenHash: hashToken(refreshToken),
      expiresAt: new Date(Date.now() + REFRESH_TOKEN_LIFETIME),
    });
  }

  async register(input: RegisterInput): Promise<AuthUserResponse> {
    const existingUser = await this.repository.findByEmail(input.email);

    if (existingUser) {
      throw new AppError(409, "Email already registered");
    }

    const hashedPassword = await hashPassword(input.password);

    try {
      const user = await this.repository.createUser(input, hashedPassword);

      return this.toAuthUser(user);
    } catch (error) {
      // Unique index race condition protection.
      if (
        error &&
        typeof error === "object" &&
        "code" in error &&
        error.code === 11000
      ) {
        throw new AppError(409, "Email already registered");
      }

      throw error;
    }
  }

  async login(input: LoginInput): Promise<LoginResult> {
    const user = await this.repository.findByEmailWithPassword(input.email);

    if (!user) {
      throw new AppError(401, "Invalid email or password");
    }

    const isValid = await comparePassword(input.password, user.password);

    if (!isValid) {
      throw new AppError(401, "Invalid email or password");
    }

    const userId = user._id.toString();

    const accessToken = generateAccessToken(userId);

    const refreshToken = generateRefreshToken(userId);

    await this.createRefreshSession(userId, refreshToken);

    return {
      user: this.toAuthUser(user),
      accessToken,
      refreshToken,
    };
  }

  async refresh(oldRefreshToken: string): Promise<RefreshResult> {
    let payload;

    try {
      payload = verifyRefreshToken(oldRefreshToken);
    } catch {
      throw new AppError(401, "Invalid or expired refresh token");
    }

    if (!mongoose.Types.ObjectId.isValid(payload.sub)) {
      throw new AppError(401, "Invalid refresh token");
    }

    const oldTokenHash = hashToken(oldRefreshToken);

    const session = await this.repository.findActiveSession(oldTokenHash);

    if (!session) {
      throw new AppError(401, "Refresh session is invalid or revoked");
    }

    if (session.userId.toString() !== payload.sub) {
      throw new AppError(401, "Invalid refresh session");
    }

    // Rotate the old refresh token.
    const revoked = await this.repository.revokeSession(oldTokenHash);

    if (!revoked) {
      throw new AppError(401, "Refresh token already used");
    }

    const user = await this.repository.findUserById(payload.sub);

    if (!user) {
      throw new AppError(401, "User no longer exists");
    }

    const newAccessToken = generateAccessToken(user._id.toString());

    const newRefreshToken = generateRefreshToken(user._id.toString());

    await this.createRefreshSession(user._id.toString(), newRefreshToken);

    return {
      accessToken: newAccessToken,
      refreshToken: newRefreshToken,
    };
  }

  async logout(refreshToken: string | undefined) {
    if (!refreshToken) {
      return;
    }

    try {
      verifyRefreshToken(refreshToken);
    } catch {
      // Invalid token cannot be used to identify a session.
      return;
    }

    await this.repository.revokeSession(hashToken(refreshToken));
  }

  async getCurrentUser(userId: string): Promise<AuthUserResponse> {
    const user = await this.repository.findUserById(userId);

    if (!user) {
      throw new AppError(404, "User not found");
    }

    return this.toAuthUser(user);
  }
}
