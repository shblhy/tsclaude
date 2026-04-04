import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { nextGreaterElement, largestRectangle } from "./monotonic_stack.ts";

describe("monotonicStack", () => {
  it("should find next greater element", () => {
    assert.deepStrictEqual(nextGreaterElement([2,1,2,4,3]), [4,2,4,-1,-1]);
  });

  it("should compute largest rectangle in histogram", () => {
    assert.strictEqual(largestRectangle([2,1,5,6,2,3]), 10);
  });
});
