import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { powerSet } from "./power_set.ts";

describe("powerSet", () => {
  it("should generate all subsets", () => {
    const result = powerSet([1, 2, 3]);
    assert.strictEqual(result.length, 8); // 2^3
    assert.ok(result.some(s => s.length === 0));
    assert.ok(result.some(s => s.join() === "1,2,3"));
  });

  it("should handle empty set", () => {
    assert.deepStrictEqual(powerSet([]), [[]]);
  });

  it("should include all singleton sets", () => {
    const result = powerSet([1, 2]);
    assert.ok(result.some(s => s.join() === "1"));
    assert.ok(result.some(s => s.join() === "2"));
  });
});
