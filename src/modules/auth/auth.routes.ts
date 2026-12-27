import { Router } from "express";

import { AuthController } from "./auth.controller";

import { registerSchema, loginSchema } from "./auth.validation";

import { validate } from "../../middlewares/validate.middleware";

import { authenticate } from "../../middlewares/auth.middleware";

const router = Router();

const controller = new AuthController();

// Public routes
router.post("/register", validate(registerSchema), controller.register);

router.post("/login", validate(loginSchema), controller.login);

// Cookie-based session routes
router.post("/refresh", controller.refresh);

router.post("/logout", controller.logout);

// Protected route
router.get("/me", authenticate, controller.me);

export default router;
