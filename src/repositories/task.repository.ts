import { Task } from "../models/task.model";
import { CreateTaskInput } from "../types/task.types";

class TaskRepository {
  async findByTitle(title: string) {
    console.log("4. Repository - findByTitle");
    return Task.findOne({ title }).exec();
  }

  async create(data: CreateTaskInput) {
    return Task.create(data);
  }
}

export const taskRepository = new TaskRepository();
