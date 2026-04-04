import { strict as assert } from "assert";
import { test } from "node:test";
import { MaxSumRectangle } from "./max_sum_rectangle";

test("MaxSumRectangle basic 3x3", () => {
  const grid = [
    [1, 2, -1, -4, -20],
    [-8, -3, 4, 2, 1],
    [3, 8, 10, 1, 3],
    [-4, -1, 1, 7, -6],
  ];
  const solver = new MaxSumRectangle(grid);
  const result = solver.find();
  assert.equal(result.sum, 29);
});

test("MaxSumRectangle all negative", () => {
  const grid = [[-1, -2], [-3, -4]];
  const solver = new MaxSumRectangle(grid);
  const result = solver.find();
  assert.equal(result.sum, -1);
});

test("MaxSumRectangle single element", () => {
  const grid = [[5]];
  const solver = new MaxSumRectangle(grid);
  const result = solver.find();
  assert.equal(result.sum, 5);
});

test("MaxSumRectangle all positive picks whole grid", () => {
  const grid = [[1, 2], [3, 4]];
  const solver = new MaxSumRectangle(grid);
  const result = solver.find();
  assert.equal(result.sum, 10);
});

test("MaxSumRectangle single row", () => {
  const grid = [[-2, 1, -3, 4, -1, 2, 1, -5, 4]];
  const solver = new MaxSumRectangle(grid);
  const result = solver.find();
  assert.equal(result.sum, 6);
});

test("MaxSumRectangle result has valid bounds", () => {
  const grid = [[1, -1, 2], [-1, 3, -1], [2, -1, 1]];
  const solver = new MaxSumRectangle(grid);
  const result = solver.find();
  assert.ok(result.r1 <= result.r2);
  assert.ok(result.c1 <= result.c2);
});
