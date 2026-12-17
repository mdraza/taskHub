import { test, before, after, beforeEach } from "node:test";

import assert from "node:assert/strict";

import { TaskRepository } from "../src/repositories/task.repository";

import {
  connectTestDB,
  clearTestDB,
  disconnectTestDB,
} from "./helpers/test-db";

const repository = new TaskRepository();

// Runs once before all tests
before(async () => {
  await connectTestDB();
});

// Runs before every test
beforeEach(async () => {
  await clearTestDB();
});

// Runs once after all tests
after(async () => {
  await disconnectTestDB();
});

// Test 1: Create and find task
test("repository should create and find task", async () => {
  const createdTask = await repository.create({
    title: "Learn Repository Testing",
    priority: "high",
  });

  const task = await repository.findById(createdTask._id);

  assert.ok(task);

  assert.equal(task?.title, createdTask.title);

  assert.equal(task?.status, "pending");

  assert.equal(typeof task?._id, "string");
});

// Test 2: Missing task
test("repository should return null for missing task", async () => {
  const task = await repository.findById("000000000000000000000001");

  assert.equal(task, null);
});

// Test 3: Filter tasks
test("repository should filter tasks by priority", async () => {
  await repository.create({
    title: "High Priority Task",
    priority: "high",
  });

  await repository.create({
    title: "Low Priority Task",
    priority: "low",
  });

  const tasks = await repository.findAll({
    priority: "high",
  });

  assert.equal(tasks.length, 1);

  assert.equal(tasks[0]?.priority, "high");
});

// Test 4: Unique index
test("repository should reject duplicate title", async () => {
  await repository.create({
    title: "Unique Task",
    priority: "high",
  });

  await assert.rejects(
    () =>
      repository.create({
        title: "Unique Task",
        priority: "low",
      }),

    (error: unknown) => {
      return (
        typeof error === "object" &&
        error !== null &&
        "code" in error &&
        error.code === 11000
      );
    },
  );
});

// Test 5: Atomic completion
test("repository should complete task only once", async () => {
  const task = await repository.create({
    title: "Atomic Update",
    priority: "high",
  });

  const results = await Promise.all([
    repository.completeById(task._id),
    repository.completeById(task._id),
  ]);

  const successful = results.filter((result) => result !== null);

  const failed = results.filter((result) => result === null);

  assert.equal(successful.length, 1);

  assert.equal(failed.length, 1);

  const finalTask = await repository.findById(task._id);

  assert.equal(finalTask?.status, "completed");
});
