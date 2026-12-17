import { randomBytes } from "node:crypto";

import type { ITaskRepository } from "../../src/interfaces/task-repository.interface";

import type {
  TaskEntity,
  CreateTaskInput,
  UpdateTaskInput,
  TaskQuery,
} from "../../src/types/task.types";

export class MockTaskRepository implements ITaskRepository {
  private tasks = new Map<string, TaskEntity>();

  // 1. Find by title
  async findByTitle(title: string) {
    const task = [...this.tasks.values()].find((item) => item.title === title);

    return task ? structuredClone(task) : null;
  }

  // 2. Create
  async create(data: CreateTaskInput): Promise<TaskEntity> {
    const task: TaskEntity = {
      _id: randomBytes(12).toString("hex"),
      title: data.title,
      description: data.description,
      priority: data.priority,
      status: "pending",
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    this.tasks.set(task._id, task);

    return structuredClone(task);
  }

  // 3. Get all
  async findAll(filters: TaskQuery = {}) {
    const tasks = [...this.tasks.values()]
      .filter((task) => {
        if (filters.status && task.status !== filters.status) {
          return false;
        }

        if (filters.priority && task.priority !== filters.priority) {
          return false;
        }

        return true;
      })
      .sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());

    return structuredClone(tasks);
  }

  // 4. Get by ID
  async findById(id: string) {
    const task = this.tasks.get(id);

    return task ? structuredClone(task) : null;
  }

  // 5. Update
  async updateById(id: string, data: UpdateTaskInput) {
    const task = this.tasks.get(id);

    if (!task) {
      return null;
    }

    const updatedTask: TaskEntity = {
      ...task,
      ...data,
      updatedAt: new Date(),
    };

    this.tasks.set(id, updatedTask);

    return structuredClone(updatedTask);
  }

  // 6. Delete
  async deleteById(id: string) {
    const task = this.tasks.get(id);

    if (!task) {
      return null;
    }

    this.tasks.delete(id);

    return structuredClone(task);
  }

  // 7. Complete
  async completeById(id: string) {
    const task = this.tasks.get(id);

    if (!task) {
      return null;
    }

    if (task.status !== "pending" && task.status !== "in-progress") {
      return null;
    }

    const completedTask: TaskEntity = {
      ...task,
      status: "completed",
      updatedAt: new Date(),
    };

    this.tasks.set(id, completedTask);

    return structuredClone(completedTask);
  }
}
