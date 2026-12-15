import { Router } from "express";

import { taskController } from "../controllers/task.controller";

import {
  createTaskSchema,
  updateTaskSchema,
  taskIdSchema,
  taskQuerySchema,
} from "../validators/task.validator";

import { validate } from "../middlewares/validate.middleware";
import { asyncHandler } from "../utils/asyncHandler";

const router = Router();

// Create
router.post(
  "/",
  validate(createTaskSchema, "body"),
  asyncHandler(taskController.createTask),
);

// Get All
router.get(
  "/",
  validate(taskQuerySchema, "query"),
  asyncHandler(taskController.getAllTasks),
);

// Get By ID
router.get(
  "/:id",
  validate(taskIdSchema, "params"),
  asyncHandler(taskController.getTaskById),
);

// Update
router.patch(
  "/:id",
  validate(taskIdSchema, "params"),
  validate(updateTaskSchema, "body"),
  asyncHandler(taskController.updateTask),
);

// Delete
router.delete(
  "/:id",
  validate(taskIdSchema, "params"),
  asyncHandler(taskController.deleteTask),
);

export default router;
