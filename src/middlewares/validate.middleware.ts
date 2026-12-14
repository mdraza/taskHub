import { Request, Response, NextFunction } from "express";

import { ZodType } from "zod";

type ValidationSource = "body" | "params";

export const validate = (
  schema: ZodType,
  source: ValidationSource = "body",
) => {
  return (req: Request, res: Response, next: NextFunction): void => {
    const result = schema.safeParse(req[source]);

    if (!result.success) {
      next(result.error);
      return;
    }

    if (
      source === "body" &&
      typeof result.data === "object" &&
      result.data !== null &&
      "title" in result.data &&
      typeof result.data.title === "string" &&
      result.data.title.length < 10
    ) {
      res.status(400).json({
        success: false,
        message: "Task title must be at least 10 characters long",
      });
      return;
    }

    if (source === "body") {
      req.body = result.data;
    }

    next();
  };
};
