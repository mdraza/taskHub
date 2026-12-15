import { Task } from "../models/task.model";

import {
  CreateTaskInput,
  UpdateTaskInput,
  TaskQuery,
} from "../types/task.types";

class TaskRepository {
  // 1. Find by title
  async findByTitle(title: string) {
    return Task.findOne({ title }).exec();
  }

  // 2. Create task
  async create(data: CreateTaskInput) {
    return await Task.create(data);
  }

  // 3. Get all tasks
  async findAll(filters: TaskQuery = {}) {
    return Task.find(filters).sort({ createdAt: -1 }).lean().exec();
  }

  // 4. Get task by ID
  async findById(id: string) {
    return Task.findById(id).lean().exec();
  }

  // 5. Update task
  async updateById(id: string, data: UpdateTaskInput) {
    return Task.findByIdAndUpdate(
      id,
      { $set: data },
      {
        new: true,
        runValidators: true,
      },
    ).exec();
  }

  // 6. Delete task
  async deleteById(id: string) {
    return Task.findByIdAndDelete(id).exec();
  }
}

export const taskRepository = new TaskRepository();
