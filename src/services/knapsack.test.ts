import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { knapsack } from "./knapsack.ts";

describe("knapsack", () => {
  it("should find max value within capacity", () => {
    const items = [{weight:2,value:6},{weight:2,value:10},{weight:3,value:12}];
    assert.strictEqual(knapsack(items, 5), 22);
  });

  it("should return 0 for empty items", () => {
    assert.strictEqual(knapsack([], 10), 0);
  });

  it("should handle capacity 0", () => {
    const items = [{weight:1,value:5}];
    assert.strictEqual(knapsack(items, 0), 0);
  });
});
