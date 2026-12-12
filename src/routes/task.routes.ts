import { Router } from "express";

import { taskController } from "../controllers/task.controller";
import { createTaskSchema } from "../validators/task.validator";
import { validate } from "../middlewares/validate.middleware";
import { asyncHandler } from "../utils/asyncHandler";

const router = Router();

router.post(
  "/",
  validate(createTaskSchema),
  asyncHandler(taskController.createTask),
);

export default router;
