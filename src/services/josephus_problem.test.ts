import { describe, it } from "node:test";
import assert from "node:assert/strict";
import {
  josephusRecursive,
  josephusIterative,
  josephusSafe,
  josephusPosition,
} from "./josephus_problem.js";

describe("JosephusProblem", () => {
  it("should solve classic n=7, k=3 problem (0-indexed result = 3)", () => {
    assert.equal(josephusRecursive(7, 3), 3);
    assert.equal(josephusIterative(7, 3), 3);
  });

  it("should solve n=1 base case", () => {
    assert.equal(josephusRecursive(1, 3), 0);
    assert.equal(josephusIterative(1, 3), 0);
  });

  it("should solve n=6 k=2 (answer=4)", () => {
    assert.equal(josephusRecursive(6, 2), 4);
    assert.equal(josephusIterative(6, 2), 4);
  });

  it("josephusSafe returns 1-indexed survivor", () => {
    assert.equal(josephusSafe(7, 3), 4); // 0-indexed 3 -> 1-indexed 4
    assert.equal(josephusSafe(6, 2), 5);
    assert.equal(josephusSafe(1, 5), 1);
  });

  it("josephusPosition gives elimination order", () => {
    const order = josephusPosition(5, 2);
    // n=5, k=2: elimination order should be [2,4,1,5,3] (1-indexed)
    assert.equal(order.length, 5);
    // last eliminated is the survivor
    assert.equal(order[4], josephusSafe(5, 2));
  });

  it("should handle k=1 (sequential elimination)", () => {
    // k=1 means first person each round is eliminated
    assert.equal(josephusIterative(5, 1), 4); // last person is index 4
    assert.equal(josephusIterative(3, 1), 2);
  });

  it("should handle large k", () => {
    assert.equal(josephusIterative(5, 100), josephusRecursive(5, 100));
  });
});
