import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { combinations } from "./combinations.ts";

describe("combinations", () => {
  it("should generate all combinations of k items", () => {
    const result = combinations([1,2,3,4], 2);
    assert.strictEqual(result.length, 6);
  });

  it("should handle k = n", () => {
    const result = combinations([1,2,3], 3);
    assert.deepStrictEqual(result, [[1,2,3]]);
  });

  it("should handle k = 0", () => {
    assert.deepStrictEqual(combinations([1,2,3], 0), [[]]);
  });
});
