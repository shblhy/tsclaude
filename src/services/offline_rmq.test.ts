import { test } from "node:test";
import assert from "node:assert/strict";
import { OfflineRMQ } from "./offline_rmq.js";

test("answers range minimum queries", () => {
  const arr = [3, 1, 4, 1, 5, 9, 2, 6];
  const rmq = new OfflineRMQ(arr);
  const queries = [[0, 7], [0, 3], [4, 7], [2, 5]];
  const results = rmq.answerAll(queries);
  assert.strictEqual(results[0], 1);
  assert.strictEqual(results[1], 1);
  assert.strictEqual(results[2], 2);
  assert.strictEqual(results[3], 1);
});

test("single element query", () => {
  const arr = [5, 3, 8, 1, 7];
  const rmq = new OfflineRMQ(arr);
  const results = rmq.answerAll([[2, 2], [0, 0]]);
  assert.strictEqual(results[0], 8);
  assert.strictEqual(results[1], 5);
});

test("full range", () => {
  const arr = [10, 20, 5, 15, 3];
  const rmq = new OfflineRMQ(arr);
  const results = rmq.answerAll([[0, 4]]);
  assert.strictEqual(results[0], 3);
});

test("empty queries", () => {
  const arr = [1, 2, 3];
  const rmq = new OfflineRMQ(arr);
  assert.deepStrictEqual(rmq.answerAll([]), []);
});

test("range minimum index queries", () => {
  const arr = [3, 1, 4, 1, 5];
  const rmq = new OfflineRMQ(arr);
  const results = rmq.answerAll([[0, 4], [2, 4]]);
  assert.strictEqual(results[0], 1);
  assert.strictEqual(results[1], 1);
});
