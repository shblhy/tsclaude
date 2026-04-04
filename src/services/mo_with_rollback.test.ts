import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { MoWithRollback } from "./mo_with_rollback.js";

describe("MoWithRollback", () => {
  it("should answer distinct count queries correctly", () => {
    // Array: [1, 2, 1, 3, 2]
    // Query [0,2]: elements 1,2,1 -> distinct = 2
    // Query [1,4]: elements 2,1,3,2 -> distinct = 3
    const arr = [1, 2, 1, 3, 2];
    const queries = [[0, 2], [1, 4]];
    const solver = new MoWithRollback(arr, queries);
    const results = solver.solve();
    assert.equal(results[0], 2);
    assert.equal(results[1], 3);
  });

  it("should handle single element queries", () => {
    const arr = [5, 5, 5, 5];
    const queries = [[0, 0], [1, 3]];
    const solver = new MoWithRollback(arr, queries);
    const results = solver.solve();
    assert.equal(results[0], 1); // just [5] -> 1 distinct
    assert.equal(results[1], 1); // [5,5,5] -> 1 distinct
  });

  it("should handle full range query", () => {
    const arr = [1, 2, 3, 4, 5];
    const queries = [[0, 4]];
    const solver = new MoWithRollback(arr, queries);
    const results = solver.solve();
    assert.equal(results[0], 5);
  });

  it("should handle multiple queries on same range", () => {
    const arr = [1, 2, 1, 2];
    const queries = [[0, 3], [0, 3], [1, 2]];
    const solver = new MoWithRollback(arr, queries);
    const results = solver.solve();
    assert.equal(results[0], 2);
    assert.equal(results[1], 2);
    assert.equal(results[2], 2);
  });

  it("should handle array with all same values", () => {
    const arr = [7, 7, 7, 7, 7];
    const queries = [[0, 4], [2, 3]];
    const solver = new MoWithRollback(arr, queries);
    const results = solver.solve();
    assert.equal(results[0], 1);
    assert.equal(results[1], 1);
  });
});
