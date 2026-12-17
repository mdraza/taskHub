import mongoose from "mongoose";

import { MongoMemoryServer } from "mongodb-memory-server";
import { Task } from "../../src/models/task.model";

let mongoServer: MongoMemoryServer | undefined;

// 1. Start test database
export async function connectTestDB() {
  mongoServer = await MongoMemoryServer.create();

  const uri = mongoServer.getUri();

  await mongoose.connect(uri);

  // Ensure indexes are available before testing
  await Task.createIndexes();
}

// 2. Clear test data
export async function clearTestDB() {
  const collections = mongoose.connection.collections;

  for (const collection of Object.values(collections)) {
    await collection.deleteMany({});
  }
}

// 3. Stop test database
export async function disconnectTestDB() {
  try {
    await mongoose.disconnect();
  } finally {
    await mongoServer?.stop();

    mongoServer = undefined;
  }
}
