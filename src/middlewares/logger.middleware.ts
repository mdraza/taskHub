import { randomUUID } from "node:crypto";

import type { Request, Response, NextFunction } from "express";

export function requestLogger(req: Request, res: Response, next: NextFunction) {
  const requestId = randomUUID();

  const startTime = performance.now();

  res.locals.requestId = requestId;

  res.setHeader("X-Request-Id", requestId);

  console.info(
    JSON.stringify({
      level: "info",
      event: "request_started",
      requestId,
      method: req.method,
      path: req.path,
      timestamp: new Date().toISOString(),
    }),
  );

  res.on("finish", () => {
    const duration = Math.round(performance.now() - startTime);

    console.info(
      JSON.stringify({
        level: "info",
        event: "request_completed",
        requestId,
        method: req.method,
        path: req.path,
        statusCode: res.statusCode,
        durationMs: duration,
        timestamp: new Date().toISOString(),
      }),
    );
  });

  next();
}
