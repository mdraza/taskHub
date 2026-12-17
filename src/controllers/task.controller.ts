import { Request, Response } from "express";

import type { TaskService } from "../services/task.service";

import type {
  CreateTaskInput,
  UpdateTaskInput,
  TaskParams,
  TaskQuery,
} from "../types/task.types";

import { ApiResponse } from "../utils/ApiResponse";

export class TaskController {
  constructor(private readonly service: TaskService) {}

  // 1. Create Task
  createTask = async (req: Request, res: Response): Promise<void> => {
    const data: CreateTaskInput = res.locals.validated.body;

    const task = await this.service.createTask(data);

    res
      .status(201)
      .json(new ApiResponse(201, "Task created successfully", task));
  };

  // 2. Get All Tasks
  getAllTasks = async (req: Request, res: Response): Promise<void> => {
    const filters: TaskQuery = res.locals.validated.query;

    const tasks = await this.service.getAllTasks(filters);

    res.status(200).json(
      new ApiResponse(200, "Tasks fetched successfully", {
        count: tasks.length,
        tasks,
      }),
    );
  };

  // 3. Get Task By ID
  getTaskById = async (req: Request, res: Response): Promise<void> => {
    const { id }: TaskParams = res.locals.validated.params;

    const task = await this.service.getTaskById(id);

    res
      .status(200)
      .json(new ApiResponse(200, "Task fetched successfully", task));
  };

  // 4. Update Task
  updateTask = async (req: Request, res: Response): Promise<void> => {
    const { id }: TaskParams = res.locals.validated.params;

    const data: UpdateTaskInput = res.locals.validated.body;

    const task = await this.service.updateTask(id, data);

    res
      .status(200)
      .json(new ApiResponse(200, "Task updated successfully", task));
  };

  // 5. Delete Task
  deleteTask = async (req: Request, res: Response): Promise<void> => {
    const { id }: TaskParams = res.locals.validated.params;

    await this.service.deleteTask(id);

    res
      .status(200)
      .json(new ApiResponse(200, "Task deleted successfully", null));
  };

  // 6. Complete Task
  completeTask = async (req: Request, res: Response): Promise<void> => {
    const { id }: TaskParams = res.locals.validated.params;

    const task = await this.service.completeTask(id);

    res
      .status(200)
      .json(new ApiResponse(200, "Task completed successfully", task));
  };
}
