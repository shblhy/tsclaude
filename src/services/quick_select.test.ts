import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { quickSelect } from "./quick_select.ts";

describe("quickSelect", () => {
  it("should find kth smallest element", () => {
    assert.strictEqual(quickSelect([3,1,4,1,5,9,2,6], 0), 1);
    assert.strictEqual(quickSelect([3,1,4,1,5,9,2,6], 4), 4);
  });

  it("should find median", () => {
    assert.strictEqual(quickSelect([5,2,8,1,9], 2), 5);
  });
});
