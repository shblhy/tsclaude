import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { areTreesIsomorphic } from "./isomorphism_tree.js";

describe("areTreesIsomorphic", () => {
  it("should detect isomorphic trees", () => {
    // Both are path of length 3: 0-1-2
    const adj1 = [[1],[0,2],[1]];
    const adj2 = [[1],[0,2],[1]];
    assert.equal(areTreesIsomorphic(adj1, adj2), true);
  });

  it("should detect non-isomorphic trees", () => {
    // Star vs path
    const star = [[1,2,3],[0],[0],[0]]; // star with center 0
    const path = [[1],[0,2],[1,3],[2]]; // path 0-1-2-3
    assert.equal(areTreesIsomorphic(star, path), false);
  });

  it("should handle single node trees", () => {
    assert.equal(areTreesIsomorphic([[]], [[]]), true);
  });

  it("should handle different size trees", () => {
    const t1 = [[1],[0]];
    const t2 = [[1,2],[0],[0]];
    assert.equal(areTreesIsomorphic(t1, t2), false);
  });
});
