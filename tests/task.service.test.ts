import { test } from "node:test";
import assert from "node:assert/strict";

import { TaskService } from "../src/services/task.service";

import { MockTaskRepository } from "./mocks/mock-task.repository";

import { AppError } from "../src/utils/AppError";

function setup() {
  const repository = new MockTaskRepository();

  const service = new TaskService(repository);

  return { repository, service };
}

// Test 1: Create task
test("should create a task", async () => {
  const { service } = setup();

  const task = await service.createTask({
    title: "Learn SOLID",
    priority: "high",
  });

  assert.equal(task.title, "Learn SOLID");
  assert.equal(task.status, "pending");
  assert.equal(task.priority, "high");
});

// Test 2: Duplicate task
test("should reject duplicate task", async () => {
  const { service } = setup();

  await service.createTask({
    title: "Learn SOLID",
    priority: "high",
  });

  await assert.rejects(
    () =>
      service.createTask({
        title: "Learn SOLID",
        priority: "medium",
      }),
    (error: unknown) =>
      error instanceof AppError &&
      error.statusCode === 409 &&
      error.code === "DUPLICATE_TASK",
  );
});

// Test 3: Complete task
test("should complete a pending task", async () => {
  const { service } = setup();

  const task = await service.createTask({
    title: "Learn DI",
    priority: "high",
  });

  const completedTask = await service.completeTask(task._id);

  assert.equal(completedTask.status, "completed");
});

// Test 4: Already completed
test("should reject repeated completion", async () => {
  const { service } = setup();

  const task = await service.createTask({
    title: "Learn DIP",
    priority: "medium",
  });

  await service.completeTask(task._id);

  await assert.rejects(
    () => service.completeTask(task._id),
    (error: unknown) =>
      error instanceof AppError &&
      error.statusCode === 409 &&
      error.code === "TASK_ALREADY_COMPLETED",
  );
});

// Test 5: Task not found
test("should reject missing task", async () => {
  const { service } = setup();

  await assert.rejects(
    () => service.completeTask("000000000000000000000001"),
    (error: unknown) =>
      error instanceof AppError &&
      error.statusCode === 404 &&
      error.code === "TASK_NOT_FOUND",
  );
});

// Test 6: Two completion attempts
test("only one completion should succeed", async () => {
  const { service } = setup();

  const task = await service.createTask({
    title: "Learn Concurrency",
    priority: "high",
  });

  const results = await Promise.allSettled([
    service.completeTask(task._id),
    service.completeTask(task._id),
  ]);

  const successful = results.filter((result) => result.status === "fulfilled");

  const failed = results.filter((result) => result.status === "rejected");

  assert.equal(successful.length, 1);
  assert.equal(failed.length, 1);

  const failure = failed[0];

  if (failure?.status === "rejected") {
    assert.ok(failure.reason instanceof AppError);

    assert.equal(failure.reason.code, "TASK_ALREADY_COMPLETED");
  }

  const finalTask = await service.getTaskById(task._id);

  assert.equal(finalTask.status, "completed");
});

test("should return task by id", async () => {
  // Arrange
  const { service } = setup();

  const createdTask = await service.createTask({
    title: "Learn Unit Testing",
    priority: "high",
  });

  // Act
  const task = await service.getTaskById(createdTask._id);

  // Assert
  assert.equal(task._id, createdTask._id);

  assert.equal(task.title, "Learn Unit Testing");
});

test("should update task priority", async () => {
  const { service } = setup();

  const task = await service.createTask({
    title: "Learn Architecture",
    priority: "low",
  });

  const updatedTask = await service.updateTask(task._id, {
    priority: "high",
  });

  assert.equal(updatedTask.priority, "high");

  assert.equal(updatedTask.title, task.title);
});

test("should delete an existing task", async () => {
  const { service } = setup();

  const task = await service.createTask({
    title: "Learn Delete Operation",
    priority: "medium",
  });

  await service.deleteTask(task._id);

  await assert.rejects(
    () => service.getTaskById(task._id),

    (error: unknown) => error instanceof AppError && error.statusCode === 404,
  );
});

test("should reject duplicate title during update", async () => {
  const { service } = setup();

  await service.createTask({
    title: "Task One",
    priority: "high",
  });

  const secondTask = await service.createTask({
    title: "Task Two",
    priority: "medium",
  });

  await assert.rejects(
    () =>
      service.updateTask(secondTask._id, {
        title: "Task One",
      }),

    (error: unknown) => error instanceof AppError && error.statusCode === 409,
  );
});
