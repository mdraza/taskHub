import { taskRepository } from "../repositories/task.repository";
import { CreateTaskInput } from "../types/task.types";
import { AppError } from "../utils/AppError";

class TaskService {
  async createTask(data: CreateTaskInput) {
    const title = data.title.trim();

    // Business rule: duplicate task not allowed
    const existingTask = await taskRepository.findByTitle(title);

    if (existingTask) {
      throw new AppError(409, "Task with this title already exists");
    }

    // Create task
    const task = await taskRepository.create({
      ...data,
      title,
    });

    return task;
  }
}

export const taskService = new TaskService();
