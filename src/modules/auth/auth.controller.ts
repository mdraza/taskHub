import { Request, Response, NextFunction } from "express";

import { AuthService } from "./auth.service";
import { AuthRepository } from "./auth.repository";

import { AppError } from "../../utils/AppError";
import { env } from "../../config/env";

const authService = new AuthService(new AuthRepository());

const refreshCookieName = "refreshToken";

const refreshCookieOptions = {
  httpOnly: true,
  secure: env.NODE_ENV === "production",
  sameSite: "lax" as const,
  path: "/api/auth",
};

export class AuthController {
  register = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const user = await authService.register(res.locals.validated.body);

      res.status(201).json({
        success: true,
        message: "Registration successful",
        data: user,
      });
    } catch (error) {
      next(error);
    }
  };

  login = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const result = await authService.login(res.locals.validated.body);

      res.cookie(refreshCookieName, result.refreshToken, {
        ...refreshCookieOptions,
        maxAge: 7 * 24 * 60 * 60 * 1000,
      });

      res.status(200).json({
        success: true,
        message: "Login successful",
        data: {
          user: result.user,
          accessToken: result.accessToken,
        },
      });
    } catch (error) {
      next(error);
    }
  };

  refresh = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const refreshToken = req.cookies?.[refreshCookieName];

      if (!refreshToken) {
        throw new AppError(401, "Refresh token required");
      }

      const result = await authService.refresh(refreshToken);

      res.cookie(refreshCookieName, result.refreshToken, {
        ...refreshCookieOptions,
        maxAge: 7 * 24 * 60 * 60 * 1000,
      });

      res.status(200).json({
        success: true,
        message: "Token refreshed successfully",
        data: {
          accessToken: result.accessToken,
        },
      });
    } catch (error) {
      next(error);
    }
  };

  logout = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const refreshToken = req.cookies?.[refreshCookieName];

      await authService.logout(refreshToken);

      res.clearCookie(refreshCookieName, refreshCookieOptions);

      res.status(200).json({
        success: true,
        message: "Logout successful",
        data: null,
      });
    } catch (error) {
      next(error);
    }
  };

  me = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const userId = (req as Request & { user?: { id?: string } }).user?.id;

      if (!userId) {
        throw new AppError(401, "Authentication required");
      }

      const user = await authService.getCurrentUser(userId);

      res.status(200).json({
        success: true,
        message: "User fetched successfully",
        data: user,
      });
    } catch (error) {
      next(error);
    }
  };
}
