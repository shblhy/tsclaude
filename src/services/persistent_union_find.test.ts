import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { PersistentUnionFind } from "./persistent_union_find.js";

describe("PersistentUnionFind", () => {
  it("starts disconnected", () => {
    const uf = new PersistentUnionFind(5);
    for (let i = 0; i < 5; i++) {
      for (let j = i + 1; j < 5; j++) {
        assert.equal(uf.connected(i, j), false);
      }
    }
  });

  it("union and find within same version", () => {
    const uf0 = new PersistentUnionFind(4);
    const uf1 = uf0.union(0, 1);
    const uf2 = uf1.union(2, 3);
    assert.equal(uf2.connected(0, 1), true);
    assert.equal(uf2.connected(2, 3), true);
    assert.equal(uf2.connected(0, 2), false);
  });

  it("old versions are immutable", () => {
    const uf0 = new PersistentUnionFind(4);
    const uf1 = uf0.union(0, 1);
    const uf2 = uf1.union(0, 2);
    // uf1 should not see uf2's union
    assert.equal(uf1.connected(0, 2), false);
    assert.equal(uf2.connected(0, 2), true);
  });

  it("branching versions are independent", () => {
    const uf0 = new PersistentUnionFind(5);
    const ufA = uf0.union(0, 1).union(1, 2);
    const ufB = uf0.union(3, 4).union(0, 3);
    // ufA: 0-1-2 connected; 3,4 disconnected
    assert.equal(ufA.connected(0, 2), true);
    assert.equal(ufA.connected(3, 4), false);
    // ufB: 0-3-4 connected; 1,2 disconnected
    assert.equal(ufB.connected(3, 4), true);
    assert.equal(ufB.connected(0, 4), true);
    assert.equal(ufB.connected(1, 2), false);
  });

  it("find returns representative consistently", () => {
    const uf = new PersistentUnionFind(3).union(0, 1).union(1, 2);
    const r0 = uf.find(0);
    const r1 = uf.find(1);
    const r2 = uf.find(2);
    assert.equal(r0, r1);
    assert.equal(r1, r2);
  });
});
