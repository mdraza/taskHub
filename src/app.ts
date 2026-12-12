// import express, { Request, Response } from "express";

// const app = express();

// // Global middleware
// app.use(express.json());

// // Health check route
// app.get("/health", (req: Request, res: Response) => {
//   res.status(200).json({
//     success: true,
//     message: "TaskHub API is running",
//   });
// });

// export default app;

import express from "express";

import taskRoutes from "./routes/task.routes";
import { errorHandler } from "./middlewares/error.middleware";
import { AppError } from "./utils/AppError";

const app = express();

// 1. Global middleware
app.use(express.json());

// 2. Health check
app.get("/health", (req, res) => {
  res.status(200).json({
    success: true,
    message: "TaskHub API is running",
  });
});

// 3. Application routes
app.use("/api/tasks", taskRoutes);

// 4. Handle unknown routes
app.use((req, res, next) => {
  next(new AppError(404, "Route not found"));
});

// 5. Centralized error middleware
app.use(errorHandler);

export default app;
