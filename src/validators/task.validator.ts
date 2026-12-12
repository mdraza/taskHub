import { z } from "zod";

export const createTaskSchema = z.strictObject({
  title: z
    .string()
    .trim()
    .min(3, "Title must be at least 3 characters")
    .max(100, "Title cannot exceed 100 characters"),

  description: z
    .string()
    .trim()
    .max(500, "Description cannot exceed 500 characters")
    .optional(),

  priority: z.enum(["low", "medium", "high"]).default("medium"),
});
