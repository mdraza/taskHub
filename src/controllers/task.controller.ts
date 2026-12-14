import { Request, Response } from "express";
import { taskService } from "../services/task.service";

import {
  CreateTaskInput,
  UpdateTaskInput,
  TaskParams,
} from "../types/task.types";

class TaskController {
  // 1. Create Task
  createTask = async (
    req: Request<{}, {}, CreateTaskInput>,
    res: Response,
  ): Promise<void> => {
    const task = await taskService.createTask(req.body);

    res.status(201).json({
      success: true,
      message: "Task created successfully",
      data: task,
    });
  };

  // 2. Get All Tasks
  getAllTasks = async (req: Request, res: Response): Promise<void> => {
    const tasks = await taskService.getAllTasks();

    res.status(200).json({
      success: true,
      count: tasks.length,
      data: tasks,
    });
  };

  // 3. Get Task By ID
  getTaskById = async (
    req: Request<TaskParams>,
    res: Response,
  ): Promise<void> => {
    const { id } = req.params;

    const task = await taskService.getTaskById(id);

    res.status(200).json({
      success: true,
      data: task,
    });
  };

  // 4. Update Task
  updateTask = async (
    req: Request<TaskParams, {}, UpdateTaskInput>,
    res: Response,
  ): Promise<void> => {
    const { id } = req.params;

    const task = await taskService.updateTask(id, req.body);

    res.status(200).json({
      success: true,
      message: "Task updated successfully",
      data: task,
    });
  };

  // 5. Delete Task
  deleteTask = async (
    req: Request<TaskParams>,
    res: Response,
  ): Promise<void> => {
    const { id } = req.params;

    await taskService.deleteTask(id);

    res.status(200).json({
      success: true,
      message: "Task deleted successfully",
    });
  };
}

export const taskController = new TaskController();
