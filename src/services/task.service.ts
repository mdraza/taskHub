import type { ITaskRepository } from "../interfaces/task-repository.interface";

import type {
  CreateTaskInput,
  UpdateTaskInput,
  TaskQuery,
} from "../types/task.types";

import { AppError } from "../utils/AppError";

export class TaskService {
  // Constructor-based Dependency Injection
  constructor(private readonly repository: ITaskRepository) {}

  // 1. Create Task
  async createTask(data: CreateTaskInput) {
    const title = data.title.trim();

    const existingTask = await this.repository.findByTitle(title);

    if (existingTask) {
      throw new AppError(
        409,
        "Task with this title already exists",
        "DUPLICATE_TASK",
      );
    }

    return this.repository.create({
      ...data,
      title,
    });
  }

  // 2. Get All Tasks
  async getAllTasks(filters: TaskQuery = {}) {
    return this.repository.findAll(filters);
  }

  // 3. Get Task By ID
  async getTaskById(id: string) {
    const task = await this.repository.findById(id);

    if (!task) {
      throw new AppError(404, "Task not found", "TASK_NOT_FOUND");
    }

    return task;
  }

  // 4. Update Task
  async updateTask(id: string, data: UpdateTaskInput) {
    const task = await this.getTaskById(id);

    if (data.title !== undefined) {
      const title = data.title.trim();

      if (title !== task.title) {
        const existingTask = await this.repository.findByTitle(title);

        if (existingTask && existingTask._id !== task._id) {
          throw new AppError(
            409,
            "Task with this title already exists",
            "DUPLICATE_TASK",
          );
        }
      }

      data = {
        ...data,
        title,
      };
    }

    const updatedTask = await this.repository.updateById(id, data);

    if (!updatedTask) {
      throw new AppError(404, "Task not found", "TASK_NOT_FOUND");
    }

    return updatedTask;
  }

  // 5. Delete Task
  async deleteTask(id: string) {
    const deletedTask = await this.repository.deleteById(id);

    if (!deletedTask) {
      throw new AppError(404, "Task not found", "TASK_NOT_FOUND");
    }
  }

  // 6. Complete Task
  async completeTask(id: string) {
    // Atomic conditional update
    const completedTask = await this.repository.completeById(id);

    if (completedTask) {
      return completedTask;
    }

    // Identify why the update failed
    const task = await this.getTaskById(id);

    if (task.status === "completed") {
      throw new AppError(
        409,
        "Task is already completed",
        "TASK_ALREADY_COMPLETED",
      );
    }

    throw new AppError(
      409,
      "Task cannot be completed",
      "INVALID_TASK_TRANSITION",
    );
  }
}
