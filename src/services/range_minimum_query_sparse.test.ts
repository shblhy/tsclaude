import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { RMQSparse } from "./range_minimum_query_sparse.js";

describe("RMQSparse", () => {
  it("answers range minimum queries", () => {
    const arr = [2, 4, 3, 1, 6, 7, 8, 9, 1, 7];
    const rmq = new RMQSparse(arr);
    assert.equal(rmq.query(0, 4), 1);
    assert.equal(rmq.query(0, 9), 1);
    assert.equal(rmq.query(0, 2), 2);
    assert.equal(rmq.query(4, 7), 6);
  });

  it("handles single element queries", () => {
    const arr = [5, 3, 7, 1, 4];
    const rmq = new RMQSparse(arr);
    for (let i = 0; i < arr.length; i++) {
      assert.equal(rmq.query(i, i), arr[i]);
    }
  });

  it("finds minimum in full range", () => {
    const arr = [8, 3, 6, 1, 5, 9, 2, 7];
    const rmq = new RMQSparse(arr);
    assert.equal(rmq.query(0, arr.length - 1), 1);
  });

  it("queryIndex returns index of minimum", () => {
    const arr = [4, 2, 8, 1, 5];
    const rmq = new RMQSparse(arr);
    assert.equal(rmq.queryIndex(0, 4), 3);
    assert.equal(rmq.queryIndex(0, 2), 1);
  });
});
