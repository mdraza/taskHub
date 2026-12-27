import jwt, { type JwtPayload } from "jsonwebtoken";
import crypto from "crypto";

import { env } from "../config/env";

export interface AccessTokenPayload extends JwtPayload {
  sub: string;
  type: "access";
}

export interface RefreshTokenPayload extends JwtPayload {
  sub: string;
  type: "refresh";
  jti: string;
}

export function generateAccessToken(userId: string) {
  return jwt.sign(
    {
      sub: userId,
      type: "access",
    },
    env.JWT_ACCESS_SECRET,
    {
      expiresIn: "15m",
    },
  );
}

export function generateRefreshToken(userId: string) {
  const jti = crypto.randomUUID();

  const token = jwt.sign(
    {
      sub: userId,
      type: "refresh",
      jti,
    },
    env.JWT_REFRESH_SECRET,
    {
      expiresIn: "7d",
    },
  );

  return token;
}

export function verifyAccessToken(token: string): AccessTokenPayload {
  const payload = jwt.verify(token, env.JWT_ACCESS_SECRET);

  if (
    typeof payload === "string" ||
    payload.type !== "access" ||
    typeof payload.sub !== "string"
  ) {
    throw new Error("Invalid access token");
  }

  return payload as AccessTokenPayload;
}

export function verifyRefreshToken(token: string): RefreshTokenPayload {
  const payload = jwt.verify(token, env.JWT_REFRESH_SECRET);

  if (
    typeof payload === "string" ||
    payload.type !== "refresh" ||
    typeof payload.sub !== "string" ||
    typeof payload.jti !== "string"
  ) {
    throw new Error("Invalid refresh token");
  }

  return payload as RefreshTokenPayload;
}

export function hashToken(token: string): string {
  return crypto.createHash("sha256").update(token).digest("hex");
}
