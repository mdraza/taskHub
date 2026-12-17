import { test, before, after, beforeEach } from "node:test";

import assert from "node:assert/strict";

import request from "supertest";

import app from "../src/app";

import {
  connectTestDB,
  clearTestDB,
  disconnectTestDB,
} from "./helpers/test-db";

before(async () => {
  await connectTestDB();
});

beforeEach(async () => {
  await clearTestDB();
});

after(async () => {
  await disconnectTestDB();
});

async function createTask(title = "Learn Testing") {
  const response = await request(app)
    .post("/api/tasks")
    .send({
      title,
      priority: "high",
    })
    .expect(201);

  return response.body.data;
}

test("POST /api/tasks should create task", async () => {
  const response = await request(app)
    .post("/api/tasks")
    .send({
      title: "Learn Supertest",
      priority: "high",
    })
    .expect(201);

  assert.equal(response.body.success, true);

  assert.equal(response.body.data.title, "Learn Supertest");

  assert.equal(response.body.data.status, "pending");

  assert.ok(response.body.data._id);
});

test("POST /api/tasks should reject invalid body", async () => {
  const response = await request(app)
    .post("/api/tasks")
    .send({
      priority: "invalid",
    })
    .expect(400);

  assert.equal(response.body.success, false);
});

test("POST /api/tasks should reject duplicate title", async () => {
  await createTask("Unique Task");

  const response = await request(app)
    .post("/api/tasks")
    .send({
      title: "Unique Task",
      priority: "medium",
    })
    .expect(409);

  assert.equal(response.body.success, false);
});

test("GET /api/tasks should return all tasks", async () => {
  await createTask("Task One");

  await createTask("Task Two");

  const response = await request(app).get("/api/tasks").expect(200);

  assert.equal(response.body.data.count, 2);

  assert.equal(response.body.data.tasks.length, 2);
});

test("GET /api/tasks/:id should return task", async () => {
  const task = await createTask();

  const response = await request(app).get(`/api/tasks/${task._id}`).expect(200);

  assert.equal(response.body.data._id, task._id);
});

test("GET /api/tasks/:id should reject invalid id", async () => {
  const response = await request(app).get("/api/tasks/123").expect(400);

  assert.equal(response.body.success, false);
});

test("GET /api/tasks/:id should return 404", async () => {
  const response = await request(app)
    .get("/api/tasks/000000000000000000000001")
    .expect(404);

  assert.equal(response.body.code, "TASK_NOT_FOUND");
});

test("PATCH /api/tasks/:id should update task", async () => {
  const task = await createTask();

  const response = await request(app)
    .patch(`/api/tasks/${task._id}`)
    .send({
      priority: "low",
    })
    .expect(200);

  assert.equal(response.body.data.priority, "low");
});

test("DELETE /api/tasks/:id should delete task", async () => {
  const task = await createTask();

  await request(app).delete(`/api/tasks/${task._id}`).expect(200);

  await request(app).get(`/api/tasks/${task._id}`).expect(404);
});

test("PATCH /complete should complete task", async () => {
  const task = await createTask();

  const response = await request(app)
    .patch(`/api/tasks/${task._id}/complete`)
    .expect(200);

  assert.equal(response.body.data.status, "completed");
});

test("PATCH /complete should reject repeated completion", async () => {
  const task = await createTask();

  await request(app).patch(`/api/tasks/${task._id}/complete`).expect(200);

  const response = await request(app)
    .patch(`/api/tasks/${task._id}/complete`)
    .expect(409);

  assert.equal(response.body.code, "TASK_ALREADY_COMPLETED");
});

test("normal update should not allow status changes", async () => {
  const task = await createTask();

  await request(app)
    .patch(`/api/tasks/${task._id}`)
    .send({
      status: "completed",
    })
    .expect(400);

  const response = await request(app).get(`/api/tasks/${task._id}`).expect(200);

  assert.equal(response.body.data.status, "pending");
});

test("only one concurrent completion should succeed", async () => {
  // Arrange
  const task = await createTask("Concurrent Completion Task");

  const url = `/api/tasks/${task._id}/complete`;

  // Act
  const responses = await Promise.all([
    request(app).patch(url),
    request(app).patch(url),
  ]);

  // Assert
  const statuses = responses
    .map((response) => response.status)
    .sort((a, b) => a - b);

  assert.deepEqual(statuses, [200, 409]);

  const conflictResponse = responses.find(
    (response) => response.status === 409,
  );

  assert.equal(conflictResponse?.body.code, "TASK_ALREADY_COMPLETED");

  // Verify final database state through API
  const finalResponse = await request(app)
    .get(`/api/tasks/${task._id}`)
    .expect(200);

  assert.equal(finalResponse.body.data.status, "completed");
});

test("concurrent duplicate creation should return 201 and 409", async () => {
  const body = {
    title: "Concurrent Duplicate Task",
    priority: "high",
  };

  const responses = await Promise.all([
    request(app).post("/api/tasks").send(body),

    request(app).post("/api/tasks").send(body),
  ]);

  const statuses = responses
    .map((response) => response.status)
    .sort((a, b) => a - b);

  assert.deepEqual(statuses, [201, 409]);

  const response = await request(app).get("/api/tasks").expect(200);

  assert.equal(response.body.data.count, 1);
});
