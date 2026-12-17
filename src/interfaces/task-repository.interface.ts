import type {
  TaskEntity,
  CreateTaskInput,
  UpdateTaskInput,
  TaskQuery,
} from "../types/task.types";

export interface ITaskRepository {
  findByTitle(title: string): Promise<TaskEntity | null>;

  create(data: CreateTaskInput): Promise<TaskEntity>;

  findAll(filters?: TaskQuery): Promise<TaskEntity[]>;

  findById(id: string): Promise<TaskEntity | null>;

  updateById(id: string, data: UpdateTaskInput): Promise<TaskEntity | null>;

  deleteById(id: string): Promise<TaskEntity | null>;

  completeById(id: string): Promise<TaskEntity | null>;
}
