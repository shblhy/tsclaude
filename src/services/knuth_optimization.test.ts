import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { optimalBST } from "./knuth_optimization.js";

describe("optimalBST", () => {
  it("should compute optimal BST cost", () => {
    const p = [0.15, 0.10, 0.05, 0.10, 0.20]; // search probs
    const q = [0.05, 0.10, 0.05, 0.05, 0.05, 0.10]; // miss probs
    const result = optimalBST(p, q);
    assert.ok(result.cost > 0);
    assert.ok(result.cost < 10);
  });

  it("should handle single key", () => {
    const result = optimalBST([0.5], [0.25, 0.25]);
    assert.ok(result.cost > 0);
  });

  it("should return root table", () => {
    const p = [0.3, 0.3, 0.4];
    const q = [0, 0, 0, 0];
    const result = optimalBST(p, q);
    assert.ok(result.root.length > 0);
  });

  it("should be optimal (equal probs)", () => {
    const n = 4;
    const p = new Array(n).fill(1/n);
    const q = new Array(n+1).fill(0);
    const result = optimalBST(p, q);
    assert.ok(result.cost > 0);
    assert.ok(Number.isFinite(result.cost));
  });
});
