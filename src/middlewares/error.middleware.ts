import { Request, Response, NextFunction } from "express";

import mongoose from "mongoose";
import { ZodError } from "zod";

import { AppError } from "../utils/AppError";
import { env } from "../config/env";

export const errorHandler = (
  error: unknown,
  req: Request,
  res: Response,
  next: NextFunction,
): void => {
  if (res.headersSent) {
    next(error);
    return;
  }

  let statusCode = 500;
  let message = "Internal server error";
  let code = "INTERNAL_SERVER_ERROR";
  let details: unknown;

  // 1. Custom application errors
  if (error instanceof AppError) {
    statusCode = error.statusCode;
    message = error.message;
    code = error.code;
    details = error.details;
  }

  // 2. Zod validation errors
  else if (error instanceof ZodError) {
    statusCode = 400;
    message = "Validation failed";
    code = "VALIDATION_ERROR";

    details = error.issues.map((issue) => ({
      field: issue.path.join(".") || "request",
      message: issue.message,
    }));
  }

  // 3. Mongoose validation errors
  else if (error instanceof mongoose.Error.ValidationError) {
    statusCode = 400;
    message = "Database validation failed";
    code = "DATABASE_VALIDATION_ERROR";

    details = Object.values(error.errors).map((item) => ({
      field: item.path,
      message: "Invalid field value",
    }));
  }

  // 4. Mongoose casting errors
  else if (error instanceof mongoose.Error.CastError) {
    statusCode = 400;
    message = "Invalid field value";
    code = "INVALID_FIELD_VALUE";

    details = {
      field: error.path,
    };
  }

  // 5. MongoDB duplicate key errors
  else if (
    typeof error === "object" &&
    error !== null &&
    "code" in error &&
    error.code === 11000
  ) {
    statusCode = 409;
    message = "Task with this title already exists";
    code = "DUPLICATE_TASK";
  }

  // 6. Invalid JSON
  else if (
    error instanceof SyntaxError &&
    "type" in error &&
    error.type === "entity.parse.failed"
  ) {
    statusCode = 400;
    message = "Invalid JSON request body";
    code = "INVALID_JSON";
  }

  // 7. Payload too large
  else if (
    typeof error === "object" &&
    error !== null &&
    "type" in error &&
    error.type === "entity.too.large"
  ) {
    statusCode = 413;
    message = "Request payload is too large";
    code = "PAYLOAD_TOO_LARGE";
  }

  // 8. Server-side error logging
  if (statusCode >= 500) {
    console.error({
      requestId: res.locals.requestId,
      method: req.method,
      path: req.path,
      code,
      errorName: error instanceof Error ? error.name : "UnknownError",

      ...(env.NODE_ENV === "development" &&
        error instanceof Error && {
          stack: error.stack,
        }),
    });
  }

  // 9. Standardized error response
  res.status(statusCode).json({
    success: false,
    statusCode,
    message,
    code,
    timestamp: new Date().toISOString(),
    requestId: res.locals.requestId,

    ...(details !== undefined && {
      details,
    }),

    ...(env.NODE_ENV === "development" &&
      error instanceof Error && {
        stack: error.stack,
      }),
  });
};
