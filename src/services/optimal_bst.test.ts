import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { optimalBST } from "./optimal_bst.js";

describe("optimalBST", () => {
  it("computes minimum expected search cost", () => {
    // keys with probabilities [0.1, 0.2, 0.4, 0.3]
    const result = optimalBST([0.1, 0.2, 0.4, 0.3]);
    // Minimum cost should be <= naive (all depth 1 = sum of probs = 1.0) * depths
    assert.ok(result.cost > 0);
    assert.ok(result.cost <= 2.0); // rough upper bound
  });

  it("single key has cost equal to its probability", () => {
    const result = optimalBST([0.5]);
    assert.equal(result.cost, 0.5);
  });

  it("two keys picks correct root", () => {
    // key[0]=0.1, key[1]=0.9 -> root should be key[1]
    const result = optimalBST([0.1, 0.9]);
    // If key[1] is root: cost = 0.9*1 + 0.1*2 = 1.1
    // If key[0] is root: cost = 0.1*1 + 0.9*2 = 1.9
    assert.ok(Math.abs(result.cost - 1.1) < 1e-9);
    assert.equal(result.root[0][1], 1); // root of [0..1] is index 1
  });

  it("returns root table for reconstruction", () => {
    const result = optimalBST([0.25, 0.25, 0.25, 0.25]);
    assert.ok(Array.isArray(result.root));
  });
});
