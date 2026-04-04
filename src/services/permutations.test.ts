import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { permutations } from "./permutations.ts";

describe("permutations", () => {
  it("should generate all permutations", () => {
    const result = permutations([1, 2, 3]);
    assert.strictEqual(result.length, 6);
    assert.ok(result.some(p => p.join() === "1,2,3"));
    assert.ok(result.some(p => p.join() === "3,2,1"));
  });

  it("should handle single element", () => {
    assert.deepStrictEqual(permutations([1]), [[1]]);
  });

  it("should handle empty array", () => {
    assert.deepStrictEqual(permutations([]), [[]]);
  });
});
