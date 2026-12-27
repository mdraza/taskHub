import { Request, Response, NextFunction } from "express";

import mongoose from "mongoose";

import { verifyAccessToken } from "../utils/jwt";
import { AppError } from "../utils/AppError";

declare global {
  namespace Express {
    interface Request {
      user?: {
        id: string;
      };
    }
  }
}

export function authenticate(req: Request, res: Response, next: NextFunction) {
  try {
    const authorization = req.headers.authorization;

    if (!authorization?.startsWith("Bearer ")) {
      throw new AppError(401, "Authentication required");
    }

    const token = authorization.slice(7);

    if (!token) {
      throw new AppError(401, "Access token required");
    }

    const payload = verifyAccessToken(token);

    if (!mongoose.Types.ObjectId.isValid(payload.sub)) {
      throw new AppError(401, "Invalid access token");
    }

    req.user = {
      id: payload.sub,
    };

    next();
  } catch (error) {
    next(
      error instanceof AppError
        ? error
        : new AppError(401, "Invalid or expired access token"),
    );
  }
}
