import express from "express";
import cors from "cors";

import taskRoutes from "./routes/task.routes";
import { requestLogger } from "./middlewares/logger.middleware";
import { errorHandler } from "./middlewares/error.middleware";
import { AppError } from "./utils/AppError";
import { ApiResponse } from "./utils/ApiResponse";
import cookieParser from "cookie-parser";
import authRoutes from "./modules/auth/auth.routes";

const app = express();

// CORS Configuration
app.use(
  cors({
    origin: process.env.FRONTEND_URL,
    methods: ["GET", "POST", "PUT", "PATCH", "DELETE"],
    allowedHeaders: ["Content-Type", "Authorization"],
    credentials: true,
  }),
);

app.use(express.json());

app.use(cookieParser());

app.use("/api/auth", authRoutes);

// 1. Request logging
app.use(requestLogger);

// 2. JSON body parser
app.use(
  express.json({
    limit: "100kb",
  }),
);

// 3. Health check
app.get("/health", (req, res) => {
  res.status(200).json(new ApiResponse(200, "TaskHub API is running", null));
});

// 4. Application routes
app.use("/api/tasks", taskRoutes);

// 5. Unknown route handling
app.use((req, res, next) => {
  next(new AppError(404, "Route not found", "ROUTE_NOT_FOUND"));
});

// 6. Centralized error handler
app.use(errorHandler);

export default app;
