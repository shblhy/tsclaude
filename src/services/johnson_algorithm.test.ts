import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { johnsonAllPairs } from "./johnson_algorithm.js";

describe("JohnsonAlgorithm", () => {
  it("simple graph all pairs shortest paths", () => {
    // 4 nodes: 0->1(1), 1->2(2), 2->3(1), 0->3(10)
    const dist = johnsonAllPairs(4, [
      [0, 1, 1],
      [1, 2, 2],
      [2, 3, 1],
      [0, 3, 10],
    ]);
    assert.equal(dist![0][3], 4); // 0->1->2->3
    assert.equal(dist![0][1], 1);
    assert.equal(dist![1][3], 3);
  });

  it("detects negative cycle returns null", () => {
    // negative cycle: 0->1(-1), 1->2(-1), 2->0(-1)
    const dist = johnsonAllPairs(3, [
      [0, 1, -1],
      [1, 2, -1],
      [2, 0, -1],
    ]);
    assert.equal(dist, null);
  });

  it("handles negative edges without cycle", () => {
    const dist = johnsonAllPairs(3, [
      [0, 1, -2],
      [1, 2, 3],
      [0, 2, 5],
    ]);
    assert.notEqual(dist, null);
    assert.equal(dist![0][2], 1); // 0->1->2 = -2+3=1
  });

  it("disconnected nodes have Infinity distance", () => {
    const dist = johnsonAllPairs(3, [
      [0, 1, 1],
    ]);
    assert.equal(dist![0][2], Infinity);
    assert.equal(dist![1][2], Infinity);
  });

  it("single node graph", () => {
    const dist = johnsonAllPairs(1, []);
    assert.equal(dist![0][0], 0);
  });
});
