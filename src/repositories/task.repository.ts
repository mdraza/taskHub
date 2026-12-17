import { Task } from "../models/task.model";

import type {
  ITask,
  TaskEntity,
  CreateTaskInput,
  UpdateTaskInput,
  TaskQuery,
} from "../types/task.types";

import type { ITaskRepository } from "../interfaces/task-repository.interface";

import type { Types } from "mongoose";

type TaskRecord = ITask & {
  _id: Types.ObjectId;
};

export class TaskRepository implements ITaskRepository {
  // Convert MongoDB document to plain entity
  private toEntity(task: TaskRecord): TaskEntity {
    return {
      _id: task._id.toString(),
      title: task.title,
      description: task.description,
      status: task.status,
      priority: task.priority,
      createdAt: task.createdAt,
      updatedAt: task.updatedAt,
    };
  }

  // 1. Find by title
  async findByTitle(title: string): Promise<TaskEntity | null> {
    const task = await Task.findOne({ title }).lean().exec();

    return task ? this.toEntity(task) : null;
  }

  // 2. Create
  async create(data: CreateTaskInput): Promise<TaskEntity> {
    const task = await Task.create(data);

    return this.toEntity(task);
  }

  // 3. Get all
  async findAll(filters: TaskQuery = {}): Promise<TaskEntity[]> {
    const tasks = await Task.find(filters)
      .sort({ createdAt: -1 })
      .lean()
      .exec();

    return tasks.map((task) => this.toEntity(task));
  }

  // 4. Get by ID
  async findById(id: string): Promise<TaskEntity | null> {
    const task = await Task.findById(id).lean().exec();

    return task ? this.toEntity(task) : null;
  }

  // 5. Update
  async updateById(
    id: string,
    data: UpdateTaskInput,
  ): Promise<TaskEntity | null> {
    const task = await Task.findByIdAndUpdate(
      id,
      { $set: data },
      {
        new: true,
        runValidators: true,
      },
    )
      .lean()
      .exec();

    return task ? this.toEntity(task) : null;
  }

  // 6. Delete
  async deleteById(id: string): Promise<TaskEntity | null> {
    const task = await Task.findByIdAndDelete(id).lean().exec();

    return task ? this.toEntity(task) : null;
  }

  // 7. Complete task atomically
  async completeById(id: string): Promise<TaskEntity | null> {
    const task = await Task.findOneAndUpdate(
      {
        _id: id,
        status: {
          $in: ["pending", "in-progress"],
        },
      },
      {
        $set: {
          status: "completed",
        },
      },
      {
        new: true,
        runValidators: true,
      },
    )
      .lean()
      .exec();

    return task ? this.toEntity(task) : null;
  }
}
