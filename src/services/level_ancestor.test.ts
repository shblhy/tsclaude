import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { LevelAncestor } from "./level_ancestor.js";

describe("LevelAncestor", () => {
  // Tree structure:
  //        1
  //       / \
  //      2   3
  //     / \
  //    4   5
  //   /
  //  6

  it("finds ancestor at level 0 (root)", () => {
    const la = new LevelAncestor(6, 1, [[1,2],[1,3],[2,4],[2,5],[4,6]]);
    assert.equal(la.query(6, 0), 1);
  });

  it("finds ancestor at same level (itself)", () => {
    const la = new LevelAncestor(6, 1, [[1,2],[1,3],[2,4],[2,5],[4,6]]);
    assert.equal(la.query(6, 3), 6);
  });

  it("finds parent", () => {
    const la = new LevelAncestor(6, 1, [[1,2],[1,3],[2,4],[2,5],[4,6]]);
    assert.equal(la.query(6, 2), 4);
    assert.equal(la.query(4, 1), 2);
  });

  it("returns -1 for level exceeding depth", () => {
    const la = new LevelAncestor(6, 1, [[1,2],[1,3],[2,4],[2,5],[4,6]]);
    assert.equal(la.query(6, 4), -1);
  });

  it("handles root query", () => {
    const la = new LevelAncestor(6, 1, [[1,2],[1,3],[2,4],[2,5],[4,6]]);
    assert.equal(la.query(1, 0), 1);
    assert.equal(la.query(1, 1), -1);
  });
});
