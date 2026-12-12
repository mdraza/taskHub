import { Request, Response } from "express";
import { taskService } from "../services/task.service";
import { CreateTaskInput } from "../types/task.types";

class TaskController {
  createTask = async (
    req: Request<{}, {}, CreateTaskInput>,
    res: Response,
  ): Promise<void> => {
    const data = req.body;

    const task = await taskService.createTask(data);

    res.status(201).json({
      success: true,
      message: "Task created successfully",
      data: task,
    });
  };
}

export const taskController = new TaskController();
