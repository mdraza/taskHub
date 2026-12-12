import app from "./app";
import { env } from "./config/env";
import { connectDB } from "./config/db";

const startServer = async (): Promise<void> => {
  try {
    // Step 1: Connect database
    await connectDB();

    // Step 2: Start HTTP server
    const server = app.listen(env.PORT, () => {
      console.log(`TaskHub API running on http://localhost:${env.PORT}`);
    });

    server.on("error", (error) => {
      console.error("HTTP server error:", error);
      process.exit(1);
    });
  } catch (error) {
    console.error("Failed to start server:", error);

    process.exit(1);
  }
};

startServer();
