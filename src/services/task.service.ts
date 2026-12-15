import { taskRepository } from "../repositories/task.repository";
import {
  CreateTaskInput,
  UpdateTaskInput,
  TaskQuery,
} from "../types/task.types";
import { AppError } from "../utils/AppError";

class TaskService {
  // 1. Create Task
  async createTask(data: CreateTaskInput) {
    const title = data.title.trim();

    const existingTask = await taskRepository.findByTitle(title);

    if (existingTask) {
      throw new AppError(409, "Task with this title already exists");
    }

    return taskRepository.create({
      ...data,
      title,
    });
  }

  // 2. Get All Tasks
  async getAllTasks(filters: TaskQuery = {}) {
    return taskRepository.findAll(filters);
  }

  // 3. Get Task By ID
  async getTaskById(id: string) {
    const task = await taskRepository.findById(id);

    if (!task) {
      throw new AppError(404, "Task not found", "TASK_NOT_FOUND");
    }

    return task;
  }

  // 4. Update Task
  async updateTask(id: string, data: UpdateTaskInput) {
    const task = await this.getTaskById(id);

    // Check duplicate title only if title changes
    if (data.title !== undefined && data.title.trim() !== task.title) {
      const title = data.title.trim();

      const existingTask = await taskRepository.findByTitle(title);

      if (existingTask && existingTask._id.toString() !== id) {
        throw new AppError(
          409,
          "Task with this title already exists",
          "DUPLICATE_TASK",
        );
      }

      data = {
        ...data,
        title,
      };
    }

    const updatedTask = await taskRepository.updateById(id, data);

    if (!updatedTask) {
      throw new AppError(404, "Task not found");
    }

    return updatedTask;
  }

  // 5. Delete Task
  async deleteTask(id: string) {
    const deletedTask = await taskRepository.deleteById(id);
    console.log("Deleted Task:", deletedTask);

    if (deletedTask?.priority === "high") {
      throw new AppError(400, "Cannot delete a high priority task");
    }

    if (!deletedTask) {
      throw new AppError(404, "Task not found");
    }
  }
}

export const taskService = new TaskService();
