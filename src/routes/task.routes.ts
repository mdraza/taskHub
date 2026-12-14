import { Router } from "express";
import { taskController } from "../controllers/task.controller";

import {
  createTaskSchema,
  updateTaskSchema,
  taskIdSchema,
} from "../validators/task.validator";

import { validate } from "../middlewares/validate.middleware";
import { asyncHandler } from "../utils/asyncHandler";

const router = Router();

// 1. Create Task
router.post(
  "/",
  validate(createTaskSchema),
  asyncHandler(taskController.createTask),
);

// 2. Get All Tasks
router.get("/", asyncHandler(taskController.getAllTasks));

// 3. Get Task By ID
router.get(
  "/:id",
  validate(taskIdSchema, "params"),
  asyncHandler(taskController.getTaskById as any),
);

// 4. Update Task
router.patch(
  "/:id",
  validate(taskIdSchema, "params"),
  validate(updateTaskSchema, "body"),
  asyncHandler(taskController.updateTask as any),
);

// 5. Delete Task
router.delete(
  "/:id",
  validate(taskIdSchema, "params"),
  asyncHandler(taskController.deleteTask as any),
);

export default router;
