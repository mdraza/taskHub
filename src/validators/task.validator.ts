import { z } from "zod";

const titleSchema = z
  .string()
  .trim()
  .min(3, "Title must be at least 3 characters")
  .max(100, "Title cannot exceed 100 characters");

const descriptionSchema = z
  .string()
  .trim()
  .max(500, "Description cannot exceed 500 characters");

const prioritySchema = z.enum(["low", "medium", "high"]);

const statusSchema = z.enum(["pending", "in-progress", "completed"]);

// 1. Create Task
export const createTaskSchema = z.strictObject({
  title: titleSchema,
  description: descriptionSchema.optional(),
  priority: prioritySchema.default("medium"),
});

// 2. Update Task
export const updateTaskSchema = z
  .strictObject({
    title: titleSchema.optional(),
    description: descriptionSchema.optional(),
    priority: prioritySchema.optional(),
    status: statusSchema.optional(),
  })
  .refine((data) => Object.keys(data).length > 0, {
    message: "At least one field is required",
  });

// 3. Params Validation
export const taskIdSchema = z.strictObject({
  id: z.string().regex(/^[a-fA-F0-9]{24}$/, "Invalid task ID"),
});

// 4. Query Validation
export const taskQuerySchema = z.strictObject({
  status: statusSchema.optional(),
  priority: prioritySchema.optional(),
});
