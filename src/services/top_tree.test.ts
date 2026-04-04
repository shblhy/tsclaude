import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { TopTree } from "./top_tree.js";

describe("TopTree", () => {
  it("should build a tree and query path sum", () => {
    // Tree: 1-2-3, 1-4
    // Edge weights: 1-2=3, 2-3=5, 1-4=7
    const tt = new TopTree(4);
    tt.addEdge(1, 2, 3);
    tt.addEdge(2, 3, 5);
    tt.addEdge(1, 4, 7);
    assert.equal(tt.pathSum(1, 3), 8);  // 3+5
    assert.equal(tt.pathSum(1, 4), 7);  // 7
    assert.equal(tt.pathSum(2, 4), 10); // 3+7
    assert.equal(tt.pathSum(3, 4), 15); // 5+3+7
  });

  it("should query path sum on a linear chain", () => {
    const tt = new TopTree(5);
    tt.addEdge(1, 2, 1);
    tt.addEdge(2, 3, 2);
    tt.addEdge(3, 4, 3);
    tt.addEdge(4, 5, 4);
    assert.equal(tt.pathSum(1, 5), 10);
    assert.equal(tt.pathSum(2, 4), 5);
  });

  it("should handle single node path", () => {
    const tt = new TopTree(3);
    tt.addEdge(1, 2, 10);
    tt.addEdge(2, 3, 20);
    assert.equal(tt.pathSum(2, 2), 0);
  });

  it("should update edge weight and recompute path sum", () => {
    const tt = new TopTree(3);
    tt.addEdge(1, 2, 5);
    tt.addEdge(2, 3, 5);
    assert.equal(tt.pathSum(1, 3), 10);
    tt.updateEdge(1, 2, 15);
    assert.equal(tt.pathSum(1, 3), 20);
  });

  it("should handle star topology", () => {
    const tt = new TopTree(5);
    tt.addEdge(1, 2, 1);
    tt.addEdge(1, 3, 2);
    tt.addEdge(1, 4, 3);
    tt.addEdge(1, 5, 4);
    assert.equal(tt.pathSum(2, 3), 3);
    assert.equal(tt.pathSum(4, 5), 7);
  });
});
